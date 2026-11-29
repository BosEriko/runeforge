export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface ResearchSource {
  title: string;
  url: string;
}

export interface ChallengePhase {
  name: string;
  hours: number;
  description: string;
}

export interface SkillFocus {
  skill: string;
  level: number;
}

export interface MarketSignal {
  value: string;
  label: string;
  sourceUrl: string;
}

export interface Challenge {
  weekId: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: string;
  skills: string[];
  difficulty: Difficulty;
  estimatedHours: number;
  marketRelevance: string;
  sources: ResearchSource[];
  phases: ChallengePhase[];
  skillFocus: SkillFocus[];
  marketSignals: MarketSignal[];
  repoNames: string[];
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  githubId: string;
  githubUsername: string;
  displayName: string | null;
  photoURL: string | null;
}

export interface Submission {
  id: string;
  challengeId: string;
  uid: string;
  githubUsername: string;
  displayName: string | null;
  photoURL: string | null;
  repoUrl: string;
  repoFullName: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export type ActionResult = { ok: true } | { ok: false; error: string };
