import { CRAFT_TERMS, RANK_TERMS } from "@/lib/glossary";
import { OG_SIZE, OgFrame, ogImage } from "@/lib/og";

export const alt = "The Runeforge dictionary";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const pairs = [...CRAFT_TERMS.slice(0, 3), RANK_TERMS[2]];
  return ogImage(
    <OgFrame accent="#c4b5fd" left={<span>Plain English or magic words. You choose.</span>}>
      <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>The dictionary</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, maxWidth: 980 }}>
        {pairs.map((entry) => (
          <div
            key={entry.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "12px 22px",
              fontSize: 28,
              borderRadius: 16,
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.22)",
            }}
          >
            <span style={{ fontWeight: 800 }}>{entry.term}</span>
            <span style={{ opacity: 0.6 }}>→</span>
            <span style={{ opacity: 0.85 }}>{entry.plain}</span>
          </div>
        ))}
      </div>
    </OgFrame>,
  );
}
