import type { Metadata } from "next";
import { Dictionary } from "@/components/dictionary";

export const metadata: Metadata = {
  title: "Dictionary",
  description: "The words Runeforge uses, and what they mean in plain terms.",
};

export default function DictionaryPage() {
  return <Dictionary />;
}
