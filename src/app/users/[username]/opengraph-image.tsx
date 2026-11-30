import { countFollows, getUserByUsername, listUserSubmissions } from "@/lib/data";
import { getGitHubProfile } from "@/lib/github";
import { OG_SIZE, OgFrame, githubAvatar, ogImage, truncate } from "@/lib/og";

export const alt = "Builder profile on Runeforge";
export const size = OG_SIZE;
export const contentType = "image/png";

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minWidth: 170,
        padding: "14px 22px",
        borderRadius: 18,
        background: "rgba(255, 255, 255, 0.1)",
        border: "1px solid rgba(255, 255, 255, 0.22)",
      }}
    >
      <span style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1 }}>{value}</span>
      <span style={{ fontSize: 20, opacity: 0.8 }}>{label}</span>
    </div>
  );
}

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const decoded = decodeURIComponent(username);
  const [user, github] = await Promise.all([getUserByUsername(decoded), getGitHubProfile(decoded)]);
  const login = user?.githubUsername ?? github?.login ?? decoded;
  const [submissions, follows] = user ? await Promise.all([listUserSubmissions(user.uid), countFollows(user.uid)]) : [[], null];
  const likes = submissions.reduce((sum, submission) => sum + submission.sparkCount, 0);
  const name = github?.name ?? user?.displayName ?? login;

  return ogImage(
    <OgFrame left={<span>Builder on Runeforge</span>} right={github?.location ? <span>{github.location}</span> : null}>
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <img
          src={github?.avatarUrl ?? githubAvatar(login, 320)}
          width={190}
          height={190}
          alt=""
          style={{ borderRadius: 999, border: "6px solid rgba(255, 255, 255, 0.35)" }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: 780 }}>
          <div style={{ display: "flex", fontSize: name.length > 22 ? 56 : 66, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1.5 }}>{name}</div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 600, opacity: 0.75 }}>@{login}</div>
          {github?.bio && <div style={{ display: "flex", marginTop: 6, fontSize: 24, lineHeight: 1.4, opacity: 0.85 }}>{truncate(github.bio, 110)}</div>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        <Stat value={submissions.length} label={submissions.length === 1 ? "submission" : "submissions"} />
        <Stat value={likes} label={likes === 1 ? "like" : "likes"} />
        <Stat value={follows?.followers ?? 0} label="followers" />
      </div>
    </OgFrame>,
  );
}
