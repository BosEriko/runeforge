"use client";

import Link from "next/link";
import { CalendarOutlined, ClockCircleOutlined, StopOutlined, SyncOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Tag, Tooltip, Typography } from "antd";
import type { Challenge, ChallengePhase } from "@/lib/types";
import { AutoRefresh } from "./auto-refresh";
import { categoryColor, difficultyColor, DIFFICULTY_LABEL, formatDate, PHASE_COLORS } from "./challenge-style";
import { usePalette } from "./theme-provider";

const { Text, Paragraph } = Typography;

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
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0 7px",
        fontSize: 12,
        fontWeight: 500,
        lineHeight: "18px",
        whiteSpace: "nowrap",
        color,
        border: `1px solid ${color}`,
        borderRadius: "2em",
      }}
    >
      {DIFFICULTY_LABEL[difficulty]}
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

export function MetaRow({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <Flex gap={16} wrap align="center" style={{ fontSize: 12, color: palette.fgMuted }}>
      <CategoryDot category={challenge.category} />
      <span>
        <ClockCircleOutlined /> ~{challenge.estimatedHours}h
      </span>
      <span>
        <CalendarOutlined /> {formatDate(challenge.publishedAt)}
      </span>
      <span style={{ fontFamily: "var(--font-mono)" }}>{challenge.weekId}</span>
    </Flex>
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

export function FeaturedChallenge({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <Card
      title={
        <Flex align="center" gap={8}>
          <ThunderboltOutlined style={{ color: palette.attention }} />
          <span>This week&apos;s challenge</span>
        </Flex>
      }
      extra={<Text style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: palette.fgMuted }}>{challenge.weekId}</Text>}
    >
      <Flex vertical gap={12}>
        <Flex align="center" gap={8} wrap>
          <Link href={`/challenges/${challenge.slug}`} className="gh-link" style={{ fontSize: 20, fontWeight: 600 }}>
            {challenge.title}
          </Link>
          <DifficultyLabel difficulty={challenge.difficulty} />
        </Flex>
        <Paragraph style={{ margin: 0, color: palette.fgMuted, fontSize: 14 }}>{challenge.summary}</Paragraph>
        <Topics skills={challenge.skills} />
        <PhaseBar phases={challenge.phases} />
        <Flex align="center" justify="space-between" gap={12} wrap>
          <MetaRow challenge={challenge} />
          <Link href={`/challenges/${challenge.slug}`}>
            <Button type="primary">Start challenge</Button>
          </Link>
        </Flex>
      </Flex>
    </Card>
  );
}

export function ChallengeList({ challenges }: { challenges: Challenge[] }) {
  const palette = usePalette();
  return (
    <div style={{ border: `1px solid ${palette.border}`, borderRadius: 6 }}>
      {challenges.map((challenge) => (
        <Flex key={challenge.weekId} className="box-row" vertical gap={8} style={{ padding: 16 }}>
          <Flex align="center" gap={8} wrap>
            <Link href={`/challenges/${challenge.slug}`} className="gh-link" style={{ fontSize: 16, fontWeight: 600 }}>
              {challenge.title}
            </Link>
            <DifficultyLabel difficulty={challenge.difficulty} />
          </Flex>
          <Paragraph style={{ margin: 0, color: palette.fgMuted }} ellipsis={{ rows: 2 }}>
            {challenge.summary}
          </Paragraph>
          <Topics skills={challenge.skills.slice(0, 5)} />
          <MetaRow challenge={challenge} />
        </Flex>
      ))}
    </div>
  );
}

export function PendingChallenge({ status }: { status: "running" | "failed" | "exhausted" | null }) {
  const palette = usePalette();
  const exhausted = status === "exhausted";
  const failed = status === "failed";

  const tone = exhausted
    ? { bg: palette.canvasSubtle, border: palette.border, fg: palette.fgMuted }
    : failed
      ? {
          bg: `color-mix(in srgb, ${palette.attention} 10%, transparent)`,
          border: `color-mix(in srgb, ${palette.attention} 40%, transparent)`,
          fg: palette.attention,
        }
      : { bg: palette.accentSubtle, border: `color-mix(in srgb, ${palette.accent} 40%, transparent)`, fg: palette.accent };

  const icon = exhausted ? <StopOutlined /> : <SyncOutlined spin={!failed} />;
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
    <div style={{ padding: "20px 16px", background: tone.bg, border: `1px solid ${tone.border}`, borderRadius: 6 }}>
      <Flex gap={12} align="flex-start">
        <span style={{ color: tone.fg, fontSize: 16, lineHeight: "22px" }}>{icon}</span>
        <Flex vertical gap={2}>
          <Text strong>{title}</Text>
          <Text style={{ color: palette.fgMuted }}>{body}</Text>
        </Flex>
      </Flex>
      {!exhausted && <AutoRefresh />}
    </div>
  );
}
