import { Suspense } from "react";
import { Flex, Skeleton } from "antd";
import { ChallengeBrowser } from "@/components/challenge-calendar";
import { FeaturedChallenge } from "@/components/challenge-cards";
import { EmptyFeed, HomeHero } from "@/components/home-hero";
import { getChallenges } from "@/lib/catalog";
import { listRecentSubmissions } from "@/lib/data";
import { participantsByChallenge } from "@/lib/social";

async function ChallengeFeed() {
  const now = new Date();
  const [challenges, submissions] = await Promise.all([getChallenges(now), listRecentSubmissions()]);

  if (challenges.length === 0) return <EmptyFeed />;

  const participants = participantsByChallenge(submissions);

  return (
    <Flex vertical gap={36}>
      <FeaturedChallenge challenge={challenges[0]} participants={participants[challenges[0].id]} />
      <ChallengeBrowser challenges={challenges} today={now.toISOString()} participants={participants} />
    </Flex>
  );
}

export default function Home() {
  return (
    <Flex vertical gap={28} style={{ paddingTop: 8 }}>
      <HomeHero />
      <Suspense fallback={<Skeleton active paragraph={{ rows: 6 }} />}>
        <ChallengeFeed />
      </Suspense>
    </Flex>
  );
}
