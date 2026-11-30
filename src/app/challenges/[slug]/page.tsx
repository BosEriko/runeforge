import { Suspense } from "react";
import type { Metadata } from "next";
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
import { ShareCard } from "@/components/social";
import { SubmissionsSection, SubmitCard } from "@/components/submissions";
import type { Challenge } from "@/lib/types";
import { getChallenge, getChallengeBySlugLegacy } from "@/lib/catalog";
import { listComments, listSubmissions } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { challengePath, parseChallengePath } from "@/lib/week";

async function SubmitPanel({ challenge }: { challenge: Challenge }) {
  const [submissions, comments] = await Promise.all([listSubmissions(challenge.id), listComments(challenge.id)]);
  return (
    <>
      <SubmitCard
        challengeId={challenge.id}
        challengeTitle={challenge.title}
        challengeUrl={challengePath(challenge)}
        opensAt={challenge.publishedAt}
        repoNames={challenge.repoNames}
        submissions={submissions}
      />
      <SubmissionsSection submissions={submissions} comments={comments} />
    </>
  );
}

export async function generateMetadata({ params }: PageProps<"/challenges/[slug]">): Promise<Metadata> {
  const { slug: segment } = await params;
  const parsed = parseChallengePath(segment);
  const challenge = parsed ? await getChallenge(parsed.id) : await getChallengeBySlugLegacy(segment);
  if (!challenge) return {};
  return pageMetadata({
    title: challenge.title,
    description: challenge.summary,
    path: challengePath(challenge),
    type: "article",
    extra: { publishedTime: challenge.publishedAt, section: challenge.category, tags: challenge.skills },
  });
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
          </Flex>
        </Col>
        <Col xs={{ span: 24, order: 1 }} lg={{ span: 8, order: 2 }}>
          <Flex vertical gap={20}>
            <Suspense fallback={<Skeleton active paragraph={{ rows: 2 }} />}>
              <SubmitPanel challenge={challenge} />
            </Suspense>
            <AboutSidebar challenge={challenge} />
            <ShareCard path={challengePath(challenge)} title={challenge.title} />
          </Flex>
        </Col>
      </Row>
    </Flex>
  );
}
