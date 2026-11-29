import { Suspense } from "react";
import { after } from "next/server";
import { Flex, Skeleton } from "antd";
import { ChallengeGrid, FeaturedChallenge, PendingChallenge } from "@/components/challenge-cards";
import { EmptyFeed, HomeHero, SectionLabel } from "@/components/home-hero";
import { listChallenges } from "@/lib/data";
import { generateWeeklyChallenge, getGenerationStatus, type GenerationStatus } from "@/lib/generate";
import { isoWeekId } from "@/lib/week";

export const maxDuration = 300;

async function ChallengeFeed() {
  const challenges = await listChallenges();
  const weekId = isoWeekId(new Date());
  const current = challenges[0]?.weekId === weekId ? challenges[0] : null;
  const previous = current ? challenges.slice(1) : challenges;
  const canGenerate = Boolean(process.env.ANTHROPIC_API_KEY);

  let status: GenerationStatus = null;
  if (!current && canGenerate) {
    status = await getGenerationStatus(weekId);
    if (status !== "exhausted") after(() => generateWeeklyChallenge(weekId));
  }

  if (!current && !canGenerate && previous.length === 0) {
    return <EmptyFeed />;
  }

  return (
    <Flex vertical gap={48}>
      {(current || canGenerate) && (
        <Flex vertical gap={12}>
          <SectionLabel accent>This week</SectionLabel>
          {current ? <FeaturedChallenge challenge={current} /> : <PendingChallenge status={status} />}
        </Flex>
      )}

      {previous.length > 0 && (
        <Flex vertical gap={12}>
          <SectionLabel>Previous challenges</SectionLabel>
          <ChallengeGrid challenges={previous} />
        </Flex>
      )}
    </Flex>
  );
}

export default function Home() {
  return (
    <Flex vertical gap={40}>
      <HomeHero />
      <Suspense fallback={<Skeleton active paragraph={{ rows: 6 }} />}>
        <ChallengeFeed />
      </Suspense>
    </Flex>
  );
}
