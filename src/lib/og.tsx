import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactElement, ReactNode } from "react";
import { ImageResponse } from "next/og";
import type { Difficulty } from "./types";

export const OG_SIZE = { width: 1200, height: 630 };

export const SITE_HOST = "runeforge.boseriko.com";

export const DIFFICULTY: Record<Difficulty, { label: string; color: string }> = {
  beginner: { label: "Beginner", color: "#34d399" },
  intermediate: { label: "Intermediate", color: "#fbbf24" },
  advanced: { label: "Advanced", color: "#fb7185" },
};

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 600 | 800; style: "normal" }[]> | null = null;

function loadFonts() {
  fonts ??= Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Inter-400.woff")),
    readFile(join(process.cwd(), "assets/fonts/Inter-600.woff")),
    readFile(join(process.cwd(), "assets/fonts/Inter-800.woff")),
  ]).then(([regular, semibold, extrabold]) => [
    { name: "Inter", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: semibold, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: extrabold, weight: 800 as const, style: "normal" as const },
  ]);
  return fonts;
}

export async function ogImage(element: ReactElement) {
  return new ImageResponse(element, { ...OG_SIZE, fonts: await loadFonts() });
}

export function RuneMark({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx="7" fill="#1e1b4b" />
      <circle cx="16" cy="16" r="11.5" fill="none" stroke="#a78bfa" strokeOpacity="0.6" strokeWidth="1" />
      <path
        d="M16 6.5v19M16 14 10.5 8.5M16 14l5.5-5.5M16 20.5l-4 4M16 20.5l4 4"
        fill="none"
        stroke="#ede9fe"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Spark({ x, y, size, opacity }: { x: number; y: number; size: number; opacity: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-6 -6 12 12"
      style={{ position: "absolute", left: x, top: y, opacity }}
    >
      <path d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z" fill="#fff" />
    </svg>
  );
}

export function Pill({ children, color, solid = false }: { children: ReactNode; color: string; solid?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: "8px 20px",
        fontSize: 24,
        fontWeight: 600,
        color: solid ? "#1b1e2b" : "#fff",
        background: solid ? color : "rgba(255, 255, 255, 0.12)",
        border: solid ? "none" : `2px solid ${color}`,
        borderRadius: 999,
      }}
    >
      {children}
    </div>
  );
}

export function AvatarRow({ urls, size = 56 }: { urls: string[]; size?: number }) {
  return (
    <div style={{ display: "flex" }}>
      {urls.map((url, index) => (
        <img
          key={url}
          src={url}
          width={size}
          height={size}
          alt=""
          style={{ marginLeft: index === 0 ? 0 : -14, borderRadius: 999, border: "4px solid #3b1d78" }}
        />
      ))}
    </div>
  );
}

export function githubAvatar(username: string, size = 128) {
  return `https://github.com/${encodeURIComponent(username)}.png?size=${size}`;
}

export function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function OgFrame({
  children,
  left,
  right,
  accent = "#a78bfa",
}: {
  children: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  accent?: string;
}) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 64px",
        color: "#fff",
        fontFamily: "Inter",
        background: "linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #86198f 100%)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          backgroundImage: "radial-gradient(rgba(255, 255, 255, 0.09) 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -180,
          right: -120,
          width: 560,
          height: 560,
          display: "flex",
          borderRadius: 999,
          background: `radial-gradient(circle, ${accent}55 0%, transparent 70%)`,
        }}
      />
      <div style={{ position: "absolute", right: -40, bottom: -60, display: "flex", opacity: 0.12, transform: "rotate(-12deg)" }}>
        <RuneMark size={380} />
      </div>
      <Spark x={1040} y={150} size={34} opacity={0.7} />
      <Spark x={980} y={420} size={20} opacity={0.5} />
      <Spark x={760} y={70} size={16} opacity={0.45} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, display: "flex", background: accent }} />

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, fontWeight: 800, letterSpacing: -0.5 }}>
          <RuneMark size={60} />
          Runeforge
        </div>
        <div style={{ display: "flex", fontSize: 22, fontWeight: 600, opacity: 0.7 }}>{SITE_HOST}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>{children}</div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 24, fontWeight: 600, opacity: 0.85 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>{left}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>{right}</div>
      </div>
    </div>
  );
}
