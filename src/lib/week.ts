import type { Difficulty } from "./types";

export function isoWeekId(date: Date): string {
  const day = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const weekday = day.getUTCDay() || 7;
  day.setUTCDate(day.getUTCDate() + 4 - weekday);
  const yearStart = Date.UTC(day.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((day.getTime() - yearStart) / 86_400_000 + 1) / 7);
  return `${day.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export type SlotDay = "mon" | "wed" | "fri";

export const SLOT_DAYS: { day: SlotDay; offset: number; difficulty: Difficulty; label: string }[] = [
  { day: "mon", offset: 0, difficulty: "beginner", label: "Monday" },
  { day: "wed", offset: 2, difficulty: "intermediate", label: "Wednesday" },
  { day: "fri", offset: 4, difficulty: "advanced", label: "Friday" },
];

export const DAY_DIFFICULTY: Record<SlotDay, Difficulty> = { mon: "beginner", wed: "intermediate", fri: "advanced" };

export const DAY_LABEL: Record<SlotDay, string> = { mon: "Monday", wed: "Wednesday", fri: "Friday" };

export interface Slot {
  id: string;
  weekId: string;
  day: SlotDay;
  difficulty: Difficulty;
  date: string;
}

const DAY_MS = 86_400_000;

export function slotId(weekId: string, day: SlotDay): string {
  return `${weekId}-${day}`;
}

export function mondayOf(date: Date): Date {
  const day = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day;
}

export function weekMonday(weekId: string): Date {
  const [year, week] = weekId.split("-W").map(Number);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  return new Date(mondayOf(jan4).getTime() + (week - 1) * 7 * DAY_MS);
}

export function previousWeekId(weekId: string): string {
  return isoWeekId(new Date(weekMonday(weekId).getTime() - 7 * DAY_MS));
}

export function slotsForWeek(monday: Date): Slot[] {
  const weekId = isoWeekId(monday);
  return SLOT_DAYS.map(({ day, offset, difficulty }) => ({
    id: slotId(weekId, day),
    weekId,
    day,
    difficulty,
    date: new Date(monday.getTime() + offset * DAY_MS).toISOString(),
  }));
}

export function recentSlots(now: Date, count: number): Slot[] {
  const result: Slot[] = [];
  for (let monday = mondayOf(now); result.length < count; monday = new Date(monday.getTime() - 7 * DAY_MS)) {
    for (const slot of slotsForWeek(monday).reverse()) {
      if (new Date(slot.date) <= now && result.length < count) result.push(slot);
    }
  }
  return result.reverse();
}

const CHALLENGE_PATH = /^(\d{4})-w(\d{2})-(mon|wed|fri)(?:--(.+))?$/i;

export function challengePath(challenge: { id: string; slug: string }): string {
  return `/challenges/${challenge.id.toLowerCase()}--${challenge.slug}`;
}

export function parseChallengePath(segment: string): { id: string; slug: string | null } | null {
  const match = CHALLENGE_PATH.exec(segment);
  if (!match) return null;
  const [, year, week, day, slug] = match;
  return { id: `${year}-W${week}-${day.toLowerCase()}`, slug: slug ?? null };
}
