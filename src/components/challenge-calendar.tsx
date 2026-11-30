"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { Button, Empty, Flex, Segmented, Tooltip, Typography } from "antd";
import type { Challenge, Participants } from "@/lib/types";
import { challengePath, isoWeekId, mondayOf, SLOT_DAYS, slotsForWeek, type Slot } from "@/lib/week";
import { useAuth } from "./auth-provider";
import { ChallengeList } from "./challenge-cards";
import { ChallengeFilterBar, clearFilters, isFiltering, matchesFilters, updateSearchParams, useChallengeFilters } from "./challenge-filters";
import { difficultyColor } from "./challenge-style";
import { useTerms } from "./vocabulary-provider";
import { SectionLabel } from "./home-hero";
import { ColorCard, tint } from "./color-card";
import { usePalette } from "./theme-provider";
import { useSubmittedChallenges } from "./use-submitted-challenges";

const { Text } = Typography;

const DAY_MS = 86_400_000;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOT_OFFSETS = new Set(SLOT_DAYS.map((slot) => slot.offset));

function monthStart(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function addMonths(date: Date, months: number) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
}

function weeksOfMonth(month: Date): Date[] {
  const last = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0));
  const weeks: Date[] = [];
  for (let monday = mondayOf(month); monday <= last; monday = new Date(monday.getTime() + 7 * DAY_MS)) weeks.push(monday);
  return weeks;
}

const MONTH_FORMAT = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

function SlotCell({
  slot,
  challenge,
  future,
  dimmed,
}: {
  slot: Slot;
  challenge?: Challenge;
  future: boolean;
  dimmed: boolean;
}) {
  const palette = usePalette();
  const color = difficultyColor(slot.difficulty, palette);

  if (challenge) {
    return (
      <Tooltip title={challenge.summary}>
        <Link
          href={challengePath(challenge)}
          className="cal-entry"
          style={{
            display: "block",
            padding: "5px 8px",
            fontSize: 12,
            lineHeight: "16px",
            fontWeight: 500,
            color: palette.fg,
            borderLeft: `3px solid ${color}`,
            borderRadius: 8,
            background: tint(color, 14),
            opacity: dimmed ? 0.25 : 1,
            transition: "opacity 0.2s",
          }}
        >
          <span className="cal-title">{challenge.title}</span>
        </Link>
      </Tooltip>
    );
  }

  const muted = { fontSize: 12, lineHeight: "16px", padding: "5px 8px", borderRadius: 8, color: palette.fgMuted };
  if (future) {
    return (
      <Tooltip title={`Opens ${slot.date.slice(0, 10)} at 00:00 UTC`}>
        <span style={{ ...muted, display: "block", border: `1px dashed ${tint(color, 60)}` }}>Upcoming</span>
      </Tooltip>
    );
  }
  return <span style={{ ...muted, display: "block", opacity: 0.6 }}>—</span>;
}

function subscribeToNothing() {
  return () => {};
}

function localDateKey() {
  return new Date().toLocaleDateString("en-CA");
}

