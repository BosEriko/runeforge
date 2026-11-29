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
}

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
  },
};
