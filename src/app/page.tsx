import { Suspense } from "react";
import { Flex, Skeleton } from "antd";
import { ChallengeBrowser } from "@/components/challenge-calendar";
import { FeaturedChallenge } from "@/components/challenge-cards";
import { EmptyFeed, HomeHero } from "@/components/home-hero";
import { getChallenges } from "@/lib/catalog";

async function ChallengeFeed() {
  const now = new Date();
  const challenges = await getChallenges(now);

  if (challenges.length === 0) return <EmptyFeed />;

  return (
    <Flex vertical gap={56}>
      <FeaturedChallenge challenge={challenges[0]} />
      <ChallengeBrowser challenges={challenges} today={now.toISOString()} />
    </Flex>
  );
}

export default function Home() {
  return (
    <Flex vertical gap={40} style={{ maxWidth: 880, margin: "0 auto", paddingTop: 24 }}>
      <HomeHero />
      <Suspense fallback={<Skeleton active paragraph={{ rows: 6 }} />}>
        <ChallengeFeed />
      </Suspense>
    </Flex>
  );
}
