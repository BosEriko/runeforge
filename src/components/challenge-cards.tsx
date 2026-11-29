"use client";

import Link from "next/link";
import { ArrowRightOutlined, CheckOutlined, ClockCircleOutlined } from "@ant-design/icons";
import { Col, Flex, Row, Tag, Tooltip } from "antd";
import type { Challenge, ChallengePhase, Participants } from "@/lib/types";
import { challengePath, DAY_LABEL } from "@/lib/week";
import { categoryColor, difficultyColor, formatDate, PHASE_COLORS } from "./challenge-style";
import { ColorCard, tint } from "./color-card";
import { AvatarStack } from "./social";
import { usePalette } from "./theme-provider";
import { useTerms } from "./vocabulary-provider";
import { useSubmittedChallenges } from "./use-submitted-challenges";

export function CategoryDot({ category }: { category: string }) {
  return (
    <Flex align="center" gap={6} component="span">
      <span style={{ width: 12, height: 12, borderRadius: "50%", background: categoryColor(category), border: "1px solid #ffffff26" }} />
      <span>{category}</span>
    </Flex>
  );
}

export function DifficultyLabel({ difficulty }: { difficulty: Challenge["difficulty"] }) {
  const color = difficultyColor(difficulty, usePalette());
  const label = useTerms().difficulty[difficulty];
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0 10px",
        fontSize: 12,
        fontWeight: 600,
        lineHeight: "22px",
        whiteSpace: "nowrap",
        color,
        background: tint(color, 16),
        borderRadius: 999,
      }}
    >
      {label}
    </span>
  );
}

export function Topics({ skills }: { skills: string[] }) {
  return (
    <Flex gap={6} wrap>
      {skills.map((skill) => (
        <Tag key={skill} variant="filled" style={{ margin: 0, borderRadius: "2em", padding: "0 10px", fontSize: 12, fontWeight: 500, lineHeight: "22px" }}>
          {skill}
        </Tag>
      ))}
    </Flex>
  );
}

export function SubmittedCheck() {
  const palette = usePalette();
  const terms = useTerms();
  return (
    <Tooltip title={terms.stampTooltip}>
      <span
        aria-label={terms.stamp}
        className="stamp"
        style={{
          position: "absolute",
          right: -10,
          bottom: -12,
          zIndex: 1,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "4px 10px",
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: 1.5,
          textTransform: "uppercase",
          color: palette.success,
          background: `color-mix(in srgb, ${palette.success} 12%, ${palette.surface})`,
          border: `2px solid ${palette.success}`,
          outline: `1px solid ${palette.success}`,
          outlineOffset: 2,
          borderRadius: 6,
          boxShadow: "var(--gh-shadow)",
        }}
      >
        <CheckOutlined style={{ fontSize: 16 }} /> {terms.stamp}
      </span>
    </Tooltip>
  );
}

export function PhaseBar({ phases, height = 8 }: { phases: ChallengePhase[]; height?: number }) {
  const palette = usePalette();
  const total = phases.reduce((sum, phase) => sum + phase.hours, 0);
  if (total === 0) return null;
  return (
    <div style={{ display: "flex", height, overflow: "hidden", borderRadius: 6, background: palette.neutralMuted, gap: 2 }}>
      {phases.map((phase, index) => (
        <Tooltip key={phase.name} title={`${phase.name} · ${phase.hours}h`}>
          <span style={{ width: `${(phase.hours / total) * 100}%`, background: PHASE_COLORS[index % PHASE_COLORS.length] }} />
        </Tooltip>
      ))}
    </div>
  );
}

