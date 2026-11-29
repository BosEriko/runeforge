import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Col, Flex, Row, Skeleton } from "antd";
import {
  ChallengeHero,
  MarketSignals,
  PhasePlan,
  SkillFocusCard,
  SourcesCard,
  WhyNowCard,
} from "@/components/challenge-detail";
import { Markdown } from "@/components/markdown";
import { Submissions } from "@/components/submissions";
import { getChallengeBySlug, listSubmissions } from "@/lib/data";

async function SubmissionList({ challengeId }: { challengeId: string }) {
  const submissions = await listSubmissions(challengeId);
  return <Submissions challengeId={challengeId} submissions={submissions} />;
}

async function ChallengeDetail({ params }: Pick<PageProps<"/challenges/[slug]">, "params">) {
  const { slug } = await params;
  const challenge = await getChallengeBySlug(slug);
  if (!challenge) notFound();

  const hasPlan = challenge.phases.length > 0;
  const hasFocus = challenge.skillFocus.length >= 3;

  return (
    <Flex vertical gap={24}>
      <ChallengeHero challenge={challenge} />
      <MarketSignals challenge={challenge} />
      <WhyNowCard>
        <Markdown>{challenge.marketRelevance}</Markdown>
      </WhyNowCard>

      {(hasPlan || hasFocus) && (
        <Row gutter={[24, 24]}>
          {hasPlan && (
            <Col xs={24} lg={hasFocus ? 14 : 24}>
              <PhasePlan challenge={challenge} />
            </Col>
          )}
          {hasFocus && (
            <Col xs={24} lg={hasPlan ? 10 : 24}>
              <SkillFocusCard challenge={challenge} />
            </Col>
          )}
        </Row>
      )}

      <Card styles={{ body: { padding: "28px 28px 12px" } }}>
        <Markdown>{challenge.content}</Markdown>
      </Card>

      <SourcesCard challenge={challenge} />

      <Suspense fallback={<Skeleton active />}>
        <SubmissionList challengeId={challenge.weekId} />
      </Suspense>
    </Flex>
  );
}

export default function ChallengePage({ params }: PageProps<"/challenges/[slug]">) {
  return (
    <Flex vertical gap={16}>
      <Link href="/" style={{ fontSize: 14 }}>
        ← All challenges
      </Link>
      <Suspense fallback={<Skeleton active paragraph={{ rows: 10 }} />}>
        <ChallengeDetail params={params} />
      </Suspense>
    </Flex>
  );
}
