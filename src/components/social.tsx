"use client";

import { useEffect, useState, useTransition } from "react";
import {
  CrownOutlined,
  HeartFilled,
  HeartOutlined,
  LinkedinFilled,
  LinkOutlined,
  ShareAltOutlined,
  TeamOutlined,
  XOutlined,
} from "@ant-design/icons";
import { App, Avatar, Button, Flex, Tooltip } from "antd";
import { listMySparks, toggleFollow, isFollowing, toggleSpark } from "@/app/social-actions";
import type { ProfileAchievements } from "@/lib/social";
import type { Participants } from "@/lib/types";
import { useAuth } from "./auth-provider";
import { ColorCard, tint } from "./color-card";
import { MagicIcon, SparkIcon } from "./magic-icons";
import { usePalette } from "./theme-provider";
import { useTerms, useVocabulary } from "./vocabulary-provider";

function avatarSrc(person: { githubUsername: string; photoURL: string | null }) {
  return person.photoURL ?? `https://github.com/${person.githubUsername}.png?size=64`;
}

export function AvatarStack({ participants, size = 24 }: { participants: Participants; size?: number }) {
  const palette = usePalette();
  const terms = useTerms();
  if (participants.count === 0) return null;
  return (
    <Flex align="center" gap={8} style={{ fontSize: 12, color: palette.fgMuted }}>
      <Flex>
        {participants.people.map((person, index) => (
          <Tooltip key={person.githubUsername} title={`@${person.githubUsername}`}>
            <Avatar
              src={avatarSrc(person)}
              size={size}
              style={{ marginLeft: index === 0 ? 0 : -8, border: `2px solid ${palette.surface}`, boxSizing: "content-box" }}
            />
          </Tooltip>
        ))}
      </Flex>
      <span>{terms.participants(participants.count)}</span>
    </Flex>
  );
}

export function SparkGlyph({ filled = false, size = 15 }: { filled?: boolean; size?: number }) {
  const { vocabulary } = useVocabulary();
  if (vocabulary === "magic") return <SparkIcon filled={filled} size={size} />;
  return filled ? <HeartFilled style={{ fontSize: size - 2 }} /> : <HeartOutlined style={{ fontSize: size - 2 }} />;
}

