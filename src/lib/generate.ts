import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { adminDb } from "./firebase-admin";
import { publishChallenge } from "./publish";
import { challengePayloadSchema } from "./schemas";
import type { Challenge, Difficulty } from "./types";
import { DAY_LABEL, recentSlots, type Slot } from "./week";

const MODEL = "claude-opus-5-5";
const BETAS: Anthropic.Beta.AnthropicBeta[] = ["server-side-fallback-2026-07-01"];
const RETRY_AFTER_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 3;
const MAX_BACKFILL = 15;

export type GenerationStatus = "running" | "failed" | "exhausted" | null;

const generatedChallengeSchema = z.object({
  title: z.string(),
  slug: z.string(),
  summary: z.string(),
  challenge: z.string(),
  objectives: z.array(z.string()),
  requirements: z.array(z.object({ title: z.string(), detail: z.string(), priority: z.enum(["core", "stretch"]) })),
  deliverables: z.array(z.object({ title: z.string(), detail: z.string() })),
  category: z.string(),
  skills: z.array(z.string()),
  estimatedHours: z.number(),
  marketRelevance: z.string(),
  sources: z.array(z.object({ title: z.string(), url: z.string() })),
  phases: z.array(z.object({ name: z.string(), hours: z.number(), description: z.string() })),
  skillFocus: z.array(z.object({ skill: z.string(), level: z.number().int() })),
  marketSignals: z.array(z.object({ value: z.string(), label: z.string(), sourceUrl: z.string() })),
  repoNames: z.array(z.string()),
});

const GUIDELINES = `Runeforge publishes three software engineering challenges per week, chosen from what the job market is asking for right now: a beginner one on Monday, an intermediate one on Wednesday and an advanced one on Friday. Developers build them and add them to their GitHub portfolio.

A good challenge is:
- Market-driven: based on skills that appear in current job postings, hiring reports or developer surveys, backed by at least two sources from the last six months.
- Right-sized: one developer can finish it in the hours its difficulty allows (below). Cut scope rather than exceed it.
- Portfolio-worthy: the result is a public GitHub repository someone would be glad to show an employer, not a toy exercise.
- Practical: real engineering work such as testing, deployment, observability, security, performance or data handling. Not trivia.
- New: it is not a duplicate of any challenge listed below. Don't reuse a listed challenge's core problem or main technology, even under a different title. If a topic is in demand but already covered, pick a different topic.
- Varied: categories rotate over time, e.g. Backend, Frontend, DevOps, Data, AI Engineering, Security, Mobile, Testing.

Difficulty levels:
- beginner: 3–6 hours. One small app or service with well-known tools and clear steps. Good for someone with a few months of programming experience.
- intermediate: 6–12 hours. Several parts working together, with some design choices to make and explain.
- advanced: 10–16 hours. Distributed, performance-sensitive or security-sensitive work with real trade-offs to measure and defend.`;

const LEVEL_HOURS: Record<Difficulty, string> = { beginner: "3 and 6", intermediate: "6 and 12", advanced: "10 and 16" };

function formatRules(difficulty: Difficulty) {
  return `Fields:
- title: action-oriented, under 80 characters, e.g. "Build a Rate-Limited Webhook Relay".
- slug: lowercase kebab-case version of the title, e.g. "rate-limited-webhook-relay".
- summary: 1–2 sentences on what you build.
- challenge: plain text, no Markdown, 2–4 sentences (under 600 characters) on what to build and the situation it solves. Write it as a short scenario.
- objectives: 3–5 learning objectives, each a short phrase under 100 characters starting with a verb (e.g. "Design idempotent webhook handlers").
- requirements: 4–10 testable requirements, each with a title (under 60 characters, e.g. "Verify signatures"), a one-sentence detail (under 200 characters) saying how to tell it's done, and a priority of "core" or "stretch". At least 3 are core and at most 3 are stretch.
- deliverables: 3–5 things the developer hands in, each with a title (under 60 characters) and a one-sentence detail (under 200 characters). Always include the public GitHub repository and a README with setup steps and design decisions; add whatever proves it works (tests, a load-test report, a demo recording).
- category: one broad area, e.g. "Backend".
- skills: 3–8 concrete skills.
- estimatedHours: a number between ${LEVEL_HOURS[difficulty]}.
- marketRelevance: plain text, no Markdown, 2–3 sentences (under 500 characters) on why employers want this now.
- sources: 2–8 entries with a title and the full https URL, only pages you actually found during research.
- phases: 3–6 build phases in order (e.g. "Design & setup", "Core API", "Testing", "Deploy & polish"), each with a short name (under 40 characters), hours, and a one-sentence description. The hours add up to estimatedHours.
- skillFocus: 3–8 entries, one per main skill, each with a level from 1 (touched lightly) to 5 (the core of the challenge). Use the same skill names as in skills.
- marketSignals: 2–4 concrete numbers taken from the sources, each with a short value (e.g. "38%", "2.4×", "#3"), a label under 120 characters saying what it measures (e.g. "of backend job postings mention Kafka"), and the sourceUrl it came from. Only use numbers that appear in the sources; never estimate or invent one.
- repoNames: exactly 5 suggested names for the developer's GitHub repository, lowercase kebab-case, 2–4 words each, under 40 characters. Make them memorable and descriptive of what gets built (e.g. "webhook-relay", "tenant-rate-gate"), not generic ("my-project", "challenge-1").`;
}

