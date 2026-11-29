"use client";

import type { ReactNode } from "react";
import {
  BugOutlined,
  CloudServerOutlined,
  CodeOutlined,
  DatabaseOutlined,
  DeploymentUnitOutlined,
  LayoutOutlined,
  MobileOutlined,
  RobotOutlined,
  SafetyOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import type { Difficulty } from "@/lib/types";

interface CategoryStyle {
  color: string;
  gradient: string;
  icon: ReactNode;
}

const CATEGORY_STYLES: { match: RegExp; style: CategoryStyle }[] = [
  { match: /\b(ai|ml|llm|machine learning)\b/i, style: { color: "#a855f7", gradient: "linear-gradient(135deg, #7c3aed 0%, #c026d3 100%)", icon: <RobotOutlined /> } },
  { match: /backend|api|server/i, style: { color: "#3b82f6", gradient: "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)", icon: <CloudServerOutlined /> } },
  { match: /frontend|ui|web/i, style: { color: "#ec4899", gradient: "linear-gradient(135deg, #db2777 0%, #f97316 100%)", icon: <LayoutOutlined /> } },
  { match: /devops|platform|infra|cloud|sre/i, style: { color: "#f97316", gradient: "linear-gradient(135deg, #ea580c 0%, #eab308 100%)", icon: <DeploymentUnitOutlined /> } },
  { match: /data/i, style: { color: "#14b8a6", gradient: "linear-gradient(135deg, #0d9488 0%, #22c55e 100%)", icon: <DatabaseOutlined /> } },
  { match: /secur/i, style: { color: "#ef4444", gradient: "linear-gradient(135deg, #dc2626 0%, #9333ea 100%)", icon: <SafetyOutlined /> } },
  { match: /mobile|ios|android/i, style: { color: "#22c55e", gradient: "linear-gradient(135deg, #16a34a 0%, #0ea5e9 100%)", icon: <MobileOutlined /> } },
  { match: /test|qa|quality/i, style: { color: "#eab308", gradient: "linear-gradient(135deg, #ca8a04 0%, #f43f5e 100%)", icon: <BugOutlined /> } },
  { match: /perf/i, style: { color: "#f43f5e", gradient: "linear-gradient(135deg, #e11d48 0%, #f59e0b 100%)", icon: <ThunderboltOutlined /> } },
];

const FALLBACK: CategoryStyle = {
  color: "#6d4aff",
  gradient: "linear-gradient(135deg, #6d4aff 0%, #22d3ee 100%)",
  icon: <CodeOutlined />,
};

export function categoryStyle(category: string): CategoryStyle {
  return CATEGORY_STYLES.find(({ match }) => match.test(category))?.style ?? FALLBACK;
}

export const DIFFICULTY: Record<Difficulty, { color: string; level: number; label: string }> = {
  beginner: { color: "#22c55e", level: 1, label: "Beginner" },
  intermediate: { color: "#f59e0b", level: 2, label: "Intermediate" },
  advanced: { color: "#ef4444", level: 3, label: "Advanced" },
};

export const PHASE_COLORS = ["#6d4aff", "#06b6d4", "#22c55e", "#f59e0b", "#ec4899", "#ef4444"];

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso));
}
