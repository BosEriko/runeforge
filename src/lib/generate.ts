import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { adminDb } from "./firebase-admin";
import { ConflictError, publishChallenge } from "./publish";
import { challengePayloadSchema } from "./schemas";

const MODEL = "claude-opus-5-5";
const BETAS: Anthropic.Beta.AnthropicBeta[] = ["server-side-fallback-2026-07-01"];
const RETRY_AFTER_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 3;

export type GenerationStatus = "running" | "failed" | "exhausted" | null;

const generatedChallengeSchema = z.object({
  title: z.string(),
  slug: z.string(),
  summary: z.string(),
  content: z.string(),
  category: z.string(),
  skills: z.array(z.string()),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  estimatedHours: z.number(),
  marketRelevance: z.string(),
  sources: z.array(z.object({ title: z.string(), url: z.string() })),
  phases: z.array(z.object({ name: z.string(), hours: z.number(), description: z.string() })),
  skillFocus: z.array(z.object({ skill: z.string(), level: z.number().int() })),
  marketSignals: z.array(z.object({ value: z.string(), label: z.string(), sourceUrl: z.string() })),
  repoNames: z.array(z.string()),
});

const GUIDELINES = `Runeforge publishes one weekend-sized software engineering challenge per week, chosen from what the job market is asking for right now. Developers build it over a weekend and add it to their GitHub portfolio.

A good challenge is:
- Market-driven: based on skills that appear in current job postings, hiring reports or developer surveys, backed by at least two sources from the last six months.
- Weekend-sized: one developer can finish it in 6–16 hours. Cut scope rather than exceed it.
- Portfolio-worthy: the result is a public GitHub repository someone would be glad to show an employer, not a toy exercise.
- Practical: real engineering work such as testing, deployment, observability, security, performance or data handling. Not trivia.
- New: it doesn't overlap with the title, category or main skills of the recent challenges listed below.
- Varied: categories rotate over time, e.g. Backend, Frontend, DevOps, Data, AI Engineering, Security, Mobile, Testing.`;

const FORMAT_RULES = `Fields:
- title: action-oriented, under 80 characters, e.g. "Build a Rate-Limited Webhook Relay".
- slug: lowercase kebab-case version of the title, e.g. "rate-limited-webhook-relay".
- summary: 1–2 sentences on what you build.
- content: Markdown with exactly these sections, in order: "## Challenge" (what to build and the situation it solves, 1–2 paragraphs), "## Learning Objectives" (3–5 bullets), "## Requirements" (numbered, testable, split into Core and Stretch when useful), "## Deliverables" (public GitHub repository, README with setup steps and design decisions, and whatever proves it works).
- category: one broad area, e.g. "Backend".
- skills: 3–8 concrete skills.
- difficulty: beginner, intermediate or advanced.
- estimatedHours: a number between 6 and 16.
- marketRelevance: Markdown, 1–3 short paragraphs on why employers want this now, referring to the sources.
- sources: 2–8 entries with a title and the full https URL, only pages you actually found during research.
- phases: 3–6 build phases in order (e.g. "Design & setup", "Core API", "Testing", "Deploy & polish"), each with a short name (under 40 characters), hours, and a one-sentence description. The hours add up to estimatedHours.
- skillFocus: 3–8 entries, one per main skill, each with a level from 1 (touched lightly) to 5 (the core of the challenge). Use the same skill names as in skills.
- marketSignals: 2–4 concrete numbers taken from the sources, each with a short value (e.g. "38%", "2.4×", "#3"), a label under 120 characters saying what it measures (e.g. "of backend job postings mention Kafka"), and the sourceUrl it came from. Only use numbers that appear in the sources; never estimate or invent one.
- repoNames: exactly 5 suggested names for the developer's GitHub repository, lowercase kebab-case, 2–4 words each, under 40 characters. Make them memorable and descriptive of what gets built (e.g. "webhook-relay", "tenant-rate-gate"), not generic ("my-project", "challenge-1").`;

function client() {
  return new Anthropic();
}

async function recentChallenges() {
  const snapshot = await adminDb().collection("challenges").orderBy("publishedAt", "desc").limit(12).get();
  return snapshot.docs.map((doc) => ({
    weekId: doc.get("weekId") as string,
    title: doc.get("title") as string,
    category: doc.get("category") as string,
    skills: (doc.get("skills") as string[]) ?? [],
  }));
}

