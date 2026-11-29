"use client";

import { Typography } from "antd";
import { usePalette } from "./theme-provider";

const { Text } = Typography;

export function HomeHero() {
  const palette = usePalette();
  return (
    <Text style={{ display: "block", maxWidth: 560, color: palette.fgMuted, fontSize: 15 }}>
      Practical projects picked from what employers are hiring for. Beginner on Monday, intermediate on Wednesday,
      advanced on Friday.
    </Text>
  );
}

export function SectionLabel({ children }: { children: string }) {
  const palette = usePalette();
  return (
    <Text style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.6, textTransform: "uppercase", color: palette.fgMuted }}>
      {children}
    </Text>
  );
}

export function EmptyFeed() {
  const palette = usePalette();
  return <Text style={{ color: palette.fgMuted }}>No challenges yet. The first one arrives on Monday.</Text>;
}
