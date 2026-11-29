"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOutlined,
  EnvironmentOutlined,
  GithubOutlined,
  LeftOutlined,
  LinkOutlined,
  RightOutlined,
  ScheduleOutlined,
  ShopOutlined,
  TeamOutlined,
  TrophyOutlined,
  XOutlined,
} from "@ant-design/icons";
import { Avatar, Button, Col, Flex, Row, Tooltip } from "antd";
import type {
  Challenge,
  ContributionCalendar,
  ContributionDay,
  Difficulty,
  GitHubProfile,
  Submission,
  UserProfile,
} from "@/lib/types";
import { challengePath, DAY_LABEL } from "@/lib/week";
import { DifficultyLabel } from "./challenge-cards";
import {
  difficultyColor,
  formatDate,
} from "./challenge-style";
import { ColorCard, IconBadge } from "./color-card";
import { usePalette } from "./theme-provider";
import { FollowPanel, ShareButtons } from "./social";
import { useTerms } from "./vocabulary-provider";

export interface ProfileEntry {
  submission: Submission;
  challenge: Challenge;
}

const DIFFICULTIES: Difficulty[] = ["beginner", "intermediate", "advanced"];

function websiteUrl(blog: string) {
  return /^https?:\/\//i.test(blog) ? blog : `https://${blog}`;
}

function Stat({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color: string;
}) {
  return (
    <Flex
      vertical
      gap={2}
      style={{
        flex: "1 1 120px",
        padding: "12px 16px",
        borderRadius: 12,
        background: `color-mix(in srgb, ${color} 10%, var(--gh-surface))`,
        borderLeft: `3px solid ${color}`,
        boxShadow: "var(--gh-shadow)",
      }}
    >
      <span style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.1, color }}>
        {value}
      </span>
      <span style={{ fontSize: 13, color: "var(--gh-fg-muted)" }}>{label}</span>
    </Flex>
  );
}

export function ProfileSidebar({
  user,
  github,
  follows,
}: {
  user: UserProfile;
  github: GitHubProfile | null;
  follows: { followers: number; following: number };
}) {
  const palette = usePalette();
  const terms = useTerms();
  const name = github?.name ?? user.displayName ?? user.githubUsername;
  const githubUrl =
    github?.htmlUrl ?? `https://github.com/${user.githubUsername}`;
  const meta = [
    github?.company && { icon: <ShopOutlined />, label: github.company },
    github?.location && {
      icon: <EnvironmentOutlined />,
      label: github.location,
    },
    github?.blog && {
      icon: <LinkOutlined />,
      label: github.blog.replace(/^https?:\/\//i, ""),
      href: websiteUrl(github.blog),
    },
    github?.twitter && {
      icon: <XOutlined />,
      label: `@${github.twitter}`,
      href: `https://x.com/${github.twitter}`,
    },
  ].filter(Boolean) as { icon: ReactNode; label: string; href?: string }[];

  return (
    <Flex vertical gap={16} className="profile-sidebar">
      <Avatar
        src={github?.avatarUrl ?? user.photoURL ?? undefined}
        icon={<GithubOutlined />}
        className="profile-avatar"
        style={{
          border: `1px solid ${palette.border}`,
          boxShadow: "var(--gh-shadow)",
        }}
      />
      <Flex vertical gap={2} style={{ minWidth: 0 }}>
        <span
          style={{
            fontSize: 26,
            fontWeight: 700,
            lineHeight: 1.25,
            letterSpacing: -0.4,
            overflowWrap: "anywhere",
          }}
        >
          {name}
        </span>
        <span
          style={{
            fontSize: 18,
            fontWeight: 300,
            color: palette.fgMuted,
            overflowWrap: "anywhere",
          }}
        >
          {user.githubUsername}
        </span>
        {terms.memberBadge && (
          <Link
            href="/dictionary#runesmith"
            style={{
              alignSelf: "flex-start",
              marginTop: 6,
              padding: "2px 10px",
              fontSize: 12,
              fontWeight: 600,
              color: palette.accent,
              background: palette.accentSubtle,
              borderRadius: 999,
              textDecoration: "none",
            }}
          >
            {terms.memberBadge}
          </Link>
        )}
      </Flex>
      {github?.bio && (
        <span style={{ fontSize: 15, lineHeight: 1.6 }}>{github.bio}</span>
      )}
      <Button
        block
        icon={<GithubOutlined />}
        href={githubUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        View on GitHub
      </Button>
      <FollowPanel
        targetUid={user.uid}
        username={user.githubUsername}
        followers={follows.followers}
        following={follows.following}
      />
      {github && (
        <Flex vertical gap={6} style={{ fontSize: 14, color: palette.fgMuted }}>
          <span>
            <TeamOutlined />{" "}
            <strong style={{ color: palette.fg }}>
              {github.followers.toLocaleString("en-US")}
            </strong>{" "}
            followers ·{" "}
            <strong style={{ color: palette.fg }}>
              {github.following.toLocaleString("en-US")}
            </strong>{" "}
            following
          </span>
          <span>
            <BookOutlined />{" "}
            <strong style={{ color: palette.fg }}>
              {github.publicRepos.toLocaleString("en-US")}
            </strong>{" "}
            public repos
          </span>
        </Flex>
      )}
      {meta.length > 0 && (
        <Flex
          vertical
          gap={6}
          style={{
            paddingTop: 12,
            fontSize: 14,
            borderTop: `1px solid ${palette.borderMuted}`,
          }}
        >
          {meta.map((item) => (
            <Flex
              key={item.label}
              align="center"
              gap={8}
              style={{ minWidth: 0 }}
            >
              <span style={{ color: palette.fgMuted }}>{item.icon}</span>
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gh-link"
                  style={{ overflowWrap: "anywhere" }}
                >
                  {item.label}
                </a>
              ) : (
                <span style={{ overflowWrap: "anywhere" }}>{item.label}</span>
              )}
            </Flex>
          ))}
        </Flex>
      )}
      {github && (
        <span style={{ fontSize: 13, color: palette.fgMuted }}>
          On GitHub since {formatDate(github.createdAt)}
        </span>
      )}
      <ShareButtons path={`/users/${user.githubUsername}`} text={`${name} on Runeforge`} />
    </Flex>
  );
}

