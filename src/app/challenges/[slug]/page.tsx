import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Col, Flex, Row, Skeleton } from "antd";
import { AboutSidebar, BriefCard, ChallengeHeader, PhasePlan, WhyNowCard } from "@/components/challenge-detail";
import { Markdown } from "@/components/markdown";
import { Submissions } from "@/components/submissions";
import { getChallengeBySlug, listSubmissions } from "@/lib/data";

async function SubmissionList({ challengeId, publishedAt }: { challengeId: string; publishedAt: string }) {
  const submissions = await listSubmissions(challengeId);
  return <Submissions challengeId={challengeId} publishedAt={publishedAt} submissions={submissions} />;
}

async function ChallengeDetail({ params }: Pick<PageProps<"/challenges/[slug]">, "params">) {
  const { slug } = await params;
  const challenge = await getChallengeBySlug(slug);
  if (!challenge) notFound();

  return (
    <Flex vertical gap={24}>
      <ChallengeHeader challenge={challenge} />
      <Row gutter={[24, 24]}>
        <Col xs={{ span: 24, order: 2 }} lg={{ span: 17, order: 1 }}>
          <Flex vertical gap={24}>
            <BriefCard>
              <Markdown>{challenge.content}</Markdown>
            </BriefCard>
            <WhyNowCard challenge={challenge}>
              <Markdown>{challenge.marketRelevance}</Markdown>
            </WhyNowCard>
            <PhasePlan challenge={challenge} />
            <Suspense fallback={<Skeleton active />}>
              <SubmissionList challengeId={challenge.weekId} publishedAt={challenge.publishedAt} />
            </Suspense>
          </Flex>
        </Col>
        <Col xs={{ span: 24, order: 1 }} lg={{ span: 7, order: 2 }}>
          <AboutSidebar challenge={challenge} />
        </Col>
      </Row>
    </Flex>
  );
}

export default function ChallengePage({ params }: PageProps<"/challenges/[slug]">) {
  return (
    <Suspense fallback={<Skeleton active paragraph={{ rows: 10 }} />}>
      <ChallengeDetail params={params} />
    </Suspense>
  );
}
