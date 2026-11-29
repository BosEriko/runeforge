import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChallengeMeta, SkillList } from "@/components/challenge-meta";
import { Markdown } from "@/components/markdown";
import { Submissions } from "@/components/submissions";
import { getChallengeBySlug, listSubmissions } from "@/lib/data";

async function SubmissionList({ challengeId }: { challengeId: string }) {
  const submissions = await listSubmissions(challengeId);
  return <Submissions challengeId={challengeId} submissions={submissions} />;
}

async function ChallengeDetail({ params }: Pick<PageProps<"/challenges/[slug]">, "params">) {
  const { slug } = await params;
  const challenge = await getChallengeBySlug(slug);
  if (!challenge) notFound();

  return (
    <article className="space-y-10">
      <header className="space-y-4">
        <ChallengeMeta challenge={challenge} />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{challenge.title}</h1>
        <p className="text-lg text-muted">{challenge.summary}</p>
        <SkillList skills={challenge.skills} />
        <a href="#submissions" className="inline-block text-sm font-medium text-accent hover:underline">
          View community submissions ↓
        </a>
      </header>

      <section className="card space-y-2 border-l-4 border-l-accent">
        <h2 className="font-mono text-xs uppercase tracking-widest text-accent">Why this matters now</h2>
        <Markdown>{challenge.marketRelevance}</Markdown>
      </section>

      <Markdown>{challenge.content}</Markdown>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Research sources</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {challenge.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                {source.title}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <hr className="border-line" />

      <Suspense fallback={<p className="text-sm text-muted">Loading submissions…</p>}>
        <SubmissionList challengeId={challenge.weekId} />
      </Suspense>
    </article>
  );
}

export default function ChallengePage({ params }: PageProps<"/challenges/[slug]">) {
  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-fg">
        ← All challenges
      </Link>
      <Suspense fallback={<p className="text-muted">Loading challenge…</p>}>
        <ChallengeDetail params={params} />
      </Suspense>
    </div>
  );
}