function ChallengeCalendar({ challenges, today, matches }: { challenges: Challenge[]; today: string; matches: Set<string> | null }) {
  const palette = usePalette();
  const terms = useTerms();
  const now = useMemo(() => new Date(today), [today]);
  const byId = useMemo(() => new Map(challenges.map((c) => [c.id, c])), [challenges]);
  const earliest = useMemo(() => {
    const dates = challenges.map((c) => c.publishedAt).sort();
    return monthStart(new Date(dates[0] ?? today));
  }, [challenges, today]);
  const current = monthStart(now);
  const [month, setMonth] = useState(current);
  const todayKey = useSyncExternalStore(subscribeToNothing, localDateKey, () => today.slice(0, 10));

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={12} wrap>
        <Flex align="center" gap={8}>
          <Button
            size="small"
            type="text"
            icon={<LeftOutlined />}
            aria-label="Previous month"
            disabled={month <= earliest}
            onClick={() => setMonth(addMonths(month, -1))}
          />
          <Text strong style={{ minWidth: 130, textAlign: "center" }}>
            {MONTH_FORMAT.format(month)}
          </Text>
          <Button
            size="small"
            type="text"
            icon={<RightOutlined />}
            aria-label="Next month"
            disabled={month >= current}
            onClick={() => setMonth(addMonths(month, 1))}
          />
        </Flex>
        <Flex gap={12} wrap style={{ fontSize: 12, color: palette.fgMuted }}>
          {SLOT_DAYS.map((slot) => (
            <Flex key={slot.day} align="center" gap={6}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: difficultyColor(slot.difficulty, palette) }} />
              <span>
                {slot.label.slice(0, 3)} · {terms.difficulty[slot.difficulty]}
              </span>
            </Flex>
          ))}
        </Flex>
      </Flex>

      <div>
        <div className="cal-grid" style={{ borderBottom: `1px solid ${palette.border}` }}>
          <span />
          {WEEKDAYS.map((day, index) => (
            <span
              key={day}
              className={SLOT_OFFSETS.has(index) ? undefined : "cal-off"}
              style={{ padding: "8px 6px", fontSize: 11, fontWeight: 500, color: palette.fgMuted }}
            >
              {day}
            </span>
          ))}
        </div>
        {weeksOfMonth(month).map((monday) => {
          const slots = new Map(slotsForWeek(monday).map((slot) => [new Date(slot.date).getUTCDay(), slot]));
          return (
            <div key={monday.toISOString()} className="cal-grid cal-week" style={{ borderColor: palette.border }}>
              <span style={{ padding: "8px 6px", fontSize: 11, fontFamily: "var(--font-mono)", color: palette.fgMuted }}>
                {isoWeekId(monday).slice(5)}
              </span>
              {WEEKDAYS.map((_, index) => {
                const date = new Date(monday.getTime() + index * DAY_MS);
                const key = date.toISOString().slice(0, 10);
                const inMonth = date.getUTCMonth() === month.getUTCMonth();
                const isToday = key === todayKey;
                const slot = slots.get(date.getUTCDay());
                return (
                  <div
                    key={key}
                    className={slot ? "cal-cell" : "cal-cell cal-off"}
                    style={{
                      minHeight: 88,
                      padding: 6,
                      minWidth: 0,
                      borderLeft: `1px solid ${palette.borderMuted}`,
                      opacity: inMonth ? 1 : 0.4,
                    }}
                  >
                    <span
                      style={{
                        display: "inline-grid",
                        placeItems: "center",
                        minWidth: 22,
                        height: 22,
                        marginBottom: 4,
                        fontSize: 12,
                        fontWeight: isToday ? 600 : 400,
                        borderRadius: "2em",
                        color: isToday ? "#ffffff" : palette.fgMuted,
                        background: isToday ? palette.accent : undefined,
                      }}
                    >
                      {date.getUTCDate()}
                    </span>
                    {slot && (
                      <SlotCell
                        slot={slot}
                        challenge={byId.get(slot.id)}
                        future={slot.date > today}
                        dimmed={matches !== null && !matches.has(slot.id)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </Flex>
  );
}

export function ChallengeBrowser({
  challenges,
  today,
  participants,
}: {
  challenges: Challenge[];
  today: string;
  participants: Record<string, Participants>;
}) {
  const palette = usePalette();
  const { user } = useAuth();
  const submitted = useSubmittedChallenges();
  const urlFilters = useChallengeFilters();
  const filters = useMemo(() => (user ? urlFilters : { ...urlFilters, status: "all" as const }), [urlFilters, user]);
  const view = useSearchParams().get("view") === "calendar" ? "calendar" : "list";
  const filtering = isFiltering(filters);
  const filtered = useMemo(
    () => (filtering ? challenges.filter((challenge) => matchesFilters(challenge, filters, submitted)) : challenges),
    [challenges, filters, filtering, submitted],
  );
  const matches = useMemo(() => (filtering ? new Set(filtered.map((c) => c.id)) : null), [filtered, filtering]);

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={12} wrap>
        <Flex align="baseline" gap={10}>
          <SectionLabel>All challenges</SectionLabel>
          {filtering && (
            <Text type="secondary" style={{ fontSize: 13 }}>
              {filtered.length} of {challenges.length}
            </Text>
          )}
        </Flex>
        <Segmented
          value={view}
          onChange={(value) => updateSearchParams({ view: value === "calendar" ? "calendar" : null })}
          options={[
            { value: "list", label: "List" },
            { value: "calendar", label: "Calendar" },
          ]}
        />
      </Flex>
      <ChallengeFilterBar challenges={challenges} filters={filters} signedIn={Boolean(user)} />
      {view === "list" ? (
        filtered.length > 0 ? (
          <ChallengeList challenges={filtered} participants={participants} />
        ) : (
          <Empty description="No challenges match these filters" style={{ padding: "32px 0" }}>
            <Button onClick={clearFilters}>Clear filters</Button>
          </Empty>
        )
      ) : (
        <ColorCard color={palette.accent} padding={20}>
          <ChallengeCalendar challenges={challenges} today={today} matches={matches} />
        </ColorCard>
      )}
    </Flex>
  );
}
