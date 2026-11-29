import { Suspense } from "react";
import Link from "next/link";
import { ChallengeMeta, SkillList } from "@/components/challenge-meta";
import { listChallenges } from "@/lib/data";
import type { Challenge } from "@/lib/types";

function ChallengeCard({ challenge }: { challenge: Challenge }) {
  return (
    <li>
      <Link href={`/challenges/${challenge.slug}`} className="card block space-y-2 transition-colors hover:border-accent">
        <ChallengeMeta challenge={challenge} />
        <h3 className="font-semibold">{challenge.title}</h3>
        <p className="text-sm text-muted">{challenge.summary}</p>
        <SkillList skills={challenge.skills} />
      </Link>
    </li>
  );
}

async function ChallengeFeed() {
  const [latest, ...previous] = await listChallenges();

  if (!latest) {
    return <p className="text-muted">No challenges published yet. Check back this weekend.</p>;
  }

  return (
    <div className="space-y-12">
      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-accent">This week</h2>
        <Link
          href={`/challenges/${latest.slug}`}
          className="card block space-y-4 p-6 transition-colors hover:border-accent sm:p-8"
        >
          <ChallengeMeta challenge={latest} />
          <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{latest.title}</h3>
          <p className="text-muted">{latest.summary}</p>
          <SkillList skills={latest.skills} />
          <span className="inline-block text-sm font-medium text-accent">Start the challenge →</span>
        </Link>
      </section>

      {previous.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-muted">Previous challenges</h2>
          <ul className="space-y-3">
            {previous.map((challenge) => (
              <ChallengeCard key={challenge.weekId} challenge={challenge} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Weekend engineering challenges</h1>
        <p className="max-w-2xl text-muted">
          One practical project every week, picked from what the job market is asking for. Build it in a weekend,
          ship it to GitHub, and share it with the community.
        </p>
      </div>
      <Suspense fallback={<p className="text-muted">Loading challenges…</p>}>
        <ChallengeFeed />
      </Suspense>
    </div>
  );
}
