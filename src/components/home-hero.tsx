"use client";

import { Flex, Typography } from "antd";
import { usePalette } from "./theme-provider";

const { Title, Text } = Typography;

export function HomeHero() {
  const palette = usePalette();
  return (
    <Flex vertical gap={4} style={{ paddingBottom: 16, borderBottom: `1px solid ${palette.border}` }}>
      <Title level={2} style={{ margin: 0, fontWeight: 600 }}>
        Engineering challenges, three times a week
      </Title>
      <Text style={{ color: palette.fgMuted, fontSize: 16 }}>
        Three practical projects every week, picked from what employers are asking for: beginner on Monday,
        intermediate on Wednesday and advanced on Friday. Build one, ship it to GitHub, and share it with the community.
      </Text>
    </Flex>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return (
    <Title level={4} style={{ margin: 0, fontWeight: 600 }}>
      {children}
    </Title>
  );
}

export function EmptyFeed() {
  const palette = usePalette();
  return <Text style={{ color: palette.fgMuted }}>No challenges published yet. Check back on Monday.</Text>;
}
