import { revalidateTag } from "next/cache";
import { checkSchedulerApiKey } from "@/lib/api-auth";
import { CHALLENGES_TAG } from "@/lib/catalog";
import { serializeChallenge } from "@/lib/data";
import { adminDb } from "@/lib/firebase-admin";
import { ConflictError, publishChallenge } from "@/lib/publish";
import { challengePayloadSchema } from "@/lib/schemas";
import { challengePath } from "@/lib/week";

function error(status: number, message: string, extra?: Record<string, unknown>) {
  return Response.json({ error: message, ...extra }, { status });
}

function authorize(request: Request) {
  const result = checkSchedulerApiKey(request);
  if (result === "misconfigured") return error(500, "Scheduler API key is not configured on the server");
  if (result === "unauthorized") return error(401, "Missing or invalid API key");
  return null;
}

export async function GET(request: Request) {
  const denied = authorize(request);
  if (denied) return denied;

  const limitParam = new URL(request.url).searchParams.get("limit");
  const limit = limitParam === null ? 100 : Number(limitParam);
  if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
    return error(400, "limit must be an integer between 1 and 500");
  }

  try {
    const snapshot = await adminDb()
      .collection("challenges")
      .orderBy("publishedAt", "desc")
      .limit(limit)
      .get();
    const challenges = snapshot.docs.map(serializeChallenge);
    return Response.json({ challenges, count: challenges.length });
  } catch (err) {
    console.error("Failed to list challenges", err);
    return error(500, "Failed to list challenges");
  }
}

export async function POST(request: Request) {
  const denied = authorize(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return error(400, "Request body must be valid JSON");
  }

  const parsed = challengePayloadSchema.safeParse(body);
  if (!parsed.success) {
    return error(422, "Invalid challenge payload", {
      issues: parsed.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
    });
  }

  try {
    const { created, challenge } = await publishChallenge(parsed.data);
    if (created) revalidateTag(CHALLENGES_TAG, "max");
    return Response.json(
      { status: created ? "created" : "unchanged", challenge },
      { status: created ? 201 : 200, headers: created ? { Location: challengePath(challenge) } : undefined },
    );
  } catch (err) {
    if (err instanceof ConflictError) return error(409, err.message);
    console.error("Failed to publish challenge", err);
    return error(500, "Failed to publish challenge");
  }
}
