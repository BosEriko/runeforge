"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  AimOutlined,
  BookOutlined,
  BulbOutlined,
  CheckCircleOutlined,
  InboxOutlined,
  StarOutlined,
  UnorderedListOutlined,
  CalendarOutlined,
  PlusOutlined,
  ClockCircleOutlined,
  FieldTimeOutlined,
  FireOutlined,
  LinkOutlined,
  RiseOutlined,
  TagOutlined,
} from "@ant-design/icons";
import { Card, Col, Flex, Row, Tooltip, Typography } from "antd";
import type { Challenge, Requirement } from "@/lib/types";
import { CategoryDot, DifficultyLabel, PhaseBar, Topics } from "./challenge-cards";
import { DAY_LABEL } from "@/lib/week";
import { formatDate, hostname, PHASE_COLORS } from "./challenge-style";
import { usePalette } from "./theme-provider";

const { Title, Text, Paragraph } = Typography;

function BoxTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Flex align="center" gap={8}>
      {icon}
      <span>{children}</span>
    </Flex>
  );
}

export function ChallengeHeader({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <Flex vertical gap={8} style={{ paddingBottom: 16, borderBottom: `1px solid ${palette.border}` }}>
      <Flex align="center" gap={6} style={{ fontSize: 14, color: palette.fgMuted }}>
        <BookOutlined />
        <Link href="/" className="gh-link">
          challenges
        </Link>
        <span>/</span>
        <span style={{ fontFamily: "var(--font-mono)" }}>{challenge.weekId}</span>
        <span>/</span>
        <span>{DAY_LABEL[challenge.day]}</span>
      </Flex>
      <Flex align="center" gap={10} wrap>
        <Title level={2} style={{ margin: 0, fontWeight: 600 }}>
          {challenge.title}
        </Title>
        <DifficultyLabel difficulty={challenge.difficulty} />
      </Flex>
    </Flex>
  );
}

function GroupLabel({ children }: { children: ReactNode }) {
  const palette = usePalette();
  return (
    <Text strong style={{ fontSize: 12, letterSpacing: 0.4, textTransform: "uppercase", color: palette.fgMuted }}>
      {children}
    </Text>
  );
}

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <Card title={<BoxTitle icon={<AimOutlined />}>The challenge</BoxTitle>}>
      <Flex vertical gap={20}>
        <Paragraph style={{ margin: 0, fontSize: 16, lineHeight: 1.6 }}>{challenge.challenge}</Paragraph>
        {challenge.objectives.length > 0 && (
          <Flex vertical gap={10}>
            <GroupLabel>What you&apos;ll learn</GroupLabel>
            <Row gutter={[12, 12]}>
              {challenge.objectives.map((objective) => (
                <Col key={objective} xs={24} sm={12}>
                  <Flex
                    gap={10}
                    align="flex-start"
                    style={{ height: "100%", padding: 12, borderRadius: 6, background: palette.accentSubtle, boxSizing: "border-box" }}
                  >
                    <BulbOutlined style={{ color: palette.accent, marginTop: 4 }} />
                    <Text>{objective}</Text>
                  </Flex>
                </Col>
              ))}
            </Row>
          </Flex>
        )}
      </Flex>
    </Card>
  );
}

function RequirementGroup({ label, icon, items }: { label: string; icon: ReactNode; items: Requirement[] }) {
  const palette = usePalette();
  if (items.length === 0) return null;
  return (
    <>
      <Flex className="box-row" align="center" gap={8} style={{ padding: "8px 16px", background: palette.canvasSubtle }}>
        <GroupLabel>{label}</GroupLabel>
        <Text style={{ fontSize: 12, color: palette.fgMuted }}>{items.length}</Text>
      </Flex>
      {items.map((item) => (
        <Flex key={item.title} className="box-row" gap={12} align="flex-start" style={{ padding: "12px 16px" }}>
          <span style={{ fontSize: 16, lineHeight: "22px" }}>{icon}</span>
          <Flex vertical gap={2}>
            <Text strong>{item.title}</Text>
            <Text style={{ color: palette.fgMuted }}>{item.detail}</Text>
          </Flex>
        </Flex>
      ))}
    </>
  );
}

