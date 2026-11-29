import { createHash } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { checkSchedulerApiKey } from "@/lib/api-auth";
import { serializeChallenge } from "@/lib/data";
import { adminDb } from "@/lib/firebase-admin";
import { challengePayloadSchema } from "@/lib/schemas";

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

class ConflictError extends Error {}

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

  const payload = parsed.data;
  const payloadHash = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  const db = adminDb();
  const ref = db.collection("challenges").doc(payload.weekId);

  try {
    const created = await db.runTransaction(async (tx) => {
      const existing = await tx.get(ref);
      if (existing.exists) {
        if (existing.get("payloadHash") === payloadHash) return false;
        throw new ConflictError(`A different challenge is already published for ${payload.weekId}`);
      }

      const slugTaken = await tx.get(db.collection("challenges").where("slug", "==", payload.slug).limit(1));
      if (!slugTaken.empty) {
        throw new ConflictError(`Slug "${payload.slug}" is already used by ${slugTaken.docs[0].id}`);
      }

      tx.create(ref, {
        ...payload,
        publishedAt: Timestamp.fromDate(new Date(payload.publishedAt)),
        payloadHash,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      return true;
    });

    const challenge = serializeChallenge(await ref.get());
    return Response.json(
      { status: created ? "created" : "unchanged", challenge },
      { status: created ? 201 : 200, headers: created ? { Location: `/challenges/${payload.slug}` } : undefined },
    );
  } catch (err) {
    if (err instanceof ConflictError) return error(409, err.message);
    console.error("Failed to publish challenge", err);
    return error(500, "Failed to publish challenge");
  }
}
