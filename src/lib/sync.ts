import "server-only";
import { adminDb } from "./firebase-admin";
import { ConflictError, publishChallenge } from "./publish";
import { challengePayloadSchema } from "./schemas";

const SOURCE_URL = "https://runeforge-api.boseriko.chatgpt.site/api/challenges";
const MIN_INTERVAL_MS = 60_000;
const SERVER_FIELDS = new Set(["id", "createdAt", "updatedAt"]);

let lastAttempt = 0;

export async function syncChallenges(): Promise<number> {
  if (Date.now() - lastAttempt < MIN_INTERVAL_MS) return 0;
  lastAttempt = Date.now();

  try {
    const response = await fetch(SOURCE_URL, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`Challenge source responded with ${response.status}`);
    const items: unknown = await response.json();
    if (!Array.isArray(items)) throw new Error("Challenge source did not return a list");

    const db = adminDb();
    const ids = items.map((item) => String(item?.id ?? ""));
    const existing = ids.length ? await db.getAll(...ids.filter(Boolean).map((id) => db.collection("challenges").doc(id))) : [];
    const stored = new Set(existing.filter((doc) => doc.exists).map((doc) => doc.id));

    let created = 0;
    for (const item of items) {
      if (stored.has(String(item?.id))) continue;
      const parsed = challengePayloadSchema.safeParse(
        Object.fromEntries(Object.entries(item ?? {}).filter(([key]) => !SERVER_FIELDS.has(key))),
      );
      if (!parsed.success) {
        console.error(`Skipping invalid challenge ${item?.id}`, parsed.error.issues);
        continue;
      }
      try {
        if ((await publishChallenge(parsed.data)).created) created++;
      } catch (err) {
        if (!(err instanceof ConflictError)) throw err;
        console.error(`Skipping challenge ${item?.id}: ${err.message}`);
      }
    }
    return created;
  } catch (err) {
    console.error("Failed to sync challenges", err);
    return 0;
  }
}
