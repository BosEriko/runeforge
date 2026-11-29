"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSubmission, deleteSubmission, updateSubmission } from "@/app/actions";
import type { ActionResult, Submission } from "@/lib/types";
import { useAuth } from "./auth-provider";

function SubmissionForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: { repoUrl: string; description: string };
  submitLabel: string;
  onSubmit: (input: { repoUrl: string; description: string }) => Promise<ActionResult>;
  onCancel?: () => void;
}) {
  const [repoUrl, setRepoUrl] = useState(initial?.repoUrl ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await onSubmit({ repoUrl, description });
      if (!result.ok) {
        setError(result.error);
      } else if (!initial) {
        setRepoUrl("");
        setDescription("");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="url"
        required
        placeholder="https://github.com/you/your-repo"
        value={repoUrl}
        onChange={(e) => setRepoUrl(e.target.value)}
        className="input font-mono"
        aria-label="GitHub repository URL"
      />
      <textarea
        placeholder="What did you build? (optional)"
        maxLength={500}
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="input"
        aria-label="Project description"
      />
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function SubmissionCard({ submission, isOwner }: { submission: Submission; isOwner: boolean }) {
  const { user } = useAuth();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  async function withToken(fn: (token: string) => Promise<ActionResult>): Promise<ActionResult> {
    if (!user) return { ok: false, error: "Please sign in." };
    const result = await fn(await user.getIdToken());
    if (result.ok) router.refresh();
    return result;
  }

  function handleDelete() {
    if (!confirm(`Remove ${submission.repoFullName}?`)) return;
    startTransition(async () => {
      const result = await withToken((token) => deleteSubmission(token, submission.id));
      if (!result.ok) alert(result.error);
    });
  }

  if (editing) {
    return (
      <li className="card">
        <SubmissionForm
          initial={{ repoUrl: submission.repoUrl, description: submission.description }}
          submitLabel="Save"
          onCancel={() => setEditing(false)}
          onSubmit={async (input) => {
            const result = await withToken((token) => updateSubmission(token, submission.id, input));
            if (result.ok) setEditing(false);
            return result;
          }}
        />
      </li>
    );
  }

  return (
    <li className="card flex gap-3">
      {submission.photoURL ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={submission.photoURL} alt="" className="h-9 w-9 shrink-0 rounded-full" />
      ) : (
        <div className="h-9 w-9 shrink-0 rounded-full bg-line" />
      )}
      <div className="min-w-0 flex-1 space-y-1">
        <a
          href={submission.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block truncate font-mono text-sm font-medium text-accent hover:underline"
        >
          {submission.repoFullName}
        </a>
        <a
          href={`https://github.com/${submission.githubUsername}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted hover:underline"
        >
          @{submission.githubUsername}
        </a>
        {submission.description && <p className="whitespace-pre-line text-sm">{submission.description}</p>}
        {isOwner && (
          <div className="flex gap-3 pt-1 text-xs">
            <button type="button" onClick={() => setEditing(true)} className="text-muted hover:text-fg">
              Edit
            </button>
            <button type="button" onClick={handleDelete} disabled={pending} className="text-muted hover:text-red-500">
              {pending ? "Removing…" : "Remove"}
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

export function Submissions({ challengeId, submissions }: { challengeId: string; submissions: Submission[] }) {
  const { user, loading, signIn } = useAuth();
  const router = useRouter();

  return (
    <section id="submissions" className="space-y-5">
      <h2 className="text-xl font-semibold">
        Community submissions <span className="font-mono text-sm text-muted">({submissions.length})</span>
      </h2>

      <div className="card">
        {loading ? null : user ? (
          <SubmissionForm
            submitLabel="Submit repository"
            onSubmit={async (input) => {
              const result = await createSubmission(await user.getIdToken(), challengeId, input);
              if (result.ok) router.refresh();
              return result;
            }}
          />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">Built something for this challenge? Share your repository.</p>
            <button type="button" onClick={() => signIn().catch(console.error)} className="btn-primary">
              Sign in with GitHub to submit
            </button>
          </div>
        )}
      </div>

      {submissions.length === 0 ? (
        <p className="text-sm text-muted">No submissions yet. Be the first.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {submissions.map((submission) => (
            <SubmissionCard key={submission.id} submission={submission} isOwner={user?.uid === submission.uid} />
          ))}
        </ul>
      )}
    </section>
  );
}
