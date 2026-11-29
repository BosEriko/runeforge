import { Suspense } from "react";
import Link from "next/link";
import { after } from "next/server";
import { AutoRefresh } from "@/components/auto-refresh";
import { ChallengeMeta, SkillList } from "@/components/challenge-meta";
import { listChallenges } from "@/lib/data";
import { generateWeeklyChallenge, getGenerationStatus } from "@/lib/generate";
import type { Challenge } from "@/lib/types";
import { isoWeekId } from "@/lib/week";

export const maxDuration = 300;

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

function PendingChallenge({ failed }: { failed: boolean }) {
  return (
    <div className="card space-y-2 border-dashed p-6 sm:p-8">
      <p className="font-semibold">
        {failed ? "This week's challenge isn't ready yet." : "This week's challenge is being forged…"}
      </p>
      <p className="text-sm text-muted">
        {failed
          ? "Generating it didn't work this time. It will be tried again in a few minutes."
          : "We're researching what the job market wants right now. It usually takes a few minutes, and this page updates on its own."}
      </p>
      <AutoRefresh />
    </div>
  );
}

async function ChallengeFeed() {
  const challenges = await listChallenges();
  const weekId = isoWeekId(new Date());
  const current = challenges[0]?.weekId === weekId ? challenges[0] : null;
  const previous = current ? challenges.slice(1) : challenges;
  const canGenerate = Boolean(process.env.ANTHROPIC_API_KEY);

  let status = null;
  if (!current && canGenerate) {
    status = await getGenerationStatus(weekId);
    after(() => generateWeeklyChallenge(weekId));
  }

  if (!current && !canGenerate && previous.length === 0) {
    return <p className="text-muted">No challenges published yet. Check back this weekend.</p>;
  }

  return (
    <div className="space-y-12">
      {(current || canGenerate) && (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-accent">This week</h2>
          {current ? (
            <Link
              href={`/challenges/${current.slug}`}
              className="card block space-y-4 p-6 transition-colors hover:border-accent sm:p-8"
            >
              <ChallengeMeta challenge={current} />
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{current.title}</h3>
              <p className="text-muted">{current.summary}</p>
              <SkillList skills={current.skills} />
              <span className="inline-block text-sm font-medium text-accent">Start the challenge →</span>
            </Link>
          ) : (
            <PendingChallenge failed={status === "failed"} />
          )}
        </section>
      )}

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
