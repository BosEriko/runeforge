import { listRecentSubmissions } from "@/lib/data";
import { AvatarRow, OG_SIZE, OgFrame, githubAvatar, ogImage } from "@/lib/og";
import { weeklyStats } from "@/lib/social";

export const alt = "Recent submissions on Runeforge";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const submissions = await listRecentSubmissions().catch(() => []);
  const stats = weeklyStats(submissions, new Date());
  const people = [...new Set(submissions.map((submission) => submission.githubUsername))].slice(0, 7);
  return ogImage(
    <OgFrame
      accent="#fb923c"
      left={<span>{stats.runes > 0 ? `${stats.runes} submitted this week` : "Be the first to submit this week"}</span>}
      right={stats.runesmiths > 0 ? <span>{stats.runesmiths} builders</span> : null}
    >
      <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>Recent submissions</div>
      <div style={{ display: "flex", maxWidth: 860, fontSize: 30, lineHeight: 1.4, opacity: 0.85 }}>
        See what the community is building for each challenge, and share your own.
      </div>
      {people.length > 0 && <AvatarRow urls={people.map((name) => githubAvatar(name))} size={72} />}
    </OgFrame>,
  );
}
