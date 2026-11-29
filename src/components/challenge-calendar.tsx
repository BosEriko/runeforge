"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarOutlined, ClockCircleOutlined, LeftOutlined, RightOutlined, SyncOutlined, UnorderedListOutlined } from "@ant-design/icons";
import { Button, Flex, Segmented, Tooltip, Typography } from "antd";
import type { Challenge } from "@/lib/types";
import { isoWeekId, mondayOf, SLOT_DAYS, slotsForWeek, type Slot } from "@/lib/week";
import { ChallengeList } from "./challenge-cards";
import { difficultyColor, DIFFICULTY_LABEL } from "./challenge-style";
import { SectionLabel } from "./home-hero";
import { usePalette } from "./theme-provider";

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
  pendingIndex,
  future,
}: {
  slot: Slot;
  challenge?: Challenge;
  pendingIndex: number;
  future: boolean;
}) {
  const palette = usePalette();
  const color = difficultyColor(slot.difficulty, palette);

  if (challenge) {
    return (
      <Tooltip title={challenge.summary}>
        <Link
          href={`/challenges/${challenge.slug}`}
          className="cal-entry"
          style={{
            display: "block",
            padding: "4px 6px",
            fontSize: 12,
            lineHeight: "16px",
            fontWeight: 500,
            color: palette.fg,
            borderLeft: `3px solid ${color}`,
            borderRadius: 4,
            background: `color-mix(in srgb, ${color} 12%, transparent)`,
          }}
        >
          <span className="cal-title">{challenge.title}</span>
        </Link>
      </Tooltip>
    );
  }

  const muted = { fontSize: 12, lineHeight: "16px", padding: "4px 6px", borderRadius: 4, color: palette.fgMuted };
  if (pendingIndex === 0) {
    return (
      <span style={{ ...muted, display: "block", color: palette.accent, background: palette.accentSubtle }}>
        <SyncOutlined spin /> Forging…
      </span>
    );
  }
  if (pendingIndex > 0) {
    return (
      <Tooltip title={`Missed. It will be generated after the ${pendingIndex} before it.`}>
        <span style={{ ...muted, display: "block", background: palette.neutralMuted }}>
          <ClockCircleOutlined /> Missed · #{pendingIndex + 1}
        </span>
      </Tooltip>
    );
  }
  if (future) {
    return (
      <Tooltip title={`Opens ${slot.date.slice(0, 10)} at 00:00 UTC`}>
        <span style={{ ...muted, display: "block", border: `1px dashed ${color}` }}>
          Upcoming · {DIFFICULTY_LABEL[slot.difficulty]}
        </span>
      </Tooltip>
    );
  }
  return <span style={{ ...muted, display: "block" }}>No challenge</span>;
}

function ChallengeCalendar({ challenges, pending, today }: { challenges: Challenge[]; pending: string[]; today: string }) {
  const palette = usePalette();
  const now = useMemo(() => new Date(today), [today]);
  const byId = useMemo(() => new Map(challenges.map((c) => [c.id, c])), [challenges]);
  const earliest = useMemo(() => {
    const dates = challenges.map((c) => c.publishedAt).sort();
    return monthStart(new Date(dates[0] ?? today));
  }, [challenges, today]);
  const current = monthStart(now);
  const [month, setMonth] = useState(current);
  const todayKey = today.slice(0, 10);

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={12} wrap>
        <Flex align="center" gap={8}>
          <Button
            size="small"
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
            icon={<RightOutlined />}
            aria-label="Next month"
            disabled={month >= current}
            onClick={() => setMonth(addMonths(month, 1))}
          />
        </Flex>
        <Flex gap={12} wrap style={{ fontSize: 12, color: palette.fgMuted }}>
          {SLOT_DAYS.map((slot) => (
            <Flex key={slot.day} align="center" gap={6}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: difficultyColor(slot.difficulty, palette) }} />
              <span>
                {slot.label.slice(0, 3)} · {DIFFICULTY_LABEL[slot.difficulty]}
              </span>
            </Flex>
          ))}
        </Flex>
      </Flex>

      <div style={{ border: `1px solid ${palette.border}`, borderRadius: 6, overflow: "hidden" }}>
        <div className="cal-grid" style={{ background: palette.canvasSubtle, borderBottom: `1px solid ${palette.border}` }}>
          <span />
          {WEEKDAYS.map((day, index) => (
            <span
              key={day}
              className={SLOT_OFFSETS.has(index) ? undefined : "cal-off"}
              style={{ padding: "6px 8px", fontSize: 12, fontWeight: 600, color: palette.fgMuted }}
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
                      minHeight: 92,
                      padding: 6,
                      minWidth: 0,
                      borderLeft: `1px solid ${palette.borderMuted}`,
                      background: slot ? undefined : palette.canvasSubtle,
                      opacity: inMonth ? 1 : 0.45,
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
                        pendingIndex={pending.indexOf(slot.id)}
                        future={slot.date > today}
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

export function ChallengeBrowser({ challenges, pending, today }: { challenges: Challenge[]; pending: string[]; today: string }) {
  const [view, setView] = useState<"list" | "calendar">("list");
  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={12} wrap>
        <SectionLabel>All challenges</SectionLabel>
        <Segmented
          value={view}
          onChange={(value) => setView(value as "list" | "calendar")}
          options={[
            { value: "list", label: "List", icon: <UnorderedListOutlined /> },
            { value: "calendar", label: "Calendar", icon: <CalendarOutlined /> },
          ]}
        />
      </Flex>
      {view === "list" ? (
        <ChallengeList challenges={challenges} />
      ) : (
        <ChallengeCalendar challenges={challenges} pending={pending} today={today} />
      )}
    </Flex>
  );
}
