import type { BadgeId } from "./social";
import type { Difficulty } from "./types";

export type Vocabulary = "magic" | "plain";

export const VOCABULARY_COOKIE = "vocabulary";

export interface Terms {
  difficulty: Record<Difficulty, string>;
  submitCardTitle: string;
  submitPrompt: string;
  submitButton: string;
  signInToSubmit: string;
  submitModalTitle: string;
  submitAction: string;
  submittedToast: string;
  editTitle: string;
  updatedToast: string;
  removedToast: string;
  alreadySubmitted: string;
  descriptionLabel: string;
  listTitle: string;
  listEmpty: string;
  stamp: string;
  stampTooltip: string;
  repoNames: string;
  profileStat: string;
  profileSection: string;
  profileEmpty: string;
  submittedOn: string;
  memberBadge: string | null;
  navChallenges: string;
  dictionaryName: string;
  dictionaryTitle: string;
  dictionaryDescription: string;
  repoRules: (opens: string) => string;
  forgedDescription: string;
  statRunes: string;
  statRunesmiths: string;
  forgedEmptyTitle: string;
  forgedEmptyBody: string;
  ctaLatest: string;
  latestChallenges: string;
  spark: string;
  sparked: string;
  sparks: string;
  sortTop: string;
  recentTitle: string;
  recentTab: string;
  followingTab: string;
  forgedFor: string;
  recentEmpty: string;
  followingEmpty: string;
  participants: (count: number) => string;
  shareTitle: string;
  sharePrompt: string;
  shareText: (title: string) => string;
  shareChallengeText: (title: string) => string;
  achievements: string;
  streak: string;
  badges: Record<BadgeId, { name: string; description: (count: number, value?: string) => string }>;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const TERMS: Record<Vocabulary, Terms> = {
  magic: {
    difficulty: { beginner: "Apprentice", intermediate: "Adept", advanced: "Master" },
    submitCardTitle: "Forge your rune",
    submitPrompt: "Built something for this challenge? Share its repository to forge a rune.",
    submitButton: "Forge a rune",
    signInToSubmit: "Sign in with GitHub to forge",
    submitModalTitle: "Forge a rune",
    submitAction: "Forge rune",
    submittedToast: "Rune forged",
    editTitle: "Edit your rune",
    updatedToast: "Rune updated",
    removedToast: "Rune removed",
    alreadySubmitted: "Already forged",
    descriptionLabel: "Inscription (optional)",
    listTitle: "Forged runes",
    listEmpty: "No runes forged yet. Be the first.",
    stamp: "Forged",
    stampTooltip: "You forged a rune for this challenge",
    repoNames: "Rune names",
    profileStat: "Runes",
    profileSection: "Runes",
    profileEmpty: "No runes forged yet.",
    submittedOn: "Forged",
    memberBadge: "ᚱ Runesmith",
    navChallenges: "Challenges",
    dictionaryName: "Spellbook",
    dictionaryTitle: "The Runeforge spellbook",
    dictionaryDescription: "The forge has its own words. Here is what each one means, and the plain term it stands for.",
    repoRules: (opens) => `Your rune must be a public repository on your own GitHub account, created on or after ${opens}, with at least one commit since then. Forks can't be forged.`,
    forgedDescription: "Fresh runes from the forge. See what runesmiths are building, spark the ones you like and leave a word of counsel.",
    statRunes: "runes this week",
    statRunesmiths: "runesmiths this week",
    forgedEmptyTitle: "The anvil is cold",
    forgedEmptyBody: "No runes have been forged yet. Pick a challenge, build it and be the first name on this page.",
    ctaLatest: "Start the latest challenge",
    latestChallenges: "Open challenges",
    spark: "Spark",
    sparked: "Sparked",
    sparks: "Sparks",
    sortTop: "Brightest",
    recentTitle: "Recently forged",
    recentTab: "Everyone",
    followingTab: "Following",
    forgedFor: "forged a rune for",
    recentEmpty: "No runes forged yet. Be the first.",
    followingEmpty: "Runes from runesmiths you follow will appear here.",
    participants: (count) => `${plural(count, "runesmith", "runesmiths")} forged this`,
    shareTitle: "Rune forged!",
    sharePrompt: "Tell people what you built.",
    shareText: (title) => `I just forged a rune for "${title}" on Runeforge ✦`,
    shareChallengeText: (title) => `This week's challenge on Runeforge: "${title}"`,
    achievements: "Achievements",
    streak: "week streak",
    badges: {
      streak: { name: "Unbroken flame", description: (n) => `Forged runes ${n} weeks in a row` },
      trinity: { name: "Trinity", description: (n) => `Forged all three runes in a week ${n === 1 ? "once" : `${n} times`}` },
      category: { name: "Specialist", description: (n, v) => `${n} runes in ${v}` },
      master: { name: "Master smith", description: (n) => `Forged ${plural(n, "master rune", "master runes")}` },
      kindled: { name: "Kindled", description: (n) => `Received ${n} sparks` },
      talked: { name: "Talk of the forge", description: (n) => `${n} comments on their runes` },
    },
  },
  plain: {
    difficulty: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
    submitCardTitle: "Share your build",
    submitPrompt: "Built something for this challenge? Share your repository.",
    submitButton: "Submit repository",
    signInToSubmit: "Sign in with GitHub to submit",
    submitModalTitle: "Submit your repository",
    submitAction: "Submit repository",
    submittedToast: "Repository submitted",
    editTitle: "Edit your submission",
    updatedToast: "Submission updated",
    removedToast: "Submission removed",
    alreadySubmitted: "Already submitted",
    descriptionLabel: "Description (optional)",
    listTitle: "Community submissions",
    listEmpty: "No submissions yet. Be the first.",
    stamp: "Submitted",
    stampTooltip: "You submitted a repository for this challenge",
    repoNames: "Suggested repo names",
    profileStat: "Submissions",
    profileSection: "Submissions",
    profileEmpty: "No submissions yet.",
    submittedOn: "Submitted",
    memberBadge: null,
    navChallenges: "Challenges",
    dictionaryName: "Dictionary",
    dictionaryTitle: "The Runeforge dictionary",
    dictionaryDescription: "Runeforge can use magic words for some things. Here is what each one means in plain English.",
    repoRules: (opens) => `Your repository must be public, on your own GitHub account, created on or after ${opens}, and have at least one commit since then. Forks can't be submitted.`,
    forgedDescription: "The latest projects from the community. See what people are building, like the ones you enjoy and leave feedback.",
    statRunes: "submissions this week",
    statRunesmiths: "builders this week",
    forgedEmptyTitle: "Nothing here yet",
    forgedEmptyBody: "No one has submitted a project yet. Pick a challenge, build it and be the first on this page.",
    ctaLatest: "Start the latest challenge",
    latestChallenges: "Open challenges",
    spark: "Like",
    sparked: "Liked",
    sparks: "Likes",
    sortTop: "Top",
    recentTitle: "Recent submissions",
    recentTab: "Everyone",
    followingTab: "Following",
    forgedFor: "submitted to",
    recentEmpty: "No submissions yet. Be the first.",
    followingEmpty: "Submissions from people you follow will appear here.",
    participants: (count) => `${plural(count, "person", "people")} submitted`,
    shareTitle: "Submitted!",
    sharePrompt: "Tell people what you built.",
    shareText: (title) => `I just completed "${title}" on Runeforge`,
    shareChallengeText: (title) => `This week's challenge on Runeforge: "${title}"`,
    achievements: "Achievements",
    streak: "week streak",
    badges: {
      streak: { name: "Streak", description: (n) => `Submitted ${n} weeks in a row` },
      trinity: { name: "Full week", description: (n) => `Completed all three challenges in a week ${n === 1 ? "once" : `${n} times`}` },
      category: { name: "Specialist", description: (n, v) => `${n} submissions in ${v}` },
      master: { name: "Advanced", description: (n) => `Completed ${plural(n, "advanced challenge", "advanced challenges")}` },
      kindled: { name: "Well liked", description: (n) => `Received ${n} likes` },
      talked: { name: "Conversation starter", description: (n) => `${n} comments on their submissions` },
    },
  },
};
