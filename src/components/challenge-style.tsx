"use client";

import type { Difficulty } from "@/lib/types";
import type { Palette } from "./theme-provider";

const CATEGORY_COLORS: { match: RegExp; color: string }[] = [
  { match: /\b(ai|ml|llm|machine learning)\b/i, color: "#8250df" },
  { match: /backend|api|server/i, color: "#3178c6" },
  { match: /frontend|ui|web/i, color: "#e34c26" },
  { match: /devops|platform|infra|cloud|sre/i, color: "#f1a10d" },
  { match: /data/i, color: "#00add8" },
  { match: /secur/i, color: "#cf222e" },
  { match: /mobile|ios|android/i, color: "#3fb950" },
  { match: /test|qa|quality/i, color: "#bf8700" },
  { match: /perf/i, color: "#db61a2" },
];

export function categoryColor(category: string): string {
  return CATEGORY_COLORS.find(({ match }) => match.test(category))?.color ?? "#6e7781";
}

export function difficultyColor(difficulty: Difficulty, palette: Palette): string {
  return { beginner: palette.success, intermediate: palette.attention, advanced: palette.danger }[difficulty];
}

export const PHASE_COLORS = ["#3178c6", "#8250df", "#3fb950", "#f1a10d", "#db61a2", "#00add8"];

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso));
}

export function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function timeAgo(iso: string, nowIso: string) {
  const seconds = Math.max(0, (new Date(nowIso).getTime() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 7 * 86_400) return `${Math.floor(seconds / 86_400)}d ago`;
  return formatDate(iso);
}
