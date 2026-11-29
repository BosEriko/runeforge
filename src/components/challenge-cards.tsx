"use client";

import Link from "next/link";
import { ArrowRightOutlined, CalendarOutlined, ClockCircleOutlined } from "@ant-design/icons";
import { Card, Col, Flex, Progress, Row, Tag, theme, Typography } from "antd";
import type { Challenge } from "@/lib/types";
import { categoryStyle, DIFFICULTY, formatDate } from "./challenge-style";
import { AutoRefresh } from "./auto-refresh";

const { Title, Paragraph, Text } = Typography;

export function DifficultyMeter({ difficulty }: { difficulty: Challenge["difficulty"] }) {
  const style = DIFFICULTY[difficulty];
  return (
    <Flex align="center" gap={8}>
      <Progress steps={3} percent={(style.level / 3) * 100} showInfo={false} strokeColor={style.color} size={[14, 6]} />
      <Text style={{ color: style.color, fontWeight: 600, fontSize: 13 }}>{style.label}</Text>
    </Flex>
  );
}

export function ChallengeCover({
  challenge,
  height = 140,
  large = false,
  fill = false,
}: {
  challenge: Challenge;
  height?: number;
  large?: boolean;
  fill?: boolean;
}) {
  const style = categoryStyle(challenge.category);
  return (
    <div
      style={{
        position: "relative",
        height: fill ? "100%" : height,
        minHeight: height,
        boxSizing: "border-box",
        overflow: "hidden",
        background: style.gradient,
        color: "#fff",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.25) 0, transparent 40%), radial-gradient(circle at 85% 80%, rgba(255,255,255,0.18) 0, transparent 45%), linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "auto, auto, 24px 24px, 24px 24px",
        }}
      />
      <span aria-hidden style={{ position: "absolute", right: large ? 24 : 12, bottom: large ? -24 : -16, fontSize: large ? 160 : 96, opacity: 0.22, lineHeight: 1 }}>
        {style.icon}
      </span>
      <Flex vertical justify="space-between" style={{ position: "relative", height: "100%", padding: large ? 24 : 16, boxSizing: "border-box" }}>
        <Flex gap={8} wrap>
          <Tag variant="filled" style={{ background: "rgba(255,255,255,0.22)", color: "#fff", fontWeight: 600, margin: 0 }} icon={style.icon}>
            {challenge.category}
          </Tag>
          <Tag variant="filled" style={{ background: "rgba(0,0,0,0.22)", color: "#fff", fontFamily: "var(--font-geist-mono)", margin: 0 }}>
            {challenge.weekId}
          </Tag>
        </Flex>
        <Flex gap={16} style={{ fontSize: 13, fontWeight: 500 }}>
          <span>
            <ClockCircleOutlined /> ~{challenge.estimatedHours}h
          </span>
          <span>
            <CalendarOutlined /> {formatDate(challenge.publishedAt)}
          </span>
        </Flex>
      </Flex>
    </div>
  );
}

export function SkillTags({ skills, color }: { skills: string[]; color: string }) {
  return (
    <Flex gap={6} wrap>
      {skills.map((skill) => (
        <Tag key={skill} color={color} variant="outlined" style={{ margin: 0, borderRadius: 999 }}>
          {skill}
        </Tag>
      ))}
    </Flex>
  );
}

export function FeaturedChallenge({ challenge }: { challenge: Challenge }) {
  const style = categoryStyle(challenge.category);
  return (
    <Link href={`/challenges/${challenge.slug}`} style={{ display: "block" }}>
      <Card hoverable styles={{ body: { padding: 0 } }} style={{ overflow: "hidden" }}>
        <Row>
          <Col xs={24} md={10} style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ flex: 1 }}>
              <ChallengeCover challenge={challenge} height={240} large fill />
            </div>
          </Col>
          <Col xs={24} md={14}>
            <Flex vertical gap={14} style={{ padding: 24, height: "100%", boxSizing: "border-box" }}>
              <DifficultyMeter difficulty={challenge.difficulty} />
              <Title level={2} style={{ margin: 0, letterSpacing: -0.5 }}>
                {challenge.title}
              </Title>
              <Paragraph type="secondary" style={{ margin: 0, fontSize: 15 }}>
                {challenge.summary}
              </Paragraph>
              <SkillTags skills={challenge.skills} color={style.color} />
              <Text strong style={{ color: style.color, marginTop: "auto" }}>
                Start the challenge <ArrowRightOutlined />
              </Text>
            </Flex>
          </Col>
        </Row>
      </Card>
    </Link>
  );
}

export function ChallengeGrid({ challenges }: { challenges: Challenge[] }) {
  return (
    <Row gutter={[16, 16]}>
      {challenges.map((challenge) => {
        const style = categoryStyle(challenge.category);
        return (
          <Col key={challenge.weekId} xs={24} sm={12} lg={8}>
            <Link href={`/challenges/${challenge.slug}`} style={{ display: "block", height: "100%" }}>
              <Card hoverable cover={<ChallengeCover challenge={challenge} />} style={{ height: "100%", overflow: "hidden" }}>
                <Flex vertical gap={10}>
                  <DifficultyMeter difficulty={challenge.difficulty} />
                  <Title level={5} style={{ margin: 0 }}>
                    {challenge.title}
                  </Title>
                  <Paragraph type="secondary" ellipsis={{ rows: 2 }} style={{ margin: 0 }}>
                    {challenge.summary}
                  </Paragraph>
                  <SkillTags skills={challenge.skills.slice(0, 4)} color={style.color} />
                </Flex>
              </Card>
            </Link>
          </Col>
        );
      })}
    </Row>
  );
}

export function PendingChallenge({ status }: { status: "running" | "failed" | "exhausted" | null }) {
  const { token } = theme.useToken();
  const exhausted = status === "exhausted";
  const failed = status === "failed";

  const title = exhausted
    ? "There's no challenge this week."
    : failed
      ? "This week's challenge isn't ready yet."
      : "This week's challenge is being forged…";
  const body = exhausted
    ? "This week's challenge couldn't be generated. Browse the previous challenges below, or check back next week."
    : failed
      ? "Generating it didn't work this time. It will be tried again in a few minutes."
      : "We're researching what the job market wants right now. It usually takes a few minutes, and this page updates on its own.";

  return (
    <Card
      style={{
        overflow: "hidden",
        borderStyle: "dashed",
        background: exhausted ? token.colorBgContainer : `linear-gradient(135deg, ${token.colorPrimaryBg} 0%, ${token.colorBgContainer} 70%)`,
      }}
    >
      <Flex align="center" gap={20} wrap>
        {!exhausted && (
          <Progress type="circle" percent={failed ? 30 : 66} status={failed ? "exception" : "active"} size={72} showInfo={false} />
        )}
        <Flex vertical gap={4} style={{ flex: 1, minWidth: 220 }}>
          <Title level={4} style={{ margin: 0 }}>
            {title}
          </Title>
          <Text type="secondary">{body}</Text>
        </Flex>
      </Flex>
      {!exhausted && <AutoRefresh />}
    </Card>
  );
}
