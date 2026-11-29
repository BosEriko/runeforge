"use client";

import dynamic from "next/dynamic";
import { AimOutlined, FieldTimeOutlined, LinkOutlined, RiseOutlined } from "@ant-design/icons";
import { Card, Col, Flex, Row, Skeleton, Steps, Tag, theme, Typography } from "antd";
import type { Challenge } from "@/lib/types";
import { ChallengeCover, DifficultyMeter, SkillTags } from "./challenge-cards";
import { categoryStyle, PHASE_COLORS } from "./challenge-style";
import { useThemeMode } from "./theme-provider";

const { Title, Paragraph, Text, Link } = Typography;

const chartLoading = () => <Skeleton.Node active style={{ width: "100%", height: 220 }} />;
const PhaseChart = dynamic(() => import("./challenge-charts").then((mod) => mod.PhaseChart), { ssr: false, loading: chartLoading });
const SkillRadarChart = dynamic(() => import("./challenge-charts").then((mod) => mod.SkillRadarChart), {
  ssr: false,
  loading: chartLoading,
});

export function ChallengeHero({ challenge }: { challenge: Challenge }) {
  const style = categoryStyle(challenge.category);
  return (
    <Card styles={{ body: { padding: 0 } }} style={{ overflow: "hidden" }}>
      <ChallengeCover challenge={challenge} height={200} large />
      <Flex vertical gap={14} style={{ padding: "24px 24px 28px" }}>
        <DifficultyMeter difficulty={challenge.difficulty} />
        <Title level={1} style={{ margin: 0, fontSize: "clamp(26px, 4vw, 38px)", letterSpacing: -0.8 }}>
          {challenge.title}
        </Title>
        <Paragraph type="secondary" style={{ margin: 0, fontSize: 17 }}>
          {challenge.summary}
        </Paragraph>
        <SkillTags skills={challenge.skills} color={style.color} />
        <Link href="#submissions" strong style={{ color: style.color }}>
          View community submissions ↓
        </Link>
      </Flex>
    </Card>
  );
}

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  const { token } = theme.useToken();
  return (
    <Flex align="center" gap={8}>
      <span style={{ color: token.colorPrimary }}>{icon}</span>
      <span>{children}</span>
    </Flex>
  );
}

export function MarketSignals({ challenge }: { challenge: Challenge }) {
  const style = categoryStyle(challenge.category);
  if (challenge.marketSignals.length === 0) return null;
  return (
    <Row gutter={[12, 12]}>
      {challenge.marketSignals.map((signal) => (
        <Col key={signal.label} xs={24} sm={12} md={24 / Math.min(challenge.marketSignals.length, 4)}>
          <Card style={{ height: "100%", borderTop: `3px solid ${style.color}` }}>
            <Flex vertical gap={4}>
              <Text style={{ fontSize: 30, fontWeight: 800, color: style.color, lineHeight: 1.1, letterSpacing: -0.5 }}>
                {signal.value}
              </Text>
              <Text>{signal.label}</Text>
              <Link href={signal.sourceUrl} target="_blank" rel="noopener noreferrer" type="secondary" style={{ fontSize: 12 }}>
                <LinkOutlined /> {new URL(signal.sourceUrl).hostname.replace(/^www\./, "")}
              </Link>
            </Flex>
          </Card>
        </Col>
      ))}
    </Row>
  );
}

export function WhyNowCard({ children }: { children: React.ReactNode }) {
  return (
    <Card title={<SectionTitle icon={<RiseOutlined />}>Why this matters now</SectionTitle>}>
      {children}
    </Card>
  );
}

export function PhasePlan({ challenge }: { challenge: Challenge }) {
  const { isDark } = useThemeMode();
  if (challenge.phases.length === 0) return null;
  const total = challenge.phases.reduce((sum, phase) => sum + phase.hours, 0);

  return (
    <Card
      title={<SectionTitle icon={<FieldTimeOutlined />}>Weekend plan</SectionTitle>}
      extra={<Tag color="purple">~{Math.round(total)}h total</Tag>}
      style={{ height: "100%" }}
    >
      <PhaseChart phases={challenge.phases} colors={PHASE_COLORS} isDark={isDark} />
      <Steps
        orientation="vertical"
        size="small"
        current={-1}
        style={{ marginTop: 16 }}
        items={challenge.phases.map((phase, index) => ({
          title: (
            <Flex gap={8} align="center" wrap>
              <Text strong>{phase.name}</Text>
              <Tag color={PHASE_COLORS[index % PHASE_COLORS.length]} style={{ margin: 0 }}>
                {phase.hours}h
              </Tag>
            </Flex>
          ),
          content: phase.description,
        }))}
      />
    </Card>
  );
}

export function SkillFocusCard({ challenge }: { challenge: Challenge }) {
  const { isDark } = useThemeMode();
  if (challenge.skillFocus.length < 3) return null;
  const style = categoryStyle(challenge.category);
  return (
    <Card title={<SectionTitle icon={<AimOutlined />}>Skill focus</SectionTitle>} style={{ height: "100%" }}>
      <SkillRadarChart skills={challenge.skillFocus} color={style.color} isDark={isDark} />
    </Card>
  );
}

export function SourcesCard({ challenge }: { challenge: Challenge }) {
  return (
    <Card title={<SectionTitle icon={<LinkOutlined />}>Research sources</SectionTitle>}>
      <Flex vertical gap={8}>
        {challenge.sources.map((source) => (
          <Link key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
            {source.title}
            <Text type="secondary" style={{ marginLeft: 8, fontSize: 12 }}>
              {new URL(source.url).hostname.replace(/^www\./, "")}
            </Text>
          </Link>
        ))}
      </Flex>
    </Card>
  );
}
