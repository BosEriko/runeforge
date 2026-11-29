"use client";

import { Column, Radar } from "@ant-design/charts";
import type { ChallengePhase, SkillFocus } from "@/lib/types";

export function PhaseChart({ phases, colors, isDark }: { phases: ChallengePhase[]; colors: string[]; isDark: boolean }) {
  return (
    <Column
      data={phases.map((phase, index) => ({ phase: `${index + 1}. ${phase.name}`, hours: phase.hours }))}
      xField="phase"
      yField="hours"
      colorField="phase"
      autoFit
      height={220}
      theme={isDark ? "classicDark" : "classic"}
      legend={false}
      scale={{ color: { range: colors } }}
      axis={{ x: { title: null, label: false }, y: { title: null, labelFormatter: (value: number) => `${value}h` } }}
      style={{ radiusTopLeft: 8, radiusTopRight: 8, maxWidth: 56 }}
      label={{ text: (d: { hours: number }) => `${d.hours}h`, position: "top", style: { fontWeight: 600 } }}
      tooltip={{ items: [{ channel: "y", valueFormatter: (value: number) => `${value} hours` }] }}
    />
  );
}

export function SkillRadarChart({ skills, color, isDark }: { skills: SkillFocus[]; color: string; isDark: boolean }) {
  return (
    <Radar
      data={skills.map((s) => ({ skill: s.skill, level: s.level }))}
      xField="skill"
      yField="level"
      autoFit
      height={280}
      theme={isDark ? "classicDark" : "classic"}
      area={{ style: { fill: color, fillOpacity: 0.25 } }}
      line={{ style: { stroke: color, lineWidth: 2 } }}
      point={{ shapeField: "circle", sizeField: 4, style: { fill: color } }}
      scale={{ x: { padding: 0.5, align: 0 }, y: { domainMin: 0, domainMax: 5, tickCount: 5, nice: false } }}
      axis={{ x: { grid: true, title: null }, y: { zIndex: 1, title: null, label: false, gridStrokeOpacity: 0.4 } }}
      legend={false}
      tooltip={{ items: [{ channel: "y", name: "Focus", valueFormatter: (value: number) => `${value}/5` }] }}
    />
  );
}