export function RequirementsCard({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  if (challenge.requirements.length === 0) return null;
  const core = challenge.requirements.filter((r) => r.priority === "core");
  const stretch = challenge.requirements.filter((r) => r.priority === "stretch");
  return (
    <Card
      title={<BoxTitle icon={<UnorderedListOutlined />}>Requirements</BoxTitle>}
      extra={
        <Text style={{ color: palette.fgMuted, fontSize: 12 }}>
          {core.length} core{stretch.length > 0 ? ` · ${stretch.length} stretch` : ""}
        </Text>
      }
      styles={{ body: { padding: 0 } }}
    >
      <RequirementGroup label="Core" icon={<CheckCircleOutlined style={{ color: palette.success }} />} items={core} />
      <RequirementGroup label="Stretch goals" icon={<StarOutlined style={{ color: palette.done }} />} items={stretch} />
    </Card>
  );
}

export function DeliverablesCard({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  if (challenge.deliverables.length === 0) return null;
  return (
    <Card title={<BoxTitle icon={<InboxOutlined />}>Deliverables</BoxTitle>}>
      <Row gutter={[12, 12]}>
        {challenge.deliverables.map((deliverable, index) => (
          <Col key={deliverable.title} xs={24} sm={12}>
            <Flex
              gap={12}
              align="flex-start"
              style={{ height: "100%", padding: 12, border: `1px solid ${palette.border}`, borderRadius: 6, boxSizing: "border-box" }}
            >
              <span
                style={{
                  flex: "none",
                  width: 28,
                  height: 28,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  color: palette.accent,
                  background: palette.accentSubtle,
                }}
              >
                {index + 1}
              </span>
              <Flex vertical gap={2}>
                <Text strong>{deliverable.title}</Text>
                <Text style={{ color: palette.fgMuted }}>{deliverable.detail}</Text>
              </Flex>
            </Flex>
          </Col>
        ))}
      </Row>
    </Card>
  );
}

export function WhyNowCard({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <Card title={<BoxTitle icon={<RiseOutlined />}>Why this matters now</BoxTitle>}>
      <Flex vertical gap={16}>
        {challenge.marketSignals.length > 0 && (
          <Row gutter={[12, 12]}>
            {challenge.marketSignals.map((signal) => (
              <Col key={signal.label} xs={24} sm={12}>
                <Flex
                  vertical
                  gap={2}
                  style={{ height: "100%", padding: 12, border: `1px solid ${palette.border}`, borderRadius: 6, boxSizing: "border-box" }}
                >
                  <Text style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.25 }}>{signal.value}</Text>
                  <Text style={{ color: palette.fgMuted }}>{signal.label}</Text>
                  <a href={signal.sourceUrl} target="_blank" rel="noopener noreferrer" className="gh-link" style={{ fontSize: 12 }}>
                    <LinkOutlined /> {hostname(signal.sourceUrl)}
                  </a>
                </Flex>
              </Col>
            ))}
          </Row>
        )}
        <Paragraph style={{ margin: 0, color: palette.fgMuted }}>{challenge.marketRelevance}</Paragraph>
      </Flex>
    </Card>
  );
}

export function PhasePlan({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  if (challenge.phases.length === 0) return null;
  const total = challenge.phases.reduce((sum, phase) => sum + phase.hours, 0);

  return (
    <Card
      title={<BoxTitle icon={<FieldTimeOutlined />}>Weekend plan</BoxTitle>}
      extra={<Text style={{ color: palette.fgMuted, fontSize: 12 }}>~{Math.round(total)} hours</Text>}
    >
      <Flex vertical gap={16}>
        <PhaseBar phases={challenge.phases} height={10} />
        <Flex gap={16} wrap style={{ fontSize: 12 }}>
          {challenge.phases.map((phase, index) => (
            <Flex key={phase.name} align="center" gap={6}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: PHASE_COLORS[index % PHASE_COLORS.length] }} />
              <Text strong style={{ fontSize: 12 }}>
                {phase.name}
              </Text>
              <Text style={{ fontSize: 12, color: palette.fgMuted }}>{Math.round((phase.hours / total) * 100)}%</Text>
            </Flex>
          ))}
        </Flex>
        <div style={{ position: "relative", paddingLeft: 28 }}>
          <span style={{ position: "absolute", left: 11, top: 4, bottom: 4, width: 2, background: palette.border }} />
          <Flex vertical gap={16}>
            {challenge.phases.map((phase, index) => (
              <div key={phase.name} style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: -28,
                    top: 0,
                    width: 24,
                    height: 24,
                    display: "grid",
                    placeItems: "center",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#fff",
                    borderRadius: "50%",
                    background: PHASE_COLORS[index % PHASE_COLORS.length],
                    boxShadow: `0 0 0 2px ${palette.canvas}`,
                  }}
                >
                  {index + 1}
                </span>
                <Flex align="baseline" gap={8} wrap>
                  <Text strong>{phase.name}</Text>
                  <Text style={{ fontSize: 12, color: palette.fgMuted }}>{phase.hours}h</Text>
                </Flex>
                <Text style={{ color: palette.fgMuted }}>{phase.description}</Text>
              </div>
            ))}
          </Flex>
        </div>
      </Flex>
    </Card>
  );
}