export function FeaturedChallenge({ challenge, participants }: { challenge: Challenge; participants?: Participants }) {
  const palette = usePalette();
  const color = difficultyColor(challenge.difficulty, palette);
  const submitted = useSubmittedChallenges().has(challenge.id);
  return (
    <Link href={challengePath(challenge)} className="featured" style={{ position: "relative", display: "block", color: palette.fg, textDecoration: "none" }}>
      {submitted && <SubmittedCheck />}
      <ColorCard color={color} band className="lift" padding="26px 28px">
        <Flex vertical gap={14}>
          <Flex align="center" gap={10} wrap>
            <DifficultyLabel difficulty={challenge.difficulty} />
            <span style={{ fontSize: 13, fontWeight: 500, color: palette.fgMuted }}>
              Latest · {DAY_LABEL[challenge.day]}, {formatDate(challenge.publishedAt)}
            </span>
          </Flex>
          <span className="featured-title" style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.2, letterSpacing: -0.5 }}>
            {challenge.title}
          </span>
          <span style={{ maxWidth: 720, fontSize: 16, lineHeight: 1.6, color: palette.fgMuted }}>{challenge.summary}</span>
          <Topics skills={challenge.skills} />
          <PhaseBar phases={challenge.phases} />
          {participants && <AvatarStack participants={participants} size={28} />}
          <Flex align="center" justify="space-between" gap={12} wrap>
            <Flex align="center" gap={16} wrap style={{ fontSize: 13, color: palette.fgMuted }}>
              <CategoryDot category={challenge.category} />
              <span>
                <ClockCircleOutlined /> ~{challenge.estimatedHours}h
              </span>
            </Flex>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                fontWeight: 600,
                color: "#fff",
                borderRadius: 10,
                background: palette.accent,
              }}
            >
              Start challenge <ArrowRightOutlined />
            </span>
          </Flex>
        </Flex>
      </ColorCard>
    </Link>
  );
}

function groupByWeek(challenges: Challenge[]) {
  const weeks = new Map<string, Challenge[]>();
  for (const challenge of challenges) weeks.set(challenge.weekId, [...(weeks.get(challenge.weekId) ?? []), challenge]);
  return [...weeks.entries()];
}

function ChallengeTile({
  challenge,
  submitted,
  participants,
}: {
  challenge: Challenge;
  submitted: boolean;
  participants?: Participants;
}) {
  const palette = usePalette();
  const color = difficultyColor(challenge.difficulty, palette);
  return (
    <Link href={challengePath(challenge)} className="list-row" style={{ position: "relative", display: "block", height: "100%", color: palette.fg, textDecoration: "none" }}>
      {submitted && <SubmittedCheck />}
      <ColorCard color={color} band className="lift" padding={18} style={{ height: "100%" }}>
        <Flex vertical gap={10} style={{ height: "100%" }}>
          <Flex align="center" justify="space-between" gap={8}>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", color }}>
              {DAY_LABEL[challenge.day]}
            </span>
            <Flex align="center" gap={6}>
                <DifficultyLabel difficulty={challenge.difficulty} />
            </Flex>
          </Flex>
          <span className="list-title" style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.35 }}>
            {challenge.title}
          </span>
          <span className="clamp-2" style={{ fontSize: 14, lineHeight: 1.55, color: palette.fgMuted }}>
            {challenge.summary}
          </span>
          {participants && <AvatarStack participants={participants} size={22} />}
          <Flex align="center" gap={12} wrap style={{ marginTop: "auto", paddingTop: 4, fontSize: 12, color: palette.fgMuted }}>
            <CategoryDot category={challenge.category} />
            <span>
              <ClockCircleOutlined /> ~{challenge.estimatedHours}h
            </span>
          </Flex>
        </Flex>
      </ColorCard>
    </Link>
  );
}

export function ChallengeList({
  challenges,
  participants = {},
}: {
  challenges: Challenge[];
  participants?: Record<string, Participants>;
}) {
  const palette = usePalette();
  const submitted = useSubmittedChallenges();
  return (
    <Flex vertical gap={28}>
      {groupByWeek(challenges).map(([weekId, items]) => (
        <section key={weekId}>
          <Flex align="baseline" gap={10} style={{ marginBottom: 12 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>Week {Number(weekId.slice(6))}</span>
            <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: palette.fgMuted }}>{weekId}</span>
          </Flex>
          <Row gutter={[16, 16]}>
            {items.map((challenge) => (
              <Col key={challenge.id} xs={24} sm={12} lg={8}>
                <ChallengeTile challenge={challenge} submitted={submitted.has(challenge.id)} participants={participants[challenge.id]} />
              </Col>
            ))}
          </Row>
        </section>
      ))}
    </Flex>
  );
}
