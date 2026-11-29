"use server";

import { FieldValue, type DocumentSnapshot, type Timestamp } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { checkRepoForChallenge } from "@/lib/github";
import { parseGitHubRepoUrl, submissionInputSchema } from "@/lib/schemas";
import type { ActionResult } from "@/lib/types";

class UserError extends Error {}

async function verify(idToken: string) {
  try {
    return await adminAuth().verifyIdToken(idToken);
  } catch {
    throw new UserError("Your session has expired. Please sign in again.");
  }
}

async function run(fn: () => Promise<void>): Promise<ActionResult> {
  try {
    await fn();
    return { ok: true };
  } catch (err) {
    if (err instanceof UserError) return { ok: false, error: err.message };
    console.error(err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

function parseInput(input: unknown) {
  const parsed = submissionInputSchema.safeParse(input);
  if (!parsed.success) throw new UserError("Description must be 500 characters or fewer.");
  const repo = parseGitHubRepoUrl(parsed.data.repoUrl);
  if (!repo) throw new UserError("Enter a valid GitHub repository URL, e.g. https://github.com/owner/repo.");
  return {
    description: parsed.data.description,
    repoUrl: `https://github.com/${repo.owner}/${repo.repo}`,
    repoFullName: `${repo.owner}/${repo.repo}`,
  };
}

async function verifyRepo(
  challenge: DocumentSnapshot,
  user: DocumentSnapshot,
  repoFullName: string,
) {
  const [owner, repo] = repoFullName.split("/");
  const githubId = user.get("githubId") as string | undefined;
  const opensAt = (challenge.get("publishedAt") as Timestamp | undefined)?.toDate();
  if (!githubId) throw new UserError("Your profile is missing. Please sign out and sign in again.");
  if (!opensAt) throw new UserError("This challenge isn't open yet.");
  const problem = await checkRepoForChallenge({ owner, repo, githubId, opensAt });
  if (problem) throw new UserError(problem);
}

function submissionId(challengeId: string, repoFullName: string) {
  return `${challengeId}--${repoFullName.toLowerCase().replace("/", "--")}`;
}

export async function syncProfile(idToken: string, githubAccessToken: string): Promise<ActionResult> {
  return run(async () => {
    const decoded = await verify(idToken);
    const githubIdentity = decoded.firebase.identities?.["github.com"]?.[0];
    if (!githubIdentity) throw new UserError("Please sign in with GitHub.");

    const response = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${githubAccessToken}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "runeforge",
      },
      cache: "no-store",
    });
    if (!response.ok) throw new UserError("Could not verify your GitHub account.");

    const github = (await response.json()) as { id: number; login: string; name: string | null; avatar_url: string };
    if (String(github.id) !== String(githubIdentity)) throw new UserError("GitHub account mismatch.");

    await adminDb()
      .collection("users")
      .doc(decoded.uid)
      .set(
        {
          uid: decoded.uid,
          githubId: String(github.id),
          githubUsername: github.login,
          displayName: github.name ?? decoded.name ?? null,
          photoURL: github.avatar_url ?? decoded.picture ?? null,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
  });
}

export async function createSubmission(idToken: string, challengeId: string, input: unknown): Promise<ActionResult> {
  return run(async () => {
    const { uid } = await verify(idToken);
    const fields = parseInput(input);
    const db = adminDb();

    const [challenge, user] = await Promise.all([
      db.collection("challenges").doc(challengeId).get(),
      db.collection("users").doc(uid).get(),
    ]);
    if (!challenge.exists) throw new UserError("Challenge not found.");
    if (!user.exists) throw new UserError("Your profile is missing. Please sign out and sign in again.");
    await verifyRepo(challenge, user, fields.repoFullName);

    try {
      await db
        .collection("submissions")
        .doc(submissionId(challengeId, fields.repoFullName))
        .create({
          ...fields,
          challengeId,
          uid,
          githubUsername: user.get("githubUsername"),
          displayName: user.get("displayName") ?? null,
          photoURL: user.get("photoURL") ?? null,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        });
    } catch (err) {
      if ((err as { code?: number }).code === 6) {
        throw new UserError("This repository has already been shared for this challenge.");
      }
      throw err;
    }
  });
}

export async function updateSubmission(idToken: string, id: string, input: unknown): Promise<ActionResult> {
  return run(async () => {
    const { uid } = await verify(idToken);
    const fields = parseInput(input);
    const db = adminDb();
    const ref = db.collection("submissions").doc(id);

    const existing = await ref.get();
    if (existing.exists && existing.get("uid") === uid && existing.get("repoFullName") !== fields.repoFullName) {
      const [challenge, user] = await Promise.all([
        db.collection("challenges").doc(existing.get("challengeId")).get(),
        db.collection("users").doc(uid).get(),
      ]);
      await verifyRepo(challenge, user, fields.repoFullName);
    }

    await db.runTransaction(async (tx) => {
      const current = await tx.get(ref);
      if (!current.exists) throw new UserError("That entry no longer exists.");
      if (current.get("uid") !== uid) throw new UserError("You can only edit repositories you shared.");

      const nextId = submissionId(current.get("challengeId"), fields.repoFullName);
      if (nextId === id) {
        tx.update(ref, { ...fields, updatedAt: FieldValue.serverTimestamp() });
        return;
      }

      const nextRef = db.collection("submissions").doc(nextId);
      if ((await tx.get(nextRef)).exists) {
        throw new UserError("This repository has already been shared for this challenge.");
      }
      const [sparks, comments] = await Promise.all([
        tx.get(db.collection("sparks").where("submissionId", "==", id)),
        tx.get(db.collection("comments").where("submissionId", "==", id)),
      ]);
      tx.create(nextRef, { ...current.data(), ...fields, updatedAt: FieldValue.serverTimestamp() });
      tx.delete(ref);
      for (const spark of sparks.docs) {
        tx.create(db.collection("sparks").doc(`${nextId}--${spark.get("uid")}`), { ...spark.data(), submissionId: nextId });
        tx.delete(spark.ref);
      }
      for (const comment of comments.docs) tx.update(comment.ref, { submissionId: nextId });
    });
  });
}

export async function deleteSubmission(idToken: string, id: string): Promise<ActionResult> {
  return run(async () => {
    const { uid } = await verify(idToken);
    const db = adminDb();
    const ref = db.collection("submissions").doc(id);

    await db.runTransaction(async (tx) => {
      const current = await tx.get(ref);
      if (!current.exists) return;
      if (current.get("uid") !== uid) throw new UserError("You can only remove repositories you shared.");
      const [sparks, comments] = await Promise.all([
        tx.get(db.collection("sparks").where("submissionId", "==", id)),
        tx.get(db.collection("comments").where("submissionId", "==", id)),
      ]);
      tx.delete(ref);
      for (const doc of [...sparks.docs, ...comments.docs]) tx.delete(doc.ref);
    });
  });
}

export async function getGithubUsername(idToken: string): Promise<string | null> {
  try {
    const { uid } = await verify(idToken);
    const user = await adminDb().collection("users").doc(uid).get();
    return (user.get("githubUsername") as string | undefined) ?? null;
  } catch {
    return null;
  }
}

export async function listSubmittedChallengeIds(idToken: string): Promise<string[]> {
  try {
    const { uid } = await verify(idToken);
    const snapshot = await adminDb().collection("submissions").where("uid", "==", uid).select("challengeId").get();
    return [...new Set(snapshot.docs.map((doc) => doc.get("challengeId") as string))];
  } catch {
    return [];
  }
}
