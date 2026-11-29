import "server-only";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { getChallengeById, getChallengeBySlug, listChallenges } from "./data";
import { syncChallenges } from "./sync";
import type { Challenge } from "./types";
import { recentSlots } from "./week";

export const CHALLENGES_TAG = "challenges";

const INCOMPLETE = "challenge-list-incomplete";
const NOT_FOUND = "challenge-not-found";

function hasMessage(err: unknown, message: string) {
  return err instanceof Error && err.message === message;
}

const cachedChallenges = unstable_cache(
  async (dueSlotId: string): Promise<Challenge[]> => {
    let challenges = await listChallenges();
    if (challenges.some((challenge) => challenge.id === dueSlotId)) return challenges;
    if ((await syncChallenges()) > 0) challenges = await listChallenges();
    if (!challenges.some((challenge) => challenge.id === dueSlotId)) throw new Error(INCOMPLETE);
    return challenges;
  },
  ["challenges"],
  { tags: [CHALLENGES_TAG] },
);

function cachedLookup(name: string, find: (key: string) => Promise<Challenge | null>) {
  const cached = unstable_cache(
    async (key: string): Promise<Challenge> => {
      const challenge = await find(key);
      if (!challenge) throw new Error(NOT_FOUND);
      return challenge;
    },
    [name],
    { tags: [CHALLENGES_TAG] },
  );
  return async (key: string): Promise<Challenge | null> => {
    await connection();
    try {
      return await cached(key);
    } catch (err) {
      if (hasMessage(err, NOT_FOUND)) return null;
      throw err;
    }
  };
}

export const getChallenge = cachedLookup("challenge-by-id", getChallengeById);

export const getChallengeBySlugLegacy = cachedLookup("challenge-by-slug", getChallengeBySlug);

export async function getChallenges(now: Date = new Date()): Promise<Challenge[]> {
  await connection();
  const [due] = recentSlots(now, 1);
  try {
    return await cachedChallenges(due.id);
  } catch (err) {
    if (!hasMessage(err, INCOMPLETE)) throw err;
    return listChallenges();
  }
}
