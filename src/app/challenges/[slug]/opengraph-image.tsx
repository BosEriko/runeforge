import { ImageResponse } from "next/og";
import { getChallenge, getChallengeBySlugLegacy } from "@/lib/catalog";
import { difficultyBadge, OG_SIZE, OgFrame } from "@/lib/og";
import { DAY_LABEL, parseChallengePath } from "@/lib/week";

export const alt = "Runeforge challenge";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsed = parseChallengePath(slug);
  const challenge = parsed ? await getChallenge(parsed.id) : await getChallengeBySlugLegacy(slug);
  const badge = challenge ? difficultyBadge(challenge.difficulty) : null;

  return new ImageResponse(
    (
      <OgFrame
        left={challenge ? `${DAY_LABEL[challenge.day]} · ${challenge.weekId} · ~${challenge.estimatedHours}h` : "Three challenges a week"}
        right={challenge?.category}
      >
        {badge && (
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 22px",
              fontSize: 26,
              fontWeight: 700,
              color: "#1b1e2b",
              background: badge.color,
              borderRadius: 999,
            }}
          >
            {badge.label}
          </div>
        )}
        <div style={{ display: "flex", fontSize: 68, fontWeight: 800, lineHeight: 1.1, letterSpacing: -1.5 }}>
          {challenge?.title ?? "Engineering challenges, three times a week"}
        </div>
        {challenge && (
          <div style={{ display: "flex", fontSize: 28, lineHeight: 1.4, opacity: 0.85 }}>
            {challenge.summary.length > 150 ? `${challenge.summary.slice(0, 147)}…` : challenge.summary}
          </div>
        )}
      </OgFrame>
    ),
    size,
  );
}
