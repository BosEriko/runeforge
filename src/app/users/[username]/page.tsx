import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Col, Flex, Row } from "antd";
import { ContributionGraph, ProfileSidebar, ProfileStats, ProfileSubmissions } from "@/components/profile";
import { AchievementsCard } from "@/components/social";
import { getChallenges } from "@/lib/catalog";
import { countFollows, getUserByUsername, listUserSubmissions } from "@/lib/data";
import { achievements } from "@/lib/social";
import { pageMetadata } from "@/lib/seo";
import { getGitHubContributions, getGitHubProfile } from "@/lib/github";

export async function generateMetadata({ params }: PageProps<"/users/[username]">): Promise<Metadata> {
  const { username } = await params;
  const decoded = decodeURIComponent(username);
  const user = await getUserByUsername(decoded);
  if (!user) return {};
  const name = user.displayName ?? user.githubUsername;
  return pageMetadata({
    title: `${name} (@${user.githubUsername})`,
    description: `See the projects ${name} has built for Runeforge challenges, plus their streaks, badges and GitHub activity.`,
    path: `/users/${user.githubUsername}`,
    type: "profile",
    extra: { username: user.githubUsername },
  });
}

export default async function ProfilePage({ params, searchParams }: PageProps<"/users/[username]">) {
  const { username } = await params;
  const { year: yearParam } = await searchParams;
  const decoded = decodeURIComponent(username);
  const github = await getGitHubProfile(decoded);
  const user = (await getUserByUsername(decoded)) ?? (github ? await getUserByUsername(github.login) : null);
  if (!user) notFound();
  if (decoded !== user.githubUsername) permanentRedirect(`/users/${user.githubUsername}`);

  const currentYear = new Date().getUTCFullYear();
  const firstYear = github ? new Date(github.createdAt).getUTCFullYear() : currentYear;
  const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index);
  const requested = Number(typeof yearParam === "string" ? yearParam : NaN);
  const year = years.includes(requested) && requested !== currentYear ? requested : null;

  const [submissions, challenges, contributions, follows] = await Promise.all([
    listUserSubmissions(user.uid),
    getChallenges(),
    getGitHubContributions(user.githubUsername, year),
    countFollows(user.uid),
  ]);
  const byId = new Map(challenges.map((challenge) => [challenge.id, challenge]));
  const entries = submissions.flatMap((submission) => {
    const challenge = byId.get(submission.challengeId);
    return challenge ? [{ submission, challenge }] : [];
  });
  const earned = achievements(entries, new Date());

  return (
    <Row gutter={[32, 28]} style={{ paddingTop: 8 }}>
      <Col xs={24} md={8} lg={6}>
        <ProfileSidebar user={user} github={github} follows={follows} />
      </Col>
      <Col xs={24} md={16} lg={18}>
        <Flex vertical gap={24}>
          <ProfileStats entries={entries} />
          <AchievementsCard achievements={earned} />
          {contributions && (
            <ContributionGraph calendar={contributions} username={user.githubUsername} years={years} year={year} />
          )}
          <ProfileSubmissions entries={entries} />
        </Flex>
      </Col>
    </Row>
  );
}
