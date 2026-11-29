"use client";

import { Col, Flex, Row } from "antd";
import { CRAFT_TERMS, RANK_TERMS, type GlossaryEntry } from "@/lib/glossary";
import { difficultyColor } from "./challenge-style";
import { ColorCard, tint } from "./color-card";
import { SectionLabel } from "./home-hero";
import { MagicIcon, Sparkles } from "./magic-icons";
import { RuneMark } from "./rune-mark";
import { usePalette } from "./theme-provider";

function Entry({ entry }: { entry: GlossaryEntry }) {
  const palette = usePalette();
  const color = entry.difficulty ? difficultyColor(entry.difficulty, palette) : palette.accent;
  return (
    <section id={entry.id} style={{ height: "100%", scrollMarginTop: 88 }}>
      <ColorCard color={color} band padding="20px 22px" style={{ height: "100%" }}>
        <Flex vertical gap={10}>
          <Flex align="center" gap={14}>
            <span
              style={{
                flex: "none",
                width: 56,
                height: 56,
                display: "grid",
                placeItems: "center",
                color,
                background: tint(color, 14),
                borderRadius: 16,
              }}
            >
              <MagicIcon name={entry.id} size={38} />
            </span>
            <Flex vertical>
              <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.3, color }}>{entry.term}</span>
              <span style={{ fontSize: 13, fontStyle: "italic", color: palette.fgMuted }}>{entry.partOfSpeech}</span>
            </Flex>
          </Flex>
          <span style={{ fontSize: 15, lineHeight: 1.6 }}>{entry.definition}</span>
          <span style={{ fontSize: 14, fontStyle: "italic", lineHeight: 1.55, color: palette.fgMuted }}>“{entry.example}”</span>
          <span
            style={{
              alignSelf: "flex-start",
              marginTop: 2,
              padding: "2px 10px",
              fontSize: 12,
              fontWeight: 500,
              color: palette.fgMuted,
              background: palette.canvasSubtle,
              borderRadius: 999,
            }}
          >
            Plain term: <strong style={{ color: palette.fg }}>{entry.plain}</strong>
          </span>
        </Flex>
      </ColorCard>
    </section>
  );
}

function Group({ title, entries }: { title: string; entries: GlossaryEntry[] }) {
  return (
    <Flex vertical gap={14}>
      <SectionLabel>{title}</SectionLabel>
      <Row gutter={[16, 16]}>
        {entries.map((entry) => (
          <Col key={entry.id} xs={24} sm={12} lg={8}>
            <Entry entry={entry} />
          </Col>
        ))}
      </Row>
    </Flex>
  );
}

export function Dictionary() {
  return (
    <Flex vertical gap={32} style={{ paddingTop: 8 }}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "32px",
          color: "#fff",
          borderRadius: 20,
          background: "linear-gradient(135deg, #4338ca 0%, #6d28d9 55%, #a21caf 100%)",
          boxShadow: "var(--gh-shadow)",
        }}
      >
        <div style={{ position: "absolute", inset: 0, opacity: 0.35 }} aria-hidden>
          <Sparkles color="#fff" />
        </div>
        <div style={{ position: "absolute", right: -30, top: -30, opacity: 0.22, transform: "rotate(-12deg)" }} aria-hidden>
          <RuneMark size={180} />
        </div>
        <div style={{ position: "absolute", right: 150, bottom: -6, opacity: 0.5, color: "#fff" }} className="hero-hat" aria-hidden>
          <MagicIcon name="runesmith" size={96} />
        </div>
        <Flex vertical gap={10} style={{ position: "relative", maxWidth: 620 }}>
          <span style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2, letterSpacing: -0.5 }}>The Runeforge dictionary</span>
          <span style={{ fontSize: 16, lineHeight: 1.6, opacity: 0.9 }}>
            The forge has its own words. Here is what each one means, and the plain term it stands for.
          </span>
        </Flex>
      </div>
      <Group title="The craft" entries={CRAFT_TERMS} />
      <Group title="Ranks" entries={RANK_TERMS} />
    </Flex>
  );
}
