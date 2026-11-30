import type { Metadata } from "next";
import { Dictionary } from "@/components/dictionary";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Dictionary",
  description: "Runeforge can speak plain English or magic words. Here is what every term means.",
  path: "/dictionary",
});

export default function DictionaryPage() {
  return <Dictionary />;
}