function SidebarSection({ title, children }: { title: string; children: ReactNode }) {
  const palette = usePalette();
  return (
    <Flex vertical gap={12} className="box-row" style={{ padding: "16px 0", borderColor: palette.border }}>
      <Text strong style={{ fontSize: 16 }}>
        {title}
      </Text>
      {children}
    </Flex>
  );
}

function SidebarItem({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  const palette = usePalette();
  return (
    <Flex align="center" gap={8} style={{ color: palette.fgMuted }}>
      <span style={{ width: 16, textAlign: "center" }}>{icon}</span>
      <span>{children}</span>
    </Flex>
  );
}

function SkillLevel({ skill, level }: { skill: string; level: number }) {
  const palette = usePalette();
  return (
    <Flex align="center" justify="space-between" gap={12}>
      <Text style={{ fontSize: 12 }} ellipsis>
        {skill}
      </Text>
      <Tooltip title={`Focus ${level}/5`}>
        <Flex gap={3}>
          {[1, 2, 3, 4, 5].map((step) => (
            <span
              key={step}
              style={{
                width: 11,
                height: 11,
                borderRadius: 2,
                background: step <= level ? palette.contribution[Math.min(level, 4)] : palette.contribution[0],
                outline: `1px solid ${palette.borderMuted}`,
                outlineOffset: -1,
              }}
            />
          ))}
        </Flex>
      </Tooltip>
    </Flex>
  );
}

export function AboutSidebar({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <Flex vertical>
      <SidebarSection title="About">
        <Paragraph style={{ margin: 0, fontSize: 16 }}>{challenge.summary}</Paragraph>
        <Topics skills={challenge.skills} />
        <Flex vertical gap={8}>
          <SidebarItem icon={<TagOutlined />}>
            <CategoryDot category={challenge.category} />
          </SidebarItem>
          <SidebarItem icon={<FireOutlined />}>
            <DifficultyLabel difficulty={challenge.difficulty} />
          </SidebarItem>
          <SidebarItem icon={<ClockCircleOutlined />}>About {challenge.estimatedHours} hours</SidebarItem>
          <SidebarItem icon={<CalendarOutlined />}>Published {formatDate(challenge.publishedAt)}</SidebarItem>
        </Flex>
      </SidebarSection>

      {challenge.skillFocus.length > 0 && (
        <SidebarSection title="Skill focus">
          <Flex vertical gap={8}>
            {challenge.skillFocus.map((s) => (
              <SkillLevel key={s.skill} skill={s.skill} level={s.level} />
            ))}
          </Flex>
          <Flex align="center" justify="flex-end" gap={4} style={{ fontSize: 11, color: palette.fgMuted }}>
            <span>Light</span>
            {palette.contribution.map((color) => (
              <span key={color} style={{ width: 10, height: 10, borderRadius: 2, background: color, outline: `1px solid ${palette.borderMuted}`, outlineOffset: -1 }} />
            ))}
            <span>Core</span>
          </Flex>
        </SidebarSection>
      )}

      {challenge.repoNames.length > 0 && (
        <SidebarSection title="Suggested repo names">
          <Flex vertical gap={8}>
            {challenge.repoNames.map((name) => (
              <Flex key={name} align="center" justify="space-between" gap={8}>
                <Text copyable={{ text: name }} style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>
                  {name}
                </Text>
                <Tooltip title="Open GitHub's new repository form with this name">
                  <a
                    href={`https://github.com/new?${new URLSearchParams({ name, description: challenge.summary.slice(0, 300) }).toString()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gh-link"
                    style={{ fontSize: 12, whiteSpace: "nowrap" }}
                  >
                    <PlusOutlined /> Create
                  </a>
                </Tooltip>
              </Flex>
            ))}
          </Flex>
        </SidebarSection>
      )}

      <SidebarSection title="Resources">
        <Flex vertical gap={8}>
          {challenge.sources.map((source) => (
            <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="gh-link">
              <Flex align="flex-start" gap={8}>
                <LinkOutlined style={{ marginTop: 4, color: palette.fgMuted }} />
                <span>
                  {source.title}
                  <span style={{ display: "block", fontSize: 12, color: palette.fgMuted }}>{hostname(source.url)}</span>
                </span>
              </Flex>
            </a>
          ))}
        </Flex>
      </SidebarSection>
    </Flex>
  );
}
