"use client";

import { FontSizeOutlined } from "@ant-design/icons";
import { Col, Flex, Row } from "antd";
import { CRAFT_TERMS, RANK_TERMS, type GlossaryEntry } from "@/lib/glossary";
import { difficultyColor } from "./challenge-style";
import { ColorCard, tint } from "./color-card";
import { SectionLabel } from "./home-hero";
import { MagicIcon } from "./magic-icons";
import { PageHero } from "./page-hero";
import { useVocabulary } from "./vocabulary-provider";
import { usePalette } from "./theme-provider";

function Entry({ entry }: { entry: GlossaryEntry }) {
  const palette = usePalette();
  const color = entry.difficulty ? difficultyColor(entry.difficulty, palette) : palette.accent;
  return (
    <section id={entry.id} style={{ height: "100%", scrollMarginTop: 128 }}>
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

function VocabularySwitch() {
  const { vocabulary, setVocabulary } = useVocabulary();
  return (
    <Flex vertical gap={8}>
      <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.9 }}>Choose how Runeforge talks to you</span>
      <div role="radiogroup" aria-label="Wording" className="vocab-switch">
        {(
          [
            { value: "plain", label: "Plain English", icon: <FontSizeOutlined /> },
            { value: "magic", label: "Magic words", icon: <MagicIcon name="apprentice" size={20} /> },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={vocabulary === option.value}
            className={`vocab-option${vocabulary === option.value ? " is-active" : ""}`}
            onClick={() => setVocabulary(option.value)}
          >
            {option.icon}
            {option.label}
          </button>
        ))}
      </div>
    </Flex>
  );
}

export function Dictionary() {
  const { terms } = useVocabulary();
  return (
    <Flex vertical gap={32} style={{ paddingTop: 8 }}>
      <PageHero title={terms.dictionaryTitle} description={terms.dictionaryDescription} icon="runesmith">
        <VocabularySwitch />
      </PageHero>
      <Group title="The craft" entries={CRAFT_TERMS} />
      <Group title="Ranks" entries={RANK_TERMS} />
    </Flex>
  );
}
