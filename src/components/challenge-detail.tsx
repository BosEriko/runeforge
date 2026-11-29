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
import { Col, Flex, Row, Tooltip, Typography } from "antd";
import type { Challenge, Requirement } from "@/lib/types";
import { CategoryDot, DifficultyLabel, PhaseBar, Topics } from "./challenge-cards";
import { DAY_LABEL } from "@/lib/week";
import { formatDate, hostname, PHASE_COLORS } from "./challenge-style";
import { usePalette } from "./theme-provider";

const { Title, Text, Paragraph } = Typography;

const PINK = "#db61a2";

function tint(color: string, amount = 14) {
  return `color-mix(in srgb, ${color} ${amount}%, transparent)`;
}

function IconBadge({ color, size = 28, children }: { color: string; size?: number; children: ReactNode }) {
  return (
    <span
      style={{
        flex: "none",
        width: size,
        height: size,
        display: "inline-grid",
        placeItems: "center",
        fontSize: Math.round(size * 0.5),
        fontWeight: 600,
        color,
        borderRadius: 8,
        background: tint(color),
      }}
    >
      {children}
    </span>
  );
}

export function DetailSection({
  icon,
  color,
  title,
  extra,
  children,
}: {
  icon: ReactNode;
  color: string;
  title: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
}) {
  const palette = usePalette();
  return (
    <section>
      <Flex align="center" justify="space-between" gap={12} wrap style={{ marginBottom: 20 }}>
        <Flex align="center" gap={12}>
          <IconBadge color={color} size={32}>
            {icon}
          </IconBadge>
          <Title level={3} style={{ margin: 0, fontSize: 20, fontWeight: 600, letterSpacing: -0.2 }}>
            {title}
          </Title>
        </Flex>
        {extra && <span style={{ fontSize: 13, color: palette.fgMuted }}>{extra}</span>}
      </Flex>
      {children}
    </section>
  );
}

export function ChallengeHeader({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <Flex vertical gap={14} style={{ paddingBottom: 32, borderBottom: `1px solid ${palette.borderMuted}` }}>
      <Flex align="center" gap={6} style={{ fontSize: 13, color: palette.fgMuted }}>
        <BookOutlined />
        <Link href="/" className="gh-link">
          challenges
        </Link>
        <span>/</span>
        <span style={{ fontFamily: "var(--font-mono)" }}>{challenge.weekId}</span>
        <span>/</span>
        <span>{DAY_LABEL[challenge.day]}</span>
      </Flex>
      <Flex align="center" gap={12} wrap>
        <Title level={1} style={{ margin: 0, fontSize: 34, fontWeight: 600, lineHeight: 1.2, letterSpacing: -0.6 }}>
          {challenge.title}
        </Title>
        <DifficultyLabel difficulty={challenge.difficulty} />
      </Flex>
      <Paragraph style={{ margin: 0, maxWidth: 720, fontSize: 18, lineHeight: 1.6, color: palette.fgMuted }}>
        {challenge.summary}
      </Paragraph>
    </Flex>
  );
}

function GroupLabel({ children }: { children: ReactNode }) {
  const palette = usePalette();
  return (
    <Text strong style={{ fontSize: 12, letterSpacing: 0.6, textTransform: "uppercase", color: palette.fgMuted }}>
      {children}
    </Text>
  );
}

function Item({ icon, title, detail }: { icon: ReactNode; title: ReactNode; detail?: ReactNode }) {
  const palette = usePalette();
  return (
    <Flex gap={14} align="flex-start">
      {icon}
      <Flex vertical gap={2} style={{ minWidth: 0, paddingTop: 2 }}>
        <Text strong style={{ fontSize: 15, lineHeight: 1.5 }}>
          {title}
        </Text>
        {detail && <Text style={{ fontSize: 15, lineHeight: 1.6, color: palette.fgMuted }}>{detail}</Text>}
      </Flex>
    </Flex>
  );
}

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <DetailSection icon={<AimOutlined />} color={palette.accent} title="The challenge">
      <Flex vertical gap={28}>
        <Paragraph style={{ margin: 0, fontSize: 17, lineHeight: 1.7 }}>{challenge.challenge}</Paragraph>
        {challenge.objectives.length > 0 && (
          <Flex vertical gap={14}>
            <GroupLabel>What you&apos;ll learn</GroupLabel>
            <Row gutter={[24, 14]}>
              {challenge.objectives.map((objective) => (
                <Col key={objective} xs={24} sm={12}>
                  <Flex gap={12} align="flex-start">
                    <IconBadge color={palette.accent} size={24}>
                      <BulbOutlined />
                    </IconBadge>
                    <Text style={{ fontSize: 15, lineHeight: 1.6, paddingTop: 1 }}>{objective}</Text>
                  </Flex>
                </Col>
              ))}
            </Row>
          </Flex>
        )}
      </Flex>
    </DetailSection>
  );
}

function RequirementGroup({ label, color, icon, items }: { label: string; color: string; icon: ReactNode; items: Requirement[] }) {
  const palette = usePalette();
  if (items.length === 0) return null;
  return (
    <Flex vertical gap={18}>
      <Flex align="center" gap={8}>
        <GroupLabel>{label}</GroupLabel>
        <Text style={{ fontSize: 12, color: palette.fgMuted }}>{items.length}</Text>
      </Flex>
      {items.map((item) => (
        <Item
          key={item.title}
          icon={
            <IconBadge color={color} size={26}>
              {icon}
            </IconBadge>
          }
          title={item.title}
          detail={item.detail}
        />
      ))}
    </Flex>
  );
}

