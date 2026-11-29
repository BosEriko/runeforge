"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRightOutlined, CommentOutlined, GithubOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { App, Avatar, Button, Col, Flex, Row, Segmented } from "antd";
import { listFollowingFeed } from "@/app/social-actions";
import type { Challenge, FeedItem, Participants } from "@/lib/types";
import { challengePath, DAY_LABEL } from "@/lib/week";
import { useAuth } from "./auth-provider";
import { DifficultyLabel } from "./challenge-cards";
import { difficultyColor, formatDate, timeAgo } from "./challenge-style";
import { ColorCard } from "./color-card";
import { MagicIcon } from "./magic-icons";
import { PageHero } from "./page-hero";
import { AvatarStack, SparkGlyph } from "./social";
import { usePalette } from "./theme-provider";
import { useTerms } from "./vocabulary-provider";

function avatarSrc(person: { githubUsername: string; photoURL: string | null }, size = 96) {
  return person.photoURL ?? `https://github.com/${person.githubUsername}.png?size=${size}`;
}

function EmptyState({ icon, title, body, cta }: { icon: string; title: string; body: string; cta?: { href: string; label: string } }) {
  const palette = usePalette();
  return (
    <ColorCard color={palette.accent} padding="48px 24px">
      <Flex vertical align="center" gap={12} style={{ textAlign: "center" }}>
        <span style={{ color: palette.accent, opacity: 0.85 }}>
          <MagicIcon name={icon} size={72} />
        </span>
        <span style={{ fontSize: 20, fontWeight: 700 }}>{title}</span>
        <span style={{ maxWidth: 440, fontSize: 15, lineHeight: 1.6, color: palette.fgMuted }}>{body}</span>
        {cta && (
          <Link href={cta.href}>
            <Button type="primary" size="large" icon={<ArrowRightOutlined />} iconPlacement="end" style={{ marginTop: 8 }}>
              {cta.label}
            </Button>
          </Link>
        )}
      </Flex>
    </ColorCard>
  );
}

function dayKey(iso: string) {
  return iso.slice(0, 10);
}

function dayHeading(iso: string, nowIso: string) {
  const day = dayKey(iso);
  if (day === dayKey(nowIso)) return "Today";
  if (day === dayKey(new Date(new Date(nowIso).getTime() - 86_400_000).toISOString())) return "Yesterday";
  return formatDate(iso);
}

function FeedCard({ item, now }: { item: FeedItem; now: string }) {
  const palette = usePalette();
  const terms = useTerms();
  const { submission, challenge } = item;
  const color = difficultyColor(challenge.difficulty, palette);
  return (
    <ColorCard color={color} padding={20} style={{ borderLeft: `4px solid ${color}` }}>
      <Flex vertical gap={12}>
        <Flex align="center" gap={12}>
          <Link href={`/users/${submission.githubUsername}`} style={{ flex: "none" }} aria-label={`${submission.githubUsername}'s profile`}>
            <Avatar src={avatarSrc(submission)} size={40} icon={<GithubOutlined />} />
          </Link>
          <Flex vertical style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: 14 }}>
              <Link href={`/users/${submission.githubUsername}`} className="gh-link" style={{ fontWeight: 700, color: palette.fg }}>
                @{submission.githubUsername}
              </Link>{" "}
              <span style={{ color: palette.fgMuted }}>{terms.forgedFor}</span>
            </span>
            <span style={{ fontSize: 12, color: palette.fgMuted }}>{timeAgo(submission.createdAt, now)}</span>
          </Flex>
          <DifficultyLabel difficulty={challenge.difficulty} />
        </Flex>
        <Link href={challengePath(challenge)} className="gh-link" style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.35, color: palette.fg }}>
          {challenge.title}
        </Link>
        <a
          href={submission.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="gh-link"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            alignSelf: "flex-start",
            maxWidth: "100%",
            padding: "6px 12px",
            fontFamily: "var(--font-mono)",
            fontSize: 13,
            borderRadius: 10,
            background: palette.canvasSubtle,
          }}
        >
          <GithubOutlined />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{submission.repoFullName}</span>
        </a>
        {submission.description && (
          <span className="clamp-2" style={{ fontSize: 14, lineHeight: 1.6, color: palette.fgMuted }}>
            {submission.description}
          </span>
        )}
        <Flex align="center" justify="space-between" gap={12} wrap style={{ fontSize: 13, color: palette.fgMuted }}>
          <Flex align="center" gap={16}>
            <Flex align="center" gap={6} component="span">
              <SparkGlyph filled={submission.sparkCount > 0} size={14} /> {submission.sparkCount}
            </Flex>
            <span>
              <CommentOutlined /> {submission.commentCount}
            </span>
          </Flex>
          <Link href={challengePath(challenge)} className="gh-link" style={{ fontWeight: 600 }}>
            Open challenge <ArrowRightOutlined />
          </Link>
        </Flex>
      </Flex>
    </ColorCard>
  );
}