export function useMySparks(submissionIds: string[]) {
  const { user } = useAuth();
  const key = submissionIds.join(",");
  const [state, setState] = useState<{ uid: string; key: string; ids: Set<string> } | null>(null);

  useEffect(() => {
    if (!user || !key) return;
    let cancelled = false;
    user
      .getIdToken()
      .then((token) => listMySparks(token, key.split(",")))
      .then((ids) => {
        if (!cancelled) setState({ uid: user.uid, key, ids: new Set(ids) });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, key]);

  return state && user && state.uid === user.uid ? state.ids : new Set<string>();
}

export function SparkButton({
  submissionId,
  count,
  sparked,
  isOwner,
}: {
  submissionId: string;
  count: number;
  sparked: boolean;
  isOwner: boolean;
}) {
  const { user, signIn } = useAuth();
  const { message } = App.useApp();
  const palette = usePalette();
  const terms = useTerms();
  const [local, setLocal] = useState<{ sparked: boolean; count: number } | null>(null);
  const [pending, startTransition] = useTransition();
  const current = local ?? { sparked, count };

  function toggle() {
    if (!user) {
      signIn().catch((err) => message.error(err.message));
      return;
    }
    const optimistic = { sparked: !current.sparked, count: current.count + (current.sparked ? -1 : 1) };
    setLocal(optimistic);
    startTransition(async () => {
      const result = await toggleSpark(await user.getIdToken(), submissionId);
      if (result.ok) setLocal({ sparked: result.sparked, count: result.count });
      else {
        setLocal(current);
        message.error(result.error);
      }
    });
  }

  const color = current.sparked ? palette.attention : palette.fgMuted;
  return (
    <Tooltip title={isOwner ? `${terms.sparks} on your work` : current.sparked ? terms.sparked : terms.spark}>
      <button
        type="button"
        className="social-pill"
        aria-pressed={current.sparked}
        aria-label={`${terms.spark} (${current.count})`}
        disabled={isOwner || pending}
        onClick={toggle}
        style={{ color, background: current.sparked ? tint(palette.attention, 14) : undefined }}
      >
        <SparkGlyph filled={current.sparked} />
        <span>{current.count}</span>
      </button>
    </Tooltip>
  );
}

function openShare(kind: "x" | "linkedin", path: string, text: string) {
  const url = new URL(path, window.location.origin).toString();
  const target =
    kind === "x"
      ? `https://twitter.com/intent/tweet?${new URLSearchParams({ text, url })}`
      : `https://www.linkedin.com/sharing/share-offsite/?${new URLSearchParams({ url })}`;
  window.open(target, "_blank", "noopener,noreferrer");
}

export function ShareButtons({ path, text, block = false }: { path: string; text: string; block?: boolean }) {
  const { message } = App.useApp();
  function copy() {
    navigator.clipboard
      .writeText(new URL(path, window.location.origin).toString())
      .then(() => message.success("Link copied"))
      .catch(() => message.error("Could not copy the link"));
  }
  return (
    <Flex gap={8} wrap>
      <Button icon={<XOutlined />} onClick={() => openShare("x", path, text)} block={block} style={block ? { flex: 1 } : undefined}>
        Post
      </Button>
      <Button icon={<LinkedinFilled />} onClick={() => openShare("linkedin", path, text)} block={block} style={block ? { flex: 1 } : undefined}>
        Share
      </Button>
      <Tooltip title="Copy link">
        <Button icon={<LinkOutlined />} onClick={copy} aria-label="Copy link" />
      </Tooltip>
    </Flex>
  );
}

export function ShareCard({ path, title }: { path: string; title: string }) {
  const palette = usePalette();
  const terms = useTerms();
  return (
    <ColorCard color={palette.done} icon={<ShareAltOutlined />} title="Share this challenge" padding={20}>
      <ShareButtons path={path} text={terms.shareChallengeText(title)} block />
    </ColorCard>
  );
}

export function FollowPanel({
  targetUid,
  username,
  followers,
  following,
}: {
  targetUid: string;
  username: string;
  followers: number;
  following: number;
}) {
  const { user, signIn } = useAuth();
  const { message } = App.useApp();
  const palette = usePalette();
  const [state, setState] = useState<{ uid: string; following: boolean } | null>(null);
  const [delta, setDelta] = useState(0);
  const [pending, startTransition] = useTransition();
  const isSelf = user?.uid === targetUid;
  const followingNow = state && user && state.uid === user.uid ? state.following : false;

  useEffect(() => {
    if (!user || user.uid === targetUid) return;
    let cancelled = false;
    user
      .getIdToken()
      .then((token) => isFollowing(token, targetUid))
      .then((value) => {
        if (!cancelled) setState({ uid: user.uid, following: value });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, targetUid]);

  function toggle() {
    if (!user) {
      signIn().catch((err) => message.error(err.message));
      return;
    }
    startTransition(async () => {
      const result = await toggleFollow(await user.getIdToken(), targetUid);
      if (!result.ok) {
        message.error(result.error);
        return;
      }
      setDelta((value) => value + (result.following ? 1 : -1));
      setState({ uid: user.uid, following: result.following });
    });
  }

  return (
    <Flex vertical gap={10}>
      {!isSelf && (
        <Button block type={followingNow ? "default" : "primary"} loading={pending} onClick={toggle} icon={<TeamOutlined />}>
          {followingNow ? "Following" : `Follow ${username}`}
        </Button>
      )}
      <span style={{ fontSize: 14, color: palette.fgMuted }}>
        On Runeforge: <strong style={{ color: palette.fg }}>{followers + delta}</strong> followers ·{" "}
        <strong style={{ color: palette.fg }}>{following}</strong> following
      </span>
    </Flex>
  );
}

const BADGE_ICONS: Record<string, string> = {
  streak: "forge",
  trinity: "runesmith",
  category: "rune",
  master: "master",
  kindled: "forged",
  talked: "inscription",
};

export function AchievementsCard({ achievements }: { achievements: ProfileAchievements }) {
  const palette = usePalette();
  const terms = useTerms();
  return (
    <ColorCard color={palette.attention} icon={<CrownOutlined />} title={terms.achievements} padding={20}>
      <Flex vertical gap={16}>
        <Flex gap={12} wrap>
          {[
            { value: achievements.currentStreak, label: `current ${terms.streak}`, color: palette.danger },
            { value: achievements.bestStreak, label: `best ${terms.streak}`, color: palette.attention },
            { value: achievements.sparksReceived, label: `${terms.sparks.toLowerCase()} received`, color: palette.done },
          ].map((stat) => (
            <Flex
              key={stat.label}
              vertical
              gap={2}
              style={{ flex: "1 1 120px", padding: "10px 14px", borderRadius: 12, background: tint(stat.color, 10) }}
            >
              <span style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.1, color: stat.color }}>{stat.value}</span>
              <span style={{ fontSize: 12, color: palette.fgMuted }}>{stat.label}</span>
            </Flex>
          ))}
        </Flex>
        {achievements.badges.length > 0 ? (
          <Flex gap={10} wrap>
            {achievements.badges.map((badge) => {
              const meta = terms.badges[badge.id];
              return (
                <Tooltip key={badge.id} title={meta.description(badge.count ?? 0, badge.value)}>
                  <Flex
                    align="center"
                    gap={8}
                    style={{
                      padding: "6px 12px 6px 6px",
                      borderRadius: 999,
                      background: tint(palette.attention, 12),
                      border: `1px solid ${tint(palette.attention, 30)}`,
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        display: "grid",
                        placeItems: "center",
                        color: "#fff",
                        background: palette.attention,
                        borderRadius: "50%",
                      }}
                    >
                      <MagicIcon name={BADGE_ICONS[badge.id]} size={20} />
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>
                      {badge.id === "category" ? `${meta.name}: ${badge.value}` : meta.name}
                    </span>
                    {badge.count !== undefined && badge.count > 1 && (
                      <span style={{ fontSize: 12, fontWeight: 600, color: palette.fgMuted }}>×{badge.count}</span>
                    )}
                  </Flex>
                </Tooltip>
              );
            })}
          </Flex>
        ) : (
          <span style={{ fontSize: 14, color: palette.fgMuted }}>No badges yet.</span>
        )}
      </Flex>
    </ColorCard>
  );
}
