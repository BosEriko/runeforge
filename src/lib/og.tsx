import type { ReactNode } from "react";

export const OG_SIZE = { width: 1200, height: 630 };

const DIFFICULTY = {
  beginner: { label: "Apprentice", color: "#34d399" },
  intermediate: { label: "Adept", color: "#fbbf24" },
  advanced: { label: "Master", color: "#fb7185" },
} as const;

export function difficultyBadge(difficulty: keyof typeof DIFFICULTY) {
  return DIFFICULTY[difficulty];
}

function Mark() {
  return (
    <svg width="64" height="64" viewBox="0 0 32 32">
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

export function OgFrame({ children, left, right }: { children: ReactNode; left: ReactNode; right?: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 64,
        color: "#fff",
        background: "linear-gradient(135deg, #312e81 0%, #6d28d9 55%, #a21caf 100%)",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, fontWeight: 700 }}>
        <Mark />
        Runeforge
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>{children}</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 26, opacity: 0.85 }}>
        <div style={{ display: "flex" }}>{left}</div>
        <div style={{ display: "flex" }}>{right}</div>
      </div>
    </div>
  );
}
