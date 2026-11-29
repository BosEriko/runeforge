import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "antd";
import { ForgedPage } from "@/components/community-pages";
import { getChallenges } from "@/lib/catalog";
import { listRecentSubmissions } from "@/lib/data";
import { participantsByChallenge, toFeed, weeklyStats } from "@/lib/social";

export const metadata: Metadata = { title: "Recently forged", description: "The latest projects shared on Runeforge." };

async function Feed() {
  const now = new Date();
  const [challenges, submissions] = await Promise.all([getChallenges(now), listRecentSubmissions()]);
  const byId = new Map(challenges.map((challenge) => [challenge.id, challenge]));
  return (
    <ForgedPage
      recent={toFeed(submissions, byId, 50)}
      now={now.toISOString()}
      stats={weeklyStats(submissions, now)}
      latest={challenges.slice(0, 3)}
      participants={participantsByChallenge(submissions)}
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton active paragraph={{ rows: 10 }} style={{ paddingTop: 8 }} />}>
      <Feed />
    </Suspense>
  );
}
