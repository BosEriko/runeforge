import { getChallenge, getChallengeBySlugLegacy } from "@/lib/catalog";
import { listSubmissions } from "@/lib/data";
import { AvatarRow, DIFFICULTY, OG_SIZE, OgFrame, Pill, githubAvatar, ogImage, truncate } from "@/lib/og";
import { DAY_LABEL, parseChallengePath } from "@/lib/week";

export const alt = "Runeforge challenge";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsed = parseChallengePath(slug);
  const challenge = parsed ? await getChallenge(parsed.id) : await getChallengeBySlugLegacy(slug);

  if (!challenge) {
    return ogImage(
      <OgFrame left={<span>Three challenges a week</span>}>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 800, letterSpacing: -2 }}>Engineering challenges</div>
      </OgFrame>,
    );
  }

  const difficulty = DIFFICULTY[challenge.difficulty];
  const submissions = await listSubmissions(challenge.id).catch(() => []);
  const people = [...new Set(submissions.map((submission) => submission.githubUsername))];

  return ogImage(
    <OgFrame
      accent={difficulty.color}
      left={
        <span>
          {DAY_LABEL[challenge.day]} · ~{challenge.estimatedHours}h · {challenge.category}
        </span>
      }
      right={
        people.length > 0 ? (
          <>
            <AvatarRow urls={people.slice(0, 4).map((name) => githubAvatar(name))} size={44} />
            <span>
              {people.length} {people.length === 1 ? "person" : "people"} submitted
            </span>
          </>
        ) : (
          <span>{challenge.skills.slice(0, 3).join(" · ")}</span>
        )
      }
    >
      <div style={{ display: "flex" }}>
        <Pill color={difficulty.color} solid>
          {difficulty.label}
        </Pill>
      </div>
      <div style={{ display: "flex", maxWidth: 1000, fontSize: challenge.title.length > 48 ? 60 : 70, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1.5 }}>
        {challenge.title}
      </div>
      <div style={{ display: "flex", maxWidth: 940, fontSize: 28, lineHeight: 1.4, opacity: 0.85 }}>{truncate(challenge.summary, 140)}</div>
    </OgFrame>,
  );
}
