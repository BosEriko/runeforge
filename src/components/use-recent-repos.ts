"use client";

import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { getGithubUsername } from "@/app/actions";

export interface RecentRepo {
  name: string;
  fullName: string;
  url: string;
  description: string;
  createdAt: string;
}

interface GitHubRepo {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  created_at: string;
  fork: boolean;
  private: boolean;
}

export function useRecentRepos(user: User | null, suggestedNames: string[] = []) {
  const [repos, setRepos] = useState<RecentRepo[] | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      const username = await getGithubUsername(await user.getIdToken());
      if (!username || cancelled) return;
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=created&direction=desc&per_page=100`,
        { headers: { Accept: "application/vnd.github+json" } },
      );
      if (!response.ok || cancelled) return;
      const data = (await response.json()) as GitHubRepo[];
      const suggested = new Set(suggestedNames.map((name) => name.toLowerCase()));
      const owned = data.filter((repo) => !repo.fork && !repo.private);
      setRepos(
        owned
          .filter((repo, index) => index < 5 || suggested.has(repo.name.toLowerCase()))
          .map((repo) => ({
            name: repo.name,
            fullName: repo.full_name,
            url: repo.html_url,
            description: repo.description ?? "",
            createdAt: repo.created_at,
          })),
      );
    })().catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [user, suggestedNames]);

  return user ? repos : null;
}
