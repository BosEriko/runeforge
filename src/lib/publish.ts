import "server-only";
import { createHash } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { serializeChallenge } from "./data";
import { adminDb } from "./firebase-admin";
import type { ChallengePayload } from "./schemas";
import type { Challenge } from "./types";
import { slotId } from "./week";

export class ConflictError extends Error {
  constructor(
    message: string,
    readonly reason: "slot",
  ) {
    super(message);
  }
}

export async function publishChallenge(payload: ChallengePayload): Promise<{ created: boolean; challenge: Challenge }> {
  const payloadHash = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  const db = adminDb();
  const id = slotId(payload.weekId, payload.day);
  const ref = db.collection("challenges").doc(id);

  const created = await db.runTransaction(async (tx) => {
    const existing = await tx.get(ref);
    if (existing.exists) {
      if (existing.get("payloadHash") === payloadHash) return false;
      throw new ConflictError(`A different challenge is already published for ${id}`, "slot");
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

  return { created, challenge: serializeChallenge(await ref.get()) };
}
