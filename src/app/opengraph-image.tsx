import { getChallenges } from "@/lib/catalog";
import { DIFFICULTY, OG_SIZE, OgFrame, Pill, ogImage, truncate } from "@/lib/og";
import { SLOT_DAYS } from "@/lib/week";

export const alt = "Runeforge: software engineering challenges, three times a week";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const [latest] = await getChallenges().catch(() => []);
  return ogImage(
    <OgFrame
      left={latest ? <span>Latest: {truncate(latest.title, 48)}</span> : <span>Build portfolio projects that match real job postings</span>}
      right={latest ? <span>{DIFFICULTY[latest.difficulty].label}</span> : null}
    >
      <div style={{ display: "flex", maxWidth: 900, fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
        Engineering challenges, three times a week
      </div>
      <div style={{ display: "flex", maxWidth: 860, fontSize: 30, lineHeight: 1.4, opacity: 0.85 }}>
        Practical projects picked from what employers are hiring for. Build one, ship it to GitHub and share it.
      </div>
      <div style={{ display: "flex", gap: 14 }}>
        {SLOT_DAYS.map((slot) => (
          <Pill key={slot.day} color={DIFFICULTY[slot.difficulty].color}>
            {slot.label} · {DIFFICULTY[slot.difficulty].label}
          </Pill>
        ))}
      </div>
    </OgFrame>,
  );
}
