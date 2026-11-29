import { Suspense } from "react";
import { after } from "next/server";
import { Flex, Skeleton } from "antd";
import { ChallengeBrowser } from "@/components/challenge-calendar";
import { FeaturedChallenge, PendingChallenge } from "@/components/challenge-cards";
import { EmptyFeed, HomeHero } from "@/components/home-hero";
import { listChallenges } from "@/lib/data";
import { generateChallenge, getGenerationStatuses, missingSlots } from "@/lib/generate";

export const maxDuration = 300;

async function ChallengeFeed() {
  const challenges = await listChallenges(500);
  const now = new Date();
  const canGenerate = Boolean(process.env.ANTHROPIC_API_KEY);
  const missing = canGenerate ? missingSlots(challenges, now) : [];
  const statuses = await getGenerationStatuses(missing.map((slot) => slot.id));
  const queue = missing.filter((slot) => statuses[slot.id] !== "exhausted");
  const next = queue[0];
  if (next) after(() => generateChallenge(next));

  if (challenges.length === 0 && !next) return <EmptyFeed />;

  const [latest] = challenges;

  return (
    <Flex vertical gap={32}>
      {next && <PendingChallenge slot={next} status={statuses[next.id] ?? null} queued={queue.length} />}
      {latest && <FeaturedChallenge challenge={latest} />}
      {challenges.length > 0 && (
        <ChallengeBrowser challenges={challenges} pending={queue.map((slot) => slot.id)} today={now.toISOString()} />
      )}
    </Flex>
  );
}

export default function Home() {
  return (
    <Flex vertical gap={24}>
      <HomeHero />
      <Suspense fallback={<Skeleton active paragraph={{ rows: 6 }} />}>
        <ChallengeFeed />
      </Suspense>
    </Flex>
  );
}