export function ProfileStats({ entries }: { entries: ProfileEntry[] }) {
  const palette = usePalette();
  const terms = useTerms();
  return (
    <Flex gap={12} wrap>
      <Stat value={entries.length} label={terms.profileStat} color={palette.accent} />
      {DIFFICULTIES.map((difficulty) => (
        <Stat
          key={difficulty}
          value={
            entries.filter((entry) => entry.challenge.difficulty === difficulty)
              .length
          }
          label={terms.difficulty[difficulty]}
          color={difficultyColor(difficulty, palette)}
        />
      ))}
    </Flex>
  );
}

const CELL = 11;
const GAP = 3;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function dayLabel(day: ContributionDay) {
  const date = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day.date}T00:00:00Z`));
  return `${day.count === 0 ? "No" : day.count} ${day.count === 1 ? "contribution" : "contributions"} on ${date}`;
}

export function ContributionGraph({
  calendar,
  username,
  years,
  year,
}: {
  calendar: ContributionCalendar;
  username: string;
  years: number[];
  year: number | null;
}) {
  const palette = usePalette();
  const router = useRouter();
  const offset = new Date(`${calendar.days[0].date}T00:00:00Z`).getUTCDay();
  const cells: (ContributionDay | null)[] = [
    ...Array<null>(offset).fill(null),
    ...calendar.days,
  ];
  const columns = Math.ceil(cells.length / 7);

  const months: { column: number; label: string }[] = [];
  for (let column = 0; column < columns; column++) {
    const first = cells.slice(column * 7, column * 7 + 7).find(Boolean);
    if (!first) continue;
    const month = Number(first.date.slice(5, 7)) - 1;
    const previous = months.at(-1);
    if (previous?.label === MONTHS[month]) continue;
    if (previous && column - previous.column < 3) months.pop();
    months.push({ column, label: MONTHS[month] });
  }

  const index = year ? years.indexOf(year) : 0;
  const older = years[index + 1];
  const newer = index > 0 ? years[index - 1] : undefined;

  function go(target: number) {
    router.push(
      target === years[0] ? `/users/${username}` : `/users/${username}?year=${target}`,
      { scroll: false },
    );
  }

  return (
    <ColorCard
      color={palette.success}
      icon={<ScheduleOutlined />}
      title={`${calendar.total.toLocaleString("en-US")} contributions ${year ? `in ${year}` : "in the last year"}`}
      extra={
        years.length > 1 && (
          <Flex gap={4}>
            <Tooltip title={older ? `${older}` : undefined}>
              <Button
                size="small"
                icon={<LeftOutlined />}
                aria-label="Previous year"
                disabled={!older}
                onClick={() => older && go(older)}
              />
            </Tooltip>
            <Tooltip
              title={
                newer !== undefined
                  ? newer === years[0]
                    ? "Last 12 months"
                    : `${newer}`
                  : undefined
              }
            >
              <Button
                size="small"
                icon={<RightOutlined />}
                aria-label="Next year"
                disabled={newer === undefined}
                onClick={() => newer !== undefined && go(newer)}
              />
            </Tooltip>
          </Flex>
        )
      }
      padding={20}
    >
      <Flex vertical gap={10}>
        <div
          ref={(el) => {
            if (el) el.scrollLeft = el.scrollWidth;
          }}
          className="no-scrollbar"
          style={{ overflowX: "auto" }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `28px ${columns * (CELL + GAP)}px`,
              rowGap: 4,
              width: "max-content",
              margin: "0 auto",
            }}
          >
            <span />
            <div
              style={{
                position: "relative",
                height: 14,
                fontSize: 11,
                color: palette.fgMuted,
              }}
            >
              {months.map((month) => (
                <span
                  key={`${month.column}-${month.label}`}
                  style={{
                    position: "absolute",
                    left: month.column * (CELL + GAP),
                  }}
                >
                  {month.label}
                </span>
              ))}
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateRows: `repeat(7, ${CELL}px)`,
                rowGap: GAP,
                fontSize: 10,
                lineHeight: `${CELL}px`,
                color: palette.fgMuted,
              }}
            >
              {["", "Mon", "", "Wed", "", "Fri", ""].map((label, index) => (
                <span key={index}>{label}</span>
              ))}
            </div>
            <div
              role="img"
              aria-label={`${calendar.total} contributions in the last year`}
              style={{
                display: "grid",
                gridTemplateRows: `repeat(7, ${CELL}px)`,
                gridAutoFlow: "column",
                gridAutoColumns: CELL,
                gap: GAP,
              }}
            >
              {cells.map((day, index) =>
                day ? (
                  <span
                    key={day.date}
                    title={dayLabel(day)}
                    style={{
                      borderRadius: 3,
                      background:
                        palette.contribution[
                          Math.min(Math.max(day.level, 0), 4)
                        ],
                      outline: `1px solid ${palette.neutralMuted}`,
                      outlineOffset: -1,
                    }}
                  />
                ) : (
                  <span key={`pad-${index}`} />
                ),
              )}
            </div>
          </div>
        </div>
        <Flex
          align="center"
          justify="space-between"
          gap={12}
          wrap
          style={{ fontSize: 12, color: palette.fgMuted }}
        >
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="gh-link"
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <GithubOutlined /> View on GitHub
          </a>
          <Flex align="center" gap={4}>
            <span style={{ marginRight: 4 }}>Less</span>
            {palette.contribution.map((color) => (
              <span
                key={color}
                style={{
                  width: CELL,
                  height: CELL,
                  borderRadius: 3,
                  background: color,
                  outline: `1px solid ${palette.neutralMuted}`,
                  outlineOffset: -1,
                }}
              />
            ))}
            <span style={{ marginLeft: 4 }}>More</span>
          </Flex>
        </Flex>
      </Flex>
    </ColorCard>
  );
}

function SubmissionTile({ submission, challenge }: ProfileEntry) {
  const palette = usePalette();
  const terms = useTerms();
  const color = difficultyColor(challenge.difficulty, palette);
  return (
    <ColorCard
      color={color}
      band
      className="lift"
      padding={18}
      style={{ height: "100%" }}
    >
      <Flex vertical gap={10} style={{ height: "100%" }}>
        <Flex align="center" justify="space-between" gap={8}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 0.6,
              textTransform: "uppercase",
              color,
            }}
          >
            {DAY_LABEL[challenge.day]} · {challenge.weekId}
          </span>
          <DifficultyLabel difficulty={challenge.difficulty} />
        </Flex>
        <Link
          href={challengePath(challenge)}
          className="gh-link"
          style={{
            fontSize: 16,
            fontWeight: 600,
            lineHeight: 1.35,
            color: palette.fg,
          }}
        >
          {challenge.title}
        </Link>
        <a
          href={submission.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="gh-link"
          style={{
            fontSize: 13,
            fontFamily: "var(--font-mono)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          <GithubOutlined /> {submission.repoFullName}
        </a>
        {submission.description && (
          <span
            className="clamp-2"
            style={{ fontSize: 14, lineHeight: 1.55, color: palette.fgMuted }}
          >
            {submission.description}
          </span>
        )}
        <span
          style={{
            marginTop: "auto",
            paddingTop: 4,
            fontSize: 12,
            color: palette.fgMuted,
          }}
        >
          {terms.submittedOn} {formatDate(submission.createdAt)}
        </span>
      </Flex>
    </ColorCard>
  );
}

export function ProfileSubmissions({ entries }: { entries: ProfileEntry[] }) {
  const palette = usePalette();
  const terms = useTerms();
  return (
    <Flex vertical gap={16}>
      <Flex align="center" gap={12}>
        <IconBadge color={palette.accent} size={32}>
          <TrophyOutlined />
        </IconBadge>
        <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.2 }}>
          {terms.profileSection}
        </span>
      </Flex>
      {entries.length === 0 ? (
        <ColorCard color={palette.accent} padding={28}>
          <div
            style={{
              textAlign: "center",
              fontSize: 15,
              color: palette.fgMuted,
            }}
          >
            {terms.profileEmpty}{" "}
            <Link href="/" className="gh-link">
              Pick a challenge
            </Link>{" "}
            to get started.
          </div>
        </ColorCard>
      ) : (
        <Row gutter={[16, 16]}>
          {entries.map((entry) => (
            <Col key={entry.submission.id} xs={24} sm={12} xl={8}>
              <SubmissionTile {...entry} />
            </Col>
          ))}
        </Row>
      )}
    </Flex>
  );
}
