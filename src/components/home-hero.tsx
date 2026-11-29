"use client";

import { Flex, theme, Typography } from "antd";

const { Title, Paragraph, Text } = Typography;

export function HomeHero() {
  return (
    <Flex vertical gap={8} style={{ maxWidth: 680 }}>
      <Title style={{ margin: 0, fontSize: "clamp(30px, 5vw, 44px)", letterSpacing: -1, lineHeight: 1.1 }}>
        Weekend engineering challenges,{" "}
        <span
          style={{
            background: "linear-gradient(90deg, #6d4aff 0%, #ec4899 55%, #f97316 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          forged from the job market.
        </span>
      </Title>
      <Paragraph type="secondary" style={{ margin: 0, fontSize: 16 }}>
        One practical project every week, picked from what employers are asking for. Build it in a weekend, ship it to
        GitHub, and share it with the community.
      </Paragraph>
    </Flex>
  );
}

export function SectionLabel({ children, accent = false }: { children: string; accent?: boolean }) {
  const { token } = theme.useToken();
  return (
    <Text
      style={{
        fontFamily: "var(--font-geist-mono)",
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: 1.5,
        textTransform: "uppercase",
        color: accent ? token.colorPrimary : token.colorTextSecondary,
      }}
    >
      {children}
    </Text>
  );
}

export function EmptyFeed() {
  return <Text type="secondary">No challenges published yet. Check back this weekend.</Text>;
}