export function RequirementsCard({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  if (challenge.requirements.length === 0) return null;
  const core = challenge.requirements.filter((r) => r.priority === "core");
  const stretch = challenge.requirements.filter((r) => r.priority === "stretch");
  return (
    <DetailSection
      icon={<UnorderedListOutlined />}
      color={palette.success}
      title="Requirements"
      extra={`${core.length} core${stretch.length > 0 ? ` · ${stretch.length} stretch` : ""}`}
    >
      <Flex vertical gap={32}>
        <RequirementGroup label="Core" color={palette.success} icon={<CheckCircleOutlined />} items={core} />
        <RequirementGroup label="Stretch goals" color={palette.done} icon={<StarOutlined />} items={stretch} />
      </Flex>
    </DetailSection>
  );
}

export function DeliverablesCard({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  if (challenge.deliverables.length === 0) return null;
  return (
    <DetailSection icon={<InboxOutlined />} color={palette.done} title="Deliverables">
      <Row gutter={[32, 22]}>
        {challenge.deliverables.map((deliverable, index) => (
          <Col key={deliverable.title} xs={24} sm={12}>
            <Item
              icon={
                <IconBadge color={palette.done} size={26}>
                  {index + 1}
                </IconBadge>
              }
              title={deliverable.title}
              detail={deliverable.detail}
            />
          </Col>
        ))}
      </Row>
    </DetailSection>
  );
}

export function WhyNowCard({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  return (
    <DetailSection icon={<RiseOutlined />} color={PINK} title="Why this matters now">
      <Flex vertical gap={24}>
        {challenge.marketSignals.length > 0 && (
          <Row gutter={[32, 24]}>
            {challenge.marketSignals.map((signal) => (
              <Col key={signal.label} xs={24} sm={12}>
                <Flex vertical gap={4} style={{ height: "100%", paddingLeft: 16, borderLeft: `3px solid ${PINK}` }}>
                  <Text style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.15, letterSpacing: -0.5, color: PINK }}>
                    {signal.value}
                  </Text>
                  <Text style={{ fontSize: 15, lineHeight: 1.5 }}>{signal.label}</Text>
                  <a href={signal.sourceUrl} target="_blank" rel="noopener noreferrer" className="gh-link" style={{ fontSize: 12 }}>
                    <LinkOutlined /> {hostname(signal.sourceUrl)}
                  </a>
                </Flex>
              </Col>
            ))}
          </Row>
        )}
        <Paragraph style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: palette.fgMuted }}>{challenge.marketRelevance}</Paragraph>
      </Flex>
    </DetailSection>
  );
}

export function PhasePlan({ challenge }: { challenge: Challenge }) {
  const palette = usePalette();
  if (challenge.phases.length === 0) return null;
  const total = challenge.phases.reduce((sum, phase) => sum + phase.hours, 0);

  return (
    <DetailSection icon={<FieldTimeOutlined />} color={palette.attention} title="Weekend plan" extra={`~${Math.round(total)} hours`}>
      <Flex vertical gap={24}>
        <Flex vertical gap={12}>
          <PhaseBar phases={challenge.phases} height={8} />
          <Flex gap={18} wrap style={{ fontSize: 12 }}>
            {challenge.phases.map((phase, index) => (
              <Flex key={phase.name} align="center" gap={6}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: PHASE_COLORS[index % PHASE_COLORS.length] }} />
                <Text style={{ fontSize: 12 }}>{phase.name}</Text>
                <Text style={{ fontSize: 12, color: palette.fgMuted }}>{Math.round((phase.hours / total) * 100)}%</Text>
              </Flex>
            ))}
          </Flex>
        </Flex>
        <div style={{ position: "relative", paddingLeft: 40 }}>
          <span style={{ position: "absolute", left: 12, top: 8, bottom: 8, width: 2, background: palette.borderMuted }} />
          <Flex vertical gap={22}>
            {challenge.phases.map((phase, index) => {
              const color = PHASE_COLORS[index % PHASE_COLORS.length];
              return (
                <div key={phase.name} style={{ position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      left: -40,
                      top: 0,
                      width: 26,
                      height: 26,
                      display: "grid",
                      placeItems: "center",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#fff",
                      borderRadius: "50%",
                      background: color,
                      boxShadow: `0 0 0 4px ${palette.canvas}`,
                    }}
                  >
                    {index + 1}
                  </span>
                  <Flex align="baseline" gap={8} wrap>
                    <Text strong style={{ fontSize: 15 }}>
                      {phase.name}
                    </Text>
                    <Text style={{ fontSize: 13, fontWeight: 500, color }}>{phase.hours}h</Text>
                  </Flex>
                  <Text style={{ display: "block", marginTop: 2, fontSize: 15, lineHeight: 1.6, color: palette.fgMuted }}>
                    {phase.description}
                  </Text>
                </div>
              );
            })}
          </Flex>
        </div>
      </Flex>
    </DetailSection>
  );
}

function SidebarSection({ title, children }: { title: string; children: ReactNode }) {
  const palette = usePalette();
  return (
    <Flex vertical gap={14} style={{ padding: "22px 0", borderTop: `1px solid ${palette.borderMuted}` }}>
      <GroupLabel>{title}</GroupLabel>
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
    <Flex vertical className="detail-sidebar">
      <SidebarSection title="About">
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
