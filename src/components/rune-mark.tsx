export function RuneMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="rune-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1e1b4b" />
          <stop offset="1" stopColor="#4c1d95" />
        </linearGradient>
        <radialGradient id="rune-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#c4b5fd" stopOpacity="0.55" />
          <stop offset="1" stopColor="#c4b5fd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="32" height="32" rx="7" fill="url(#rune-bg)" />
      <circle cx="16" cy="16" r="12" fill="url(#rune-glow)" />
      <circle cx="16" cy="16" r="11.5" fill="none" stroke="#a78bfa" strokeOpacity="0.45" strokeWidth="1" />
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
