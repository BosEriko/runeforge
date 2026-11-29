"use server";

import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { listChallenges, serializeSubmission } from "@/lib/data";
import { toFeed } from "@/lib/social";
import type { FeedItem } from "@/lib/types";

const HIDE_AFTER_REPORTS = 3;
const COMMENT_COOLDOWN_MS = 15_000;

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

class UserError extends Error {}

async function verify(idToken: string) {
  try {
    return await adminAuth().verifyIdToken(idToken);
  } catch {
    throw new UserError("Your session has expired. Please sign in again.");
  }
}

async function run<T extends object>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, ...(await fn()) };
  } catch (err) {
    if (err instanceof UserError) return { ok: false, error: err.message };
    console.error(err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

export async function toggleSpark(idToken: string, submissionId: string): Promise<Result<{ sparked: boolean; count: number }>> {
  return run(async () => {
    const { uid } = await verify(idToken);
    const db = adminDb();
    const submissionRef = db.collection("submissions").doc(submissionId);
    const sparkRef = db.collection("sparks").doc(`${submissionId}--${uid}`);
    return db.runTransaction(async (tx) => {
      const [submission, spark] = await Promise.all([tx.get(submissionRef), tx.get(sparkRef)]);
      if (!submission.exists) throw new UserError("That entry no longer exists.");
      if (submission.get("uid") === uid) throw new UserError("You can't spark your own work.");
      const count = (submission.get("sparkCount") as number | undefined) ?? 0;
      if (spark.exists) {
        tx.delete(sparkRef);
        tx.update(submissionRef, { sparkCount: FieldValue.increment(-1) });
        return { sparked: false, count: Math.max(count - 1, 0) };
      }
      tx.create(sparkRef, {
        submissionId,
        challengeId: submission.get("challengeId"),
        uid,
        ownerUid: submission.get("uid"),
        createdAt: FieldValue.serverTimestamp(),
      });
      tx.update(submissionRef, { sparkCount: FieldValue.increment(1) });
      return { sparked: true, count: count + 1 };
    });
  });
}

export async function listMySparks(idToken: string, submissionIds: string[]): Promise<string[]> {
  try {
    const { uid } = await verify(idToken);
    if (submissionIds.length === 0) return [];
    const db = adminDb();
    const docs = await db.getAll(...submissionIds.slice(0, 300).map((id) => db.collection("sparks").doc(`${id}--${uid}`)));
    return docs.filter((doc) => doc.exists).map((doc) => doc.get("submissionId") as string);
  } catch {
    return [];
  }
}

export async function toggleFollow(idToken: string, targetUid: string): Promise<Result<{ following: boolean }>> {
  return run(async () => {
    const { uid } = await verify(idToken);
    if (uid === targetUid) throw new UserError("You can't follow yourself.");
    const db = adminDb();
    const ref = db.collection("follows").doc(`${uid}--${targetUid}`);
    return db.runTransaction(async (tx) => {
      const [current, target] = await Promise.all([tx.get(ref), tx.get(db.collection("users").doc(targetUid))]);
      if (!target.exists) throw new UserError("That profile no longer exists.");
      if (current.exists) {
        tx.delete(ref);
        return { following: false };
      }
      tx.create(ref, { followerUid: uid, followeeUid: targetUid, createdAt: FieldValue.serverTimestamp() });
      return { following: true };
    });
  });
}

export async function isFollowing(idToken: string, targetUid: string): Promise<boolean> {
  try {
    const { uid } = await verify(idToken);
    return (await adminDb().collection("follows").doc(`${uid}--${targetUid}`).get()).exists;
  } catch {
    return false;
  }
}

export async function listFollowingFeed(idToken: string): Promise<{ following: number; items: FeedItem[] }> {
  try {
    const { uid } = await verify(idToken);
    const db = adminDb();
    const follows = await db.collection("follows").where("followerUid", "==", uid).get();
    const followees = follows.docs.map((doc) => doc.get("followeeUid") as string);
    if (followees.length === 0) return { following: 0, items: [] };
    const chunks: string[][] = [];
    for (let i = 0; i < followees.length; i += 30) chunks.push(followees.slice(i, i + 30));
    const [snapshots, challenges] = await Promise.all([
      Promise.all(chunks.map((chunk) => db.collection("submissions").where("uid", "in", chunk).get())),
      listChallenges(),
    ]);
    const submissions = snapshots
      .flatMap((snapshot) => snapshot.docs.map(serializeSubmission))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { following: followees.length, items: toFeed(submissions, new Map(challenges.map((c) => [c.id, c])), 12) };
  } catch {
    return { following: 0, items: [] };
  }
}

const commentSchema = z.string().trim().min(1, "Write something first.").max(1000, "Comments must be 1,000 characters or fewer.");

export async function addComment(idToken: string, submissionId: string, body: unknown): Promise<Result> {
  return run(async () => {
    const { uid } = await verify(idToken);
    const parsed = commentSchema.safeParse(body);
    if (!parsed.success) throw new UserError(parsed.error.issues[0].message);
    const db = adminDb();
    const submissionRef = db.collection("submissions").doc(submissionId);
    const userRef = db.collection("users").doc(uid);
    await db.runTransaction(async (tx) => {
      const [submission, user] = await Promise.all([tx.get(submissionRef), tx.get(userRef)]);
      if (!submission.exists) throw new UserError("That entry no longer exists.");
      if (!user.exists) throw new UserError("Your profile is missing. Please sign out and sign in again.");
      const last = user.get("lastCommentAt")?.toMillis?.() as number | undefined;
      if (last && Date.now() - last < COMMENT_COOLDOWN_MS) throw new UserError("You're commenting too fast. Wait a few seconds.");
      tx.create(db.collection("comments").doc(), {
        submissionId,
        challengeId: submission.get("challengeId"),
        uid,
        githubUsername: user.get("githubUsername"),
        photoURL: user.get("photoURL") ?? null,
        body: parsed.data,
        hidden: false,
        reportCount: 0,
        createdAt: FieldValue.serverTimestamp(),
      });
      tx.update(submissionRef, { commentCount: FieldValue.increment(1) });
      tx.update(userRef, { lastCommentAt: FieldValue.serverTimestamp() });
    });
    return {};
  });
}

export async function deleteComment(idToken: string, commentId: string): Promise<Result> {
  return run(async () => {
    const { uid } = await verify(idToken);
    const db = adminDb();
    const ref = db.collection("comments").doc(commentId);
    await db.runTransaction(async (tx) => {
      const comment = await tx.get(ref);
      if (!comment.exists) return;
      const submissionRef = db.collection("submissions").doc(comment.get("submissionId"));
      const submission = await tx.get(submissionRef);
      const allowed = comment.get("uid") === uid || submission.get("uid") === uid;
      if (!allowed) throw new UserError("You can only remove your own comments, or comments on your work.");
      tx.delete(ref);
      if (submission.exists && !comment.get("hidden")) tx.update(submissionRef, { commentCount: FieldValue.increment(-1) });
    });
    return {};
  });
}

export async function reportComment(idToken: string, commentId: string): Promise<Result> {
  return run(async () => {
    const { uid } = await verify(idToken);
    const db = adminDb();
    const ref = db.collection("comments").doc(commentId);
    const reportRef = db.collection("reports").doc(`${commentId}--${uid}`);
    await db.runTransaction(async (tx) => {
      const [comment, report] = await Promise.all([tx.get(ref), tx.get(reportRef)]);
      if (!comment.exists) return;
      if (comment.get("uid") === uid) throw new UserError("You can't report your own comment.");
      if (report.exists) return;
      const reports = ((comment.get("reportCount") as number | undefined) ?? 0) + 1;
      const hide = reports >= HIDE_AFTER_REPORTS && !comment.get("hidden");
      tx.create(reportRef, { commentId, uid, createdAt: FieldValue.serverTimestamp() });
      tx.update(ref, { reportCount: reports, ...(hide && { hidden: true }) });
      if (hide) tx.update(db.collection("submissions").doc(comment.get("submissionId")), { commentCount: FieldValue.increment(-1) });
    });
    return {};
  });
}