function GroupedFeed({ items, now }: { items: FeedItem[]; now: string }) {
  const palette = usePalette();
  const groups: { heading: string; items: FeedItem[] }[] = [];
  for (const item of items) {
    const heading = dayHeading(item.submission.createdAt, now);
    const last = groups.at(-1);
    if (last?.heading === heading) last.items.push(item);
    else groups.push({ heading, items: [item] });
  }
  return (
    <Flex vertical gap={24}>
      {groups.map((group) => (
        <Flex key={group.heading} vertical gap={12}>
          <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.6, textTransform: "uppercase", color: palette.fgMuted }}>
            {group.heading}
          </span>
          {group.items.map((item) => (
            <FeedCard key={item.submission.id} item={item} now={now} />
          ))}
        </Flex>
      ))}
    </Flex>
  );
}

function OpenChallenges({ challenges, participants }: { challenges: Challenge[]; participants: Record<string, Participants> }) {
  const palette = usePalette();
  const terms = useTerms();
  return (
    <ColorCard color={palette.accent} icon={<ThunderboltOutlined />} title={terms.latestChallenges} padding="6px 20px">
      {challenges.map((challenge) => (
        <Link
          key={challenge.id}
          href={challengePath(challenge)}
          className="box-row list-row"
          style={{ display: "flex", flexDirection: "column", gap: 6, padding: "14px 0", color: palette.fg, textDecoration: "none" }}
        >
          <Flex align="center" justify="space-between" gap={8}>
            <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, color: difficultyColor(challenge.difficulty, palette) }}>
              {DAY_LABEL[challenge.day]}
            </span>
            <DifficultyLabel difficulty={challenge.difficulty} />
          </Flex>
          <span className="list-title" style={{ fontWeight: 600, lineHeight: 1.4 }}>
            {challenge.title}
          </span>
          {participants[challenge.id] && <AvatarStack participants={participants[challenge.id]} size={20} />}
        </Link>
      ))}
    </ColorCard>
  );
}

export function ForgedPage({
  recent,
  now,
  stats,
  latest,
  participants,
}: {
  recent: FeedItem[];
  now: string;
  stats: { runes: number; runesmiths: number; sparks: number };
  latest: Challenge[];
  participants: Record<string, Participants>;
}) {
  const terms = useTerms();
  const palette = usePalette();
  const { user, signIn } = useAuth();
  const { message } = App.useApp();
  const [tab, setTab] = useState<"everyone" | "following">("everyone");
  const [following, setFollowing] = useState<{ uid: string; count: number; items: FeedItem[] } | null>(null);
  const [loading, startLoading] = useTransition();
  const followingFor = following && user && following.uid === user.uid ? following : null;
  const latestPath = latest[0] ? challengePath(latest[0]) : "/";

  function selectTab(next: "everyone" | "following") {
    setTab(next);
    if (next === "following" && user && !followingFor) {
      startLoading(async () => {
        const result = await listFollowingFeed(await user.getIdToken());
        setFollowing({ uid: user.uid, count: result.following, items: result.items });
      });
    }
  }

  let content;
  if (tab === "everyone") {
    content =
      recent.length > 0 ? (
        <GroupedFeed items={recent} now={now} />
      ) : (
        <EmptyState icon="forge" title={terms.forgedEmptyTitle} body={terms.forgedEmptyBody} cta={{ href: latestPath, label: terms.ctaLatest }} />
      );
  } else if (!user) {
    content = (
      <ColorCard color={palette.accent} padding="40px 24px">
        <Flex vertical align="center" gap={12} style={{ textAlign: "center", color: palette.fgMuted }}>
          <span style={{ color: palette.accent }}>
            <MagicIcon name="runesmith" size={64} />
          </span>
          <span>{terms.followingEmpty}</span>
          <Button type="primary" icon={<GithubOutlined />} onClick={() => signIn().catch((err) => message.error(err.message))}>
            Sign in with GitHub
          </Button>
        </Flex>
      </ColorCard>
    );
  } else if (loading || !followingFor) {
    content = <div style={{ padding: 32, textAlign: "center", color: palette.fgMuted }}>Loading…</div>;
  } else if (followingFor.items.length === 0) {
    content = <EmptyState icon="runesmith" title={terms.followingTab} body={terms.followingEmpty} />;
  } else {
    content = <GroupedFeed items={followingFor.items} now={new Date().toISOString()} />;
  }

  return (
    <Flex vertical gap={28} style={{ paddingTop: 8 }}>
      <PageHero
        title={terms.recentTitle}
        description={terms.forgedDescription}
        icon="forge"
        gradient="linear-gradient(135deg, #7c2d12 0%, #c2410c 45%, #db2777 100%)"
        stats={[
          { value: stats.runes, label: terms.statRunes },
          { value: stats.runesmiths, label: terms.statRunesmiths },
          { value: stats.sparks, label: `${terms.sparks.toLowerCase()} this week` },
        ]}
      />
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Flex vertical gap={16}>
            <Segmented
              value={tab}
              onChange={(value) => selectTab(value as "everyone" | "following")}
              options={[
                { value: "everyone", label: terms.recentTab },
                { value: "following", label: terms.followingTab },
              ]}
              style={{ alignSelf: "flex-start" }}
            />
            {content}
          </Flex>
        </Col>
        <Col xs={24} lg={8}>
          <Flex vertical gap={20}>
            {latest.length > 0 && <OpenChallenges challenges={latest} participants={participants} />}
          </Flex>
        </Col>
      </Row>
    </Flex>
  );
}
