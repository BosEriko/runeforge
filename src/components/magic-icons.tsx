import type { ReactNode } from "react";

const SPARK = "M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z";

function Spark({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <path d={SPARK} transform={`translate(${x} ${y}) scale(${scale})`} fill="currentColor" stroke="none" />;
}

const ICONS: Record<string, ReactNode> = {
  rune: (
    <>
      <path d="M15 7 L33 5 L41 21 L35 42 L13 41 L7 23 Z" />
      <path d="M20 14 V34 M20 14 L28 19 L20 24 L29 34" />
      <Spark x={40} y={8} scale={0.8} />
    </>
  ),
  forge: (
    <>
      <path d="M6 18 H32 C32 23 37 24 42 24 V27 H31 L28 31 H33 V38 H13 V31 H18 L16 28 C10 27 6 24 6 18 Z" />
      <path d="M24 12 L27 6 M30 13 L36 8 M18 12 L17 6" />
    </>
  ),
  forged: (
    <>
      <circle cx="24" cy="24" r="15" />
      <circle cx="24" cy="24" r="10" strokeDasharray="2 3" />
      <path d="M19 24 L23 28 L30 20" />
      <Spark x={41} y={8} scale={0.7} />
    </>
  ),
  inscription: (
    <>
      <path d="M13 8 H35 V36 C35 40 31 42 28 40 H10 C13 40 13 36 13 36 Z" />
      <path d="M35 12 C38 12 40 10 40 8 H35" />
      <path d="M18 16 H30 M18 22 H30 M18 28 H25" />
    </>
  ),
  "rune-names": (
    <>
      <path d="M6 24 L21 9 H39 V27 L24 42 Z" />
      <circle cx="32" cy="16" r="2.5" />
      <path d="M18 24 L22 28 M22 20 L26 32 M26 24 L30 28" />
    </>
  ),
  runesmith: (
    <>
      <path d="M25 5 C21 14 17 25 15 35 H35 C33 27 31 20 28 15 C31 15 34 13 36 10 C32 11 29 10 25 5 Z" />
      <path d="M8 37 C16 42 32 42 40 37" />
      <Spark x={23} y={25} scale={0.9} />
      <Spark x={40} y={22} scale={0.6} />
      <Spark x={9} y={14} scale={0.7} />
    </>
  ),
  spark: (
    <>
      <path d="M24 5 L28 20 L43 24 L28 28 L24 43 L20 28 L5 24 L20 20 Z" />
      <Spark x={40} y={9} scale={0.7} />
      <Spark x={9} y={39} scale={0.6} />
    </>
  ),
  apprentice: (
    <>
      <path d="M10 40 L29 21" />
      <path d="M34 8 L36 14 L42 16 L36 18 L34 24 L32 18 L26 16 L32 14 Z" />
      <Spark x={14} y={14} scale={0.6} />
    </>
  ),
  adept: (
    <>
      <path d="M17 44 L27 17" />
      <circle cx="29" cy="11" r="6" />
      <path d="M23 20 C19 19 18 16 19 13" />
      <Spark x={40} y={22} scale={0.8} />
      <Spark x={11} y={10} scale={0.6} />
    </>
  ),
  master: (
    <>
      <circle cx="24" cy="21" r="12" />
      <path d="M14 41 H34 L30 33 H18 Z" />
      <path d="M18 18 C19 15 21 13 24 12" />
      <Spark x={26} y={22} scale={1} />
      <Spark x={42} y={8} scale={0.7} />
      <Spark x={6} y={12} scale={0.6} />
    </>
  ),
};

export function MagicIcon({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[name]}
    </svg>
  );
}

export function Sparkles({ color = "currentColor" }: { color?: string }) {
  return (
    <svg viewBox="0 0 200 120" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ color }}>
      <Spark x={20} y={22} scale={1.1} />
      <Spark x={64} y={92} scale={0.7} />
      <Spark x={118} y={30} scale={0.6} />
      <Spark x={150} y={100} scale={0.9} />
      <Spark x={186} y={60} scale={0.5} />
      <circle cx="92" cy="58" r="1.4" fill="currentColor" />
      <circle cx="140" cy="70" r="1" fill="currentColor" />
      <circle cx="40" cy="64" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function SparkIcon({ filled = false, size = 16 }: { filled?: boolean; size?: number }) {
  return (
    <svg viewBox="-6 -6 12 12" width={size} height={size} aria-hidden style={{ display: "block" }}>
      <path
        d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={0.9}
        strokeLinejoin="round"
      />
    </svg>
  );
}
