import type { SlotDay } from "./week";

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

export interface Requirement {
  title: string;
  detail: string;
  priority: "core" | "stretch";
}

export interface Deliverable {
  title: string;
  detail: string;
}

export interface MarketSignal {
  value: string;
  label: string;
  sourceUrl: string;
}

export interface Challenge {
  id: string;
  weekId: string;
  day: SlotDay;
  title: string;
  slug: string;
  summary: string;
  challenge: string;
  objectives: string[];
  requirements: Requirement[];
  deliverables: Deliverable[];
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

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  htmlUrl: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  twitter: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  createdAt: string;
}

export interface ContributionDay {
  date: string;
  level: number;
  count: number;
}

export interface ContributionCalendar {
  total: number;
  days: ContributionDay[];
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
  sparkCount: number;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  submissionId: string;
  challengeId: string;
  uid: string;
  githubUsername: string;
  photoURL: string | null;
  body: string;
  createdAt: string;
}

export interface ChallengeRef {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
}

export interface FeedItem {
  submission: Submission;
  challenge: ChallengeRef;
}

export interface Participants {
  count: number;
  people: { githubUsername: string; photoURL: string | null }[];
}

export type ActionResult = { ok: true } | { ok: false; error: string };
