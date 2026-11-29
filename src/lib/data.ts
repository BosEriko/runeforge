import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import type { DocumentSnapshot, Timestamp } from "firebase-admin/firestore";
import { adminDb } from "./firebase-admin";
import type { Challenge, Comment, Submission, UserProfile } from "./types";

function toIso(value: Timestamp | undefined): string {
  return value ? value.toDate().toISOString() : new Date(0).toISOString();
}

export function serializeChallenge(doc: DocumentSnapshot): Challenge {
  const data = doc.data()!;
  return {
    id: doc.id,
    weekId: data.weekId,
    day: data.day,
    title: data.title,
    slug: data.slug,
    summary: data.summary,
    challenge: data.challenge ?? "",
    objectives: data.objectives ?? [],
    requirements: data.requirements ?? [],
    deliverables: data.deliverables ?? [],
    category: data.category,
    skills: data.skills ?? [],
    difficulty: data.difficulty,
    estimatedHours: data.estimatedHours,
    marketRelevance: data.marketRelevance,
    sources: data.sources ?? [],
    phases: data.phases ?? [],
    skillFocus: data.skillFocus ?? [],
    marketSignals: data.marketSignals ?? [],
    repoNames: data.repoNames ?? [],
    publishedAt: toIso(data.publishedAt),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export function serializeSubmission(doc: DocumentSnapshot): Submission {
  const data = doc.data()!;
  return {
    id: doc.id,
    challengeId: data.challengeId,
    uid: data.uid,
    githubUsername: data.githubUsername,
    displayName: data.displayName ?? null,
    photoURL: data.photoURL ?? null,
    repoUrl: data.repoUrl,
    repoFullName: data.repoFullName,
    description: data.description ?? "",
    sparkCount: data.sparkCount ?? 0,
    commentCount: data.commentCount ?? 0,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export async function listChallenges(limit = 500): Promise<Challenge[]> {
  const snapshot = await adminDb()
    .collection("challenges")
    .orderBy("publishedAt", "desc")
    .limit(limit)
    .get();
  return snapshot.docs.map(serializeChallenge);
}

export async function getChallengeById(id: string): Promise<Challenge | null> {
  const doc = await adminDb().collection("challenges").doc(id).get();
  return doc.exists ? serializeChallenge(doc) : null;
}

export async function getChallengeBySlug(slug: string): Promise<Challenge | null> {
  const snapshot = await adminDb().collection("challenges").where("slug", "==", slug).limit(1).get();
  return snapshot.empty ? null : serializeChallenge(snapshot.docs[0]);
}

export const listSubmissions = cache(async (challengeId: string): Promise<Submission[]> => {
  await connection();
  const snapshot = await adminDb().collection("submissions").where("challengeId", "==", challengeId).get();
  return snapshot.docs
    .map(serializeSubmission)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
});

export async function getUserByUsername(username: string): Promise<UserProfile | null> {
  const snapshot = await adminDb().collection("users").where("githubUsername", "==", username).limit(1).get();
  if (snapshot.empty) return null;
  const data = snapshot.docs[0].data();
  return {
    uid: data.uid,
    githubId: data.githubId,
    githubUsername: data.githubUsername,
    displayName: data.displayName ?? null,
    photoURL: data.photoURL ?? null,
  };
}

export async function listUserSubmissions(uid: string): Promise<Submission[]> {
  await connection();
  const snapshot = await adminDb().collection("submissions").where("uid", "==", uid).get();
  return snapshot.docs
    .map(serializeSubmission)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const listRecentSubmissions = cache(async (limit = 500): Promise<Submission[]> => {
  await connection();
  const snapshot = await adminDb().collection("submissions").orderBy("createdAt", "desc").limit(limit).get();
  return snapshot.docs.map(serializeSubmission);
});

export async function listComments(challengeId: string): Promise<Comment[]> {
  await connection();
  const snapshot = await adminDb().collection("comments").where("challengeId", "==", challengeId).get();
  return snapshot.docs
    .filter((doc) => !doc.get("hidden"))
    .map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        submissionId: data.submissionId,
        challengeId: data.challengeId,
        uid: data.uid,
        githubUsername: data.githubUsername,
        photoURL: data.photoURL ?? null,
        body: data.body,
        createdAt: toIso(data.createdAt),
      };
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function countFollows(uid: string): Promise<{ followers: number; following: number }> {
  await connection();
  const follows = adminDb().collection("follows");
  const [followers, following] = await Promise.all([
    follows.where("followeeUid", "==", uid).count().get(),
    follows.where("followerUid", "==", uid).count().get(),
  ]);
  return { followers: followers.data().count, following: following.data().count };
}
