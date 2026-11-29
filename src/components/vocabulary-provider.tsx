"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { TERMS, VOCABULARY_COOKIE, type Terms, type Vocabulary } from "@/lib/terms";

interface VocabularyState {
  vocabulary: Vocabulary;
  terms: Terms;
  setVocabulary: (next: Vocabulary) => void;
}

const VocabularyContext = createContext<VocabularyState>({
  vocabulary: "plain",
  terms: TERMS.plain,
  setVocabulary: () => {},
});

export function VocabularyProvider({ initial, children }: { initial: Vocabulary; children: ReactNode }) {
  const [vocabulary, setState] = useState<Vocabulary>(initial);

  function setVocabulary(next: Vocabulary) {
    document.cookie = `${VOCABULARY_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    setState(next);
  }

  return (
    <VocabularyContext.Provider value={{ vocabulary, terms: TERMS[vocabulary], setVocabulary }}>
      {children}
    </VocabularyContext.Provider>
  );
}

export function useVocabulary() {
  return useContext(VocabularyContext);
}

export function useTerms() {
  return useContext(VocabularyContext).terms;
}
