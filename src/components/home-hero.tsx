"use client";

import { Flex, Typography } from "antd";
import { SLOT_DAYS } from "@/lib/week";
import { RuneMark } from "./rune-mark";
import { usePalette } from "./theme-provider";
import { useTerms } from "./vocabulary-provider";

const { Text } = Typography;

export function HomeHero() {
  const terms = useTerms();
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "36px 32px",
        color: "#fff",
        borderRadius: 20,
        background: "linear-gradient(135deg, #4338ca 0%, #6d28d9 55%, #a21caf 100%)",
        boxShadow: "var(--gh-shadow)",
      }}
    >
      <div style={{ position: "absolute", right: -30, top: -30, opacity: 0.22, transform: "rotate(-12deg)" }} aria-hidden>
        <RuneMark size={200} />
      </div>
      <Flex vertical gap={12} style={{ position: "relative", maxWidth: 620 }}>
        <span style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2, letterSpacing: -0.5 }}>Forge a new project, three times a week</span>
        <span style={{ fontSize: 16, lineHeight: 1.6, opacity: 0.9 }}>
          Practical projects picked from what employers are hiring for. Build one, ship it to GitHub, and share it with
          the community.
        </span>
        <Flex gap={8} wrap style={{ marginTop: 6 }}>
          {SLOT_DAYS.map((slot) => (
            <span
              key={slot.day}
              style={{
                padding: "4px 12px",
                fontSize: 13,
                fontWeight: 500,
                borderRadius: 999,
                background: "rgba(255, 255, 255, 0.16)",
                border: "1px solid rgba(255, 255, 255, 0.28)",
              }}
            >
              {slot.label} · {terms.difficulty[slot.difficulty]}
            </span>
          ))}
        </Flex>
      </Flex>
    </div>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.2 }}>{children}</span>;
}
export function EmptyFeed() {
  const palette = usePalette();
  return <Text style={{ color: palette.fgMuted }}>No challenges yet. The first one arrives on Monday.</Text>;
}
