import type { Challenge } from "@/lib/types";

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso));
}

export function ChallengeMeta({ challenge }: { challenge: Challenge }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
      <span>{challenge.weekId}</span>
      <span aria-hidden>·</span>
      <time dateTime={challenge.publishedAt}>{formatDate(challenge.publishedAt)}</time>
      <span aria-hidden>·</span>
      <span>~{challenge.estimatedHours}h</span>
      <span aria-hidden>·</span>
      <span className="capitalize">{challenge.difficulty}</span>
      <span aria-hidden>·</span>
      <span>{challenge.category}</span>
    </div>
  );
}

export function SkillList({ skills }: { skills: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {skills.map((skill) => (
        <li key={skill} className="rounded-md border border-line px-2 py-0.5 font-mono text-xs">
          {skill}
        </li>
      ))}
    </ul>
  );
}