async function research(recent: Awaited<ReturnType<typeof recentChallenges>>, today: string): Promise<string> {
  const history = recent.length
    ? recent.map((c) => `- ${c.weekId}: ${c.title} (${c.category}; ${c.skills.join(", ")})`).join("\n")
    : "- none yet";

  const messages: Anthropic.Beta.BetaMessageParam[] = [
    {
      role: "user",
      content: `Today is ${today}.

${GUIDELINES}

Recent challenges:
${history}

Research which software engineering skills are in demand right now, pick ONE topic for this week's challenge, and write a complete draft of it.

${FORMAT_RULES}`,
    },
  ];

  for (let attempt = 0; attempt < 5; attempt++) {
    const message = await client()
      .beta.messages.stream({
        model: MODEL,
        max_tokens: 64000,
        betas: BETAS,
        fallbacks: "default",
        thinking: { type: "adaptive" },
        output_config: { effort: "medium" },
        tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 8 }],
        messages,
      })
      .finalMessage();

    if (message.stop_reason === "refusal") throw new Error("Research request was refused");
    if (message.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: message.content });
      continue;
    }

    const text = message.content
      .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();
    if (!text) throw new Error(`Research returned no text (stop reason: ${message.stop_reason})`);
    return text;
  }
  throw new Error("Research did not finish");
}

async function structure(draft: string) {
  const response = await client().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: BETAS,
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(generatedChallengeSchema) },
    messages: [
      {
        role: "user",
        content: `Convert this challenge draft into the JSON fields below. Keep the substance, fix anything that breaks the rules, and keep only sources with real https URLs from the draft.

${FORMAT_RULES}

Draft:
${draft}`,
      },
    ],
  });

  if (response.stop_reason === "refusal") throw new Error("Structuring request was refused");
  if (!response.parsed_output) throw new Error(`Structuring returned no output (stop reason: ${response.stop_reason})`);
  return response.parsed_output;
}

export async function getGenerationStatus(weekId: string): Promise<GenerationStatus> {
  const doc = await adminDb().collection("generations").doc(weekId).get();
  const status = doc.get("status");
  if (status === "failed" && (doc.get("attempts") ?? 0) >= MAX_ATTEMPTS) return "exhausted";
  return status === "running" || status === "failed" ? status : null;
}

async function acquire(weekId: string): Promise<boolean> {
  const db = adminDb();
  const lockRef = db.collection("generations").doc(weekId);
  return db.runTransaction(async (tx) => {
    const [challenge, lock] = await Promise.all([tx.get(db.collection("challenges").doc(weekId)), tx.get(lockRef)]);
    if (challenge.exists) return false;
    const attempts = (lock.get("attempts") as number | undefined) ?? 0;
    if (attempts >= MAX_ATTEMPTS) return false;
    const updatedAt = lock.get("updatedAt") as Timestamp | undefined;
    if (updatedAt && Date.now() - updatedAt.toMillis() < RETRY_AFTER_MS) return false;
    tx.set(lockRef, { weekId, status: "running", attempts: attempts + 1, error: null, updatedAt: Timestamp.now() });
    return true;
  });
}

export async function generateWeeklyChallenge(weekId: string, publishedAt: Date = new Date()): Promise<void> {
  if (!process.env.ANTHROPIC_API_KEY) return;
  if (!(await acquire(weekId))) return;

  const lockRef = adminDb().collection("generations").doc(weekId);
  try {
    const now = publishedAt;
    const draft = await research(await recentChallenges(), now.toISOString().slice(0, 10));
    const generated = await structure(draft);
    const payload = challengePayloadSchema.parse({ ...generated, weekId, publishedAt: now.toISOString() });

    try {
      await publishChallenge(payload);
    } catch (err) {
      if (!(err instanceof ConflictError && err.reason === "slug")) throw err;
      await publishChallenge({ ...payload, slug: `${payload.slug}-${weekId.toLowerCase()}` });
    }

    await lockRef.set({ status: "done", error: null, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  } catch (err) {
    console.error(`Failed to generate challenge for ${weekId}`, err);
    await lockRef.set(
      { status: "failed", error: err instanceof Error ? err.message : String(err), updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
  }
}