function client() {
  return new Anthropic();
}

async function recentChallenges() {
  const snapshot = await adminDb().collection("challenges").orderBy("publishedAt", "desc").limit(60).get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    difficulty: doc.get("difficulty") as string,
    title: doc.get("title") as string,
    category: doc.get("category") as string,
    skills: (doc.get("skills") as string[]) ?? [],
  }));
}

async function research(recent: Awaited<ReturnType<typeof recentChallenges>>, slot: Slot): Promise<string> {
  const history = recent.length
    ? recent.map((c) => `- ${c.id} [${c.difficulty}]: ${c.title} (${c.category}; ${c.skills.join(", ")})`).join("\n")
    : "- none yet";

  const messages: Anthropic.Beta.BetaMessageParam[] = [
    {
      role: "user",
      content: `Today is ${slot.date.slice(0, 10)}, a ${DAY_LABEL[slot.day]}.

${GUIDELINES}

Published challenges (none of them may be repeated):
${history}

Research which software engineering skills are in demand right now, pick ONE topic for today's ${slot.difficulty} challenge, and write a complete draft of it at the ${slot.difficulty} level.

${formatRules(slot.difficulty)}`,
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

async function structure(draft: string, difficulty: Difficulty) {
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

${formatRules(difficulty)}

Draft:
${draft}`,
      },
    ],
  });

  if (response.stop_reason === "refusal") throw new Error("Structuring request was refused");
  if (!response.parsed_output) throw new Error(`Structuring returned no output (stop reason: ${response.stop_reason})`);
  return response.parsed_output;
}

export async function getGenerationStatuses(ids: string[]): Promise<Record<string, GenerationStatus>> {
  if (ids.length === 0) return {};
  const db = adminDb();
  const docs = await db.getAll(...ids.map((id) => db.collection("generations").doc(id)));
  return Object.fromEntries(
    docs.map((doc) => {
      const status = doc.get("status");
      if (status === "failed" && (doc.get("attempts") ?? 0) >= MAX_ATTEMPTS) return [doc.id, "exhausted"];
      return [doc.id, status === "running" || status === "failed" ? status : null];
    }),
  );
}

export function missingSlots(challenges: Challenge[], now: Date = new Date()): Slot[] {
  const published = new Set(challenges.map((c) => c.id));
  const latest = challenges.reduce((max, c) => (c.publishedAt > max ? c.publishedAt : max), "");
  return recentSlots(now, MAX_BACKFILL).filter((slot) => !published.has(slot.id) && slot.date > latest);
}

async function acquire(slot: Slot): Promise<boolean> {
  const db = adminDb();
  const lockRef = db.collection("generations").doc(slot.id);
  return db.runTransaction(async (tx) => {
    const [challenge, lock, running] = await Promise.all([
      tx.get(db.collection("challenges").doc(slot.id)),
      tx.get(lockRef),
      tx.get(db.collection("generations").where("status", "==", "running")),
    ]);
    if (challenge.exists) return false;
    const busy = running.docs.some(
      (doc) => doc.id !== slot.id && Date.now() - (doc.get("updatedAt") as Timestamp).toMillis() < RETRY_AFTER_MS,
    );
    if (busy) return false;
    const attempts = (lock.get("attempts") as number | undefined) ?? 0;
    if (attempts >= MAX_ATTEMPTS) return false;
    const updatedAt = lock.get("updatedAt") as Timestamp | undefined;
    if (updatedAt && Date.now() - updatedAt.toMillis() < RETRY_AFTER_MS) return false;
    tx.set(lockRef, { slotId: slot.id, status: "running", attempts: attempts + 1, error: null, updatedAt: Timestamp.now() });
    return true;
  });
}

export async function generateChallenge(slot: Slot): Promise<void> {
  if (!process.env.ANTHROPIC_API_KEY) return;
  if (!(await acquire(slot))) return;

  const lockRef = adminDb().collection("generations").doc(slot.id);
  try {
    const draft = await research(await recentChallenges(), slot);
    const generated = await structure(draft, slot.difficulty);
    const payload = challengePayloadSchema.parse({
      ...generated,
      weekId: slot.weekId,
      day: slot.day,
      difficulty: slot.difficulty,
      publishedAt: slot.date,
    });
    await publishChallenge(payload);
    await lockRef.set({ status: "done", error: null, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  } catch (err) {
    console.error(`Failed to generate challenge for ${slot.id}`, err);
    await lockRef.set(
      { status: "failed", error: err instanceof Error ? err.message : String(err), updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
  }
}
