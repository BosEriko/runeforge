import { z } from "zod";

export const challengePayloadSchema = z.strictObject({
  weekId: z.string().regex(/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/, "Must look like 2026-W49"),
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Must be lowercase kebab-case")
    .max(120),
  summary: z.string().trim().min(1).max(500),
  content: z.string().trim().min(1).max(50_000),
  category: z.string().trim().min(1).max(80),
  skills: z.array(z.string().trim().min(1).max(50)).min(1).max(20),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  estimatedHours: z.number().positive().max(48),
  marketRelevance: z.string().trim().min(1).max(10_000),
  sources: z
    .array(
      z.strictObject({
        title: z.string().trim().min(1).max(200),
        url: z.url({ protocol: /^https?$/ }),
      }),
    )
    .min(1)
    .max(30),
  phases: z
    .array(
      z.strictObject({
        name: z.string().trim().min(1).max(60),
        hours: z.number().positive().max(16),
        description: z.string().trim().min(1).max(300),
      }),
    )
    .min(3)
    .max(6),
  skillFocus: z
    .array(
      z.strictObject({
        skill: z.string().trim().min(1).max(50),
        level: z.number().int().min(1).max(5),
      }),
    )
    .min(3)
    .max(8),
  marketSignals: z
    .array(
      z.strictObject({
        value: z.string().trim().min(1).max(20),
        label: z.string().trim().min(1).max(140),
        sourceUrl: z.url({ protocol: /^https?$/ }),
      }),
    )
    .min(2)
    .max(4),
  repoNames: z
    .array(
      z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Must be lowercase kebab-case")
        .max(60),
    )
    .min(3)
    .max(5),
  publishedAt: z.iso.datetime({ offset: true }).transform((value) => new Date(value).toISOString()),
});

export type ChallengePayload = z.infer<typeof challengePayloadSchema>;

export const submissionInputSchema = z.object({
  repoUrl: z.string().trim().min(1).max(300),
  description: z.string().trim().max(500).default(""),
});

const OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO = /^[A-Za-z0-9._-]{1,100}$/;

export function parseGitHubRepoUrl(input: string): { owner: string; repo: string } | null {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return null;
  }
  if (!["github.com", "www.github.com"].includes(url.hostname.toLowerCase())) return null;

  const [owner, rawRepo, ...rest] = url.pathname.split("/").filter(Boolean);
  if (!owner || !rawRepo || rest.length > 0) return null;

  const repo = rawRepo.replace(/\.git$/i, "");
  if (!OWNER.test(owner) || !REPO.test(repo) || repo === "." || repo === "..") return null;
  return { owner, repo };
}
