import { Suspense } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { Col, Flex, Row, Skeleton } from "antd";
import {
  AboutSidebar,
  ChallengeCard,
  ChallengeHeader,
  DeliverablesCard,
  PhasePlan,
  RequirementsCard,
  WhyNowCard,
} from "@/components/challenge-detail";
import { SubmissionsSection, SubmitCard } from "@/components/submissions";
import { getChallenge, getChallengeBySlugLegacy } from "@/lib/catalog";
import { listSubmissions } from "@/lib/data";
import { challengePath, parseChallengePath } from "@/lib/week";

async function SubmissionList({ challengeId }: { challengeId: string }) {
  return <SubmissionsSection submissions={await listSubmissions(challengeId)} />;
}

async function SubmitPanel({ challengeId, repoNames }: { challengeId: string; repoNames: string[] }) {
  return <SubmitCard challengeId={challengeId} repoNames={repoNames} submissions={await listSubmissions(challengeId)} />;
}

export default async function ChallengePage({ params }: PageProps<"/challenges/[slug]">) {
  const { slug: segment } = await params;
  const parsed = parseChallengePath(segment);
  const challenge = parsed ? await getChallenge(parsed.id) : await getChallengeBySlugLegacy(segment);
  if (!challenge) notFound();
  if (`/challenges/${segment}` !== challengePath(challenge)) permanentRedirect(challengePath(challenge));

  return (
    <Flex vertical gap={24} style={{ paddingTop: 8 }}>
      <ChallengeHeader challenge={challenge} />
      <Row gutter={[24, 24]}>
        <Col xs={{ span: 24, order: 2 }} lg={{ span: 16, order: 1 }}>
          <Flex vertical gap={24}>
            <ChallengeCard challenge={challenge} />
            <RequirementsCard challenge={challenge} />
            <DeliverablesCard challenge={challenge} />
            <PhasePlan challenge={challenge} />
            <WhyNowCard challenge={challenge} />
            <Suspense fallback={<Skeleton active />}>
              <SubmissionList challengeId={challenge.id} />
            </Suspense>
          </Flex>
        </Col>
        <Col xs={{ span: 24, order: 1 }} lg={{ span: 8, order: 2 }}>
          <Flex vertical gap={20}>
            <Suspense fallback={<Skeleton active paragraph={{ rows: 2 }} />}>
              <SubmitPanel challengeId={challenge.id} repoNames={challenge.repoNames} />
            </Suspense>
            <AboutSidebar challenge={challenge} />
          </Flex>
        </Col>
      </Row>
    </Flex>
  );
}
