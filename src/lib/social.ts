import type { Challenge, ChallengeRef, FeedItem, Participants, Submission } from "./types";
import { isoWeekId, previousWeekId } from "./week";

export function challengeRef(challenge: Challenge): ChallengeRef {
  return { id: challenge.id, slug: challenge.slug, title: challenge.title, difficulty: challenge.difficulty };
}

export function toFeed(submissions: Submission[], challenges: Map<string, Challenge>, limit: number): FeedItem[] {
  const items: FeedItem[] = [];
  for (const submission of submissions) {
    const challenge = challenges.get(submission.challengeId);
    if (challenge) items.push({ submission, challenge: challengeRef(challenge) });
    if (items.length === limit) break;
  }
  return items;
}

export function participantsByChallenge(submissions: Submission[], limit = 4): Record<string, Participants> {
  const result: Record<string, Participants & { seen: Set<string> }> = {};
  for (const submission of submissions) {
    const entry = (result[submission.challengeId] ??= { count: 0, people: [], seen: new Set() });
    if (entry.seen.has(submission.uid)) continue;
    entry.seen.add(submission.uid);
    entry.count += 1;
    if (entry.people.length < limit) entry.people.push({ githubUsername: submission.githubUsername, photoURL: submission.photoURL });
  }
  return Object.fromEntries(Object.entries(result).map(([id, { count, people }]) => [id, { count, people }]));
}

export type BadgeId = "streak" | "trinity" | "category" | "master" | "kindled" | "talked";

export interface Badge {
  id: BadgeId;
  value?: string;
  count?: number;
}

export interface ProfileAchievements {
  currentStreak: number;
  bestStreak: number;
  sparksReceived: number;
  badges: Badge[];
}

export function achievements(entries: { submission: Submission; challenge: Challenge }[], now: Date): ProfileAchievements {
  const weeks = new Set(entries.map((entry) => entry.challenge.weekId));
  const sorted = [...weeks].sort();
  let bestStreak = 0;
  let run = 0;
  let previous: string | null = null;
  for (const week of sorted) {
    run = previous && previousWeekId(week) === previous ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    previous = week;
  }

  const thisWeek = isoWeekId(now);
  let cursor = weeks.has(thisWeek) ? thisWeek : previousWeekId(thisWeek);
  let currentStreak = 0;
  while (weeks.has(cursor)) {
    currentStreak += 1;
    cursor = previousWeekId(cursor);
  }

  const daysByWeek = new Map<string, Set<string>>();
  for (const { challenge } of entries) {
    daysByWeek.set(challenge.weekId, (daysByWeek.get(challenge.weekId) ?? new Set()).add(challenge.day));
  }
  const trinities = [...daysByWeek.values()].filter((days) => days.size === 3).length;

  const categories = new Map<string, number>();
  for (const { challenge } of entries) categories.set(challenge.category, (categories.get(challenge.category) ?? 0) + 1);
  const [topCategory, topCount] = [...categories.entries()].sort((a, b) => b[1] - a[1])[0] ?? ["", 0];

  const masters = entries.filter((entry) => entry.challenge.difficulty === "advanced").length;
  const sparksReceived = entries.reduce((sum, entry) => sum + entry.submission.sparkCount, 0);
  const comments = entries.reduce((sum, entry) => sum + entry.submission.commentCount, 0);

  const badges: Badge[] = [];
  if (bestStreak >= 2) badges.push({ id: "streak", count: bestStreak });
  if (trinities > 0) badges.push({ id: "trinity", count: trinities });
  if (topCount >= 3) badges.push({ id: "category", value: topCategory, count: topCount });
  if (masters > 0) badges.push({ id: "master", count: masters });
  if (sparksReceived >= 10) badges.push({ id: "kindled", count: sparksReceived });
  if (comments >= 5) badges.push({ id: "talked", count: comments });

  return { currentStreak, bestStreak, sparksReceived, badges };
}

export function weeklyStats(submissions: Submission[], now: Date) {
  const since = now.getTime() - 7 * 86_400_000;
  const recent = submissions.filter((submission) => new Date(submission.createdAt).getTime() >= since);
  return {
    runes: recent.length,
    runesmiths: new Set(recent.map((submission) => submission.uid)).size,
    sparks: recent.reduce((sum, submission) => sum + submission.sparkCount, 0),
  };
}
