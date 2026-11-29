import { ImageResponse } from "next/og";
import { getUserByUsername, listUserSubmissions } from "@/lib/data";
import { OG_SIZE, OgFrame } from "@/lib/og";

export const alt = "Runesmith profile on Runeforge";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const user = await getUserByUsername(decodeURIComponent(username));
  const runes = user ? (await listUserSubmissions(user.uid)).length : 0;
  const name = user?.displayName ?? user?.githubUsername ?? decodeURIComponent(username);
  const avatar = `https://github.com/${user?.githubUsername ?? username}.png?size=320`;

  return new ImageResponse(
    (
      <OgFrame
        left="Runesmith"
        right={`${runes} ${runes === 1 ? "rune" : "runes"} forged`}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <img src={avatar} width={200} height={200} alt="" style={{ borderRadius: 999, border: "6px solid rgba(255,255,255,0.35)" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", fontSize: 66, fontWeight: 800, letterSpacing: -1.5 }}>{name}</div>
            <div style={{ display: "flex", fontSize: 34, opacity: 0.8 }}>@{user?.githubUsername ?? username}</div>
          </div>
        </div>
      </OgFrame>
    ),
    size,
  );
}
