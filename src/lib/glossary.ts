import type { Difficulty } from "./types";

export interface GlossaryEntry {
  id: string;
  term: string;
  partOfSpeech: string;
  plain: string;
  definition: string;
  example: string;
  difficulty?: Difficulty;
}

export const CRAFT_TERMS: GlossaryEntry[] = [
  {
    id: "rune",
    term: "Rune",
    partOfSpeech: "noun",
    plain: "Submission",
    definition: "A public GitHub repository you built for a challenge and shared with the community.",
    example: "She forged a rune for Friday's GitOps challenge.",
  },
  {
    id: "forge",
    term: "Forge",
    partOfSpeech: "verb",
    plain: "Submit",
    definition: "To share your repository on a challenge, turning it into a rune everyone can see.",
    example: "Push your code, then forge it from the challenge page.",
  },
  {
    id: "forged",
    term: "Forged",
    partOfSpeech: "adjective",
    plain: "Submitted",
    definition: "Marks a challenge you have already forged a rune for. Look for the stamp on its card.",
    example: "Three of this week's challenges are forged.",
  },
  {
    id: "inscription",
    term: "Inscription",
    partOfSpeech: "noun",
    plain: "Description",
    definition: "The short note on a rune that says what you built and how.",
    example: "Her inscription explains the caching strategy in two lines.",
  },
  {
    id: "rune-names",
    term: "Rune names",
    partOfSpeech: "noun",
    plain: "Suggested repository names",
    definition: "Repository names picked for each challenge. Copy one, or create the repository on GitHub in one click.",
    example: "He named his repository after the first rune name.",
  },
  {
    id: "spark",
    term: "Spark",
    partOfSpeech: "noun, verb",
    plain: "Like",
    definition: "A one-click nod to someone's rune. Runes with the most sparks rise to the top of a challenge.",
    example: "His rate limiter got twelve sparks in a day.",
  },
  {
    id: "runesmith",
    term: "Runesmith",
    partOfSpeech: "noun",
    plain: "Member",
    definition: "Anyone who has signed in with GitHub. Every runesmith has a profile listing the runes they have forged.",
    example: "Visit a runesmith's profile to see their contribution graph.",
  },
];

export const RANK_TERMS: GlossaryEntry[] = [
  {
    id: "apprentice",
    term: "Apprentice",
    partOfSpeech: "rank",
    plain: "Beginner",
    definition: "Monday's challenge. A focused project of about 3 to 6 hours.",
    example: "Start the week with an apprentice challenge.",
    difficulty: "beginner",
  },
  {
    id: "adept",
    term: "Adept",
    partOfSpeech: "rank",
    plain: "Intermediate",
    definition: "Wednesday's challenge. A fuller build of about 6 to 12 hours.",
    example: "The adept challenge adds a second service to the mix.",
    difficulty: "intermediate",
  },
  {
    id: "master",
    term: "Master",
    partOfSpeech: "rank",
    plain: "Advanced",
    definition: "Friday's challenge. A weekend-sized project of about 10 to 16 hours.",
    example: "Save the master challenge for the weekend.",
    difficulty: "advanced",
  },
];
