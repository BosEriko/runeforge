"use client";

import Link from "next/link";
import { ArrowRightOutlined } from "@ant-design/icons";
import { Flex, Tag, Tooltip } from "antd";
import type { Challenge, ChallengePhase } from "@/lib/types";
import { challengePath, DAY_LABEL } from "@/lib/week";
import { categoryColor, difficultyColor, DIFFICULTY_LABEL, formatDate, PHASE_COLORS } from "./challenge-style";
import { usePalette } from "./theme-provider";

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

export function DifficultyDot({ difficulty, size = 8 }: { difficulty: Challenge["difficulty"]; size?: number }) {
  return (
    <span
      aria-hidden
      style={{ flex: "none", width: size, height: size, borderRadius: "50%", background: difficultyColor(difficulty, usePalette()) }}
    />
  );
}

export function FeaturedChallenge({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <Link href={challengePath(challenge)} className="featured" style={{ display: "block", color: palette.fg, textDecoration: "none" }}>
      <Flex vertical gap={12}>
        <Flex align="center" gap={8} style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.6, textTransform: "uppercase", color: palette.fgMuted }}>
          <DifficultyDot difficulty={challenge.difficulty} />
          <span>
            Latest · {DAY_LABEL[challenge.day]}, {formatDate(challenge.publishedAt)}
          </span>
        </Flex>
        <span className="featured-title" style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.2, letterSpacing: -0.6 }}>
          {challenge.title}
        </span>
        <span style={{ maxWidth: 640, fontSize: 16, lineHeight: 1.55, color: palette.fgMuted }}>{challenge.summary}</span>
        <Flex align="center" gap={16} wrap style={{ marginTop: 4, fontSize: 13, color: palette.fgMuted }}>
          <span>{DIFFICULTY_LABEL[challenge.difficulty]}</span>
          <span>{challenge.category}</span>
          <span>~{challenge.estimatedHours}h</span>
          <span style={{ color: palette.accent, fontWeight: 500 }}>
            Start challenge <ArrowRightOutlined />
          </span>
        </Flex>
      </Flex>
    </Link>
  );
}

function groupByWeek(challenges: Challenge[]) {
  const weeks = new Map<string, Challenge[]>();
  for (const challenge of challenges) weeks.set(challenge.weekId, [...(weeks.get(challenge.weekId) ?? []), challenge]);
  return [...weeks.entries()];
}

export function ChallengeList({ challenges }: { challenges: Challenge[] }) {
  const palette = usePalette();
  return (
    <Flex vertical gap={32}>
      {groupByWeek(challenges).map(([weekId, items]) => (
        <section key={weekId}>
          <Flex
            justify="space-between"
            style={{ paddingBottom: 8, fontSize: 12, color: palette.fgMuted, borderBottom: `1px solid ${palette.border}` }}
          >
            <span>Week {Number(weekId.slice(6))}</span>
            <span style={{ fontFamily: "var(--font-mono)" }}>{weekId}</span>
          </Flex>
          {items.map((challenge) => (
            <Link
              key={challenge.id}
              href={challengePath(challenge)}
              className="list-row"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "14px 0",
                color: palette.fg,
                textDecoration: "none",
                borderBottom: `1px solid ${palette.borderMuted}`,
              }}
            >
              <span style={{ width: 28, flex: "none", fontSize: 12, fontFamily: "var(--font-mono)", color: palette.fgMuted }}>
                {DAY_LABEL[challenge.day]?.slice(0, 3)}
              </span>
              <DifficultyDot difficulty={challenge.difficulty} />
              <span className="list-title" style={{ flex: 1, minWidth: 0, fontWeight: 500 }}>
                {challenge.title}
              </span>
              <span className="list-meta" style={{ flex: "none", fontSize: 12, color: palette.fgMuted }}>
                {challenge.category} · ~{challenge.estimatedHours}h
              </span>
            </Link>
          ))}
        </section>
      ))}
    </Flex>
  );
}
