import "server-only";
import type { ContributionCalendar, ContributionDay, GitHubProfile } from "./types";

interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  twitter_username: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export async function getGitHubProfile(username: string): Promise<GitHubProfile | null> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "runeforge" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers,
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600, tags: [`github-user-${username.toLowerCase()}`] },
    });
    if (!response.ok) return null;
    const user = (await response.json()) as GitHubUser;
    return {
      login: user.login,
      name: user.name || null,
      avatarUrl: user.avatar_url,
      htmlUrl: user.html_url,
      bio: user.bio || null,
      company: user.company || null,
      location: user.location || null,
      blog: user.blog || null,
      twitter: user.twitter_username || null,
      publicRepos: user.public_repos,
      followers: user.followers,
      following: user.following,
      createdAt: user.created_at,
    };
  } catch {
    return null;
  }
}

function attr(tag: string, name: string) {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

export async function getGitHubContributions(username: string, year: number | null = null): Promise<ContributionCalendar | null> {
  const range = year ? `?from=${year}-01-01&to=${year}-12-31` : "";
  try {
    const response = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions${range}`, {
      headers: { "User-Agent": "runeforge" },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 },
    });
    if (!response.ok) return null;
    const html = await response.text();

    const counts = new Map<string, number>();
    for (const [, id, label] of html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      counts.set(id, Number(label.match(/^([\d,]+) contribution/)?.[1].replace(/,/g, "") ?? 0));
    }

    const days: ContributionDay[] = [];
    for (const [tag] of html.matchAll(/<td[^>]*ContributionCalendar-day[^>]*>/g)) {
      const date = attr(tag, "data-date");
      const level = Number(attr(tag, "data-level"));
      if (!date || Number.isNaN(level)) continue;
      days.push({ date, level, count: counts.get(attr(tag, "id") ?? "") ?? 0 });
    }
    if (days.length === 0) return null;
    days.sort((a, b) => a.date.localeCompare(b.date));

    const total = html.match(/([\d,]+)\s+contributions?\s+in\s+(?:the last year|\d{4})/)?.[1];
    return { total: total ? Number(total.replace(/,/g, "")) : days.reduce((sum, day) => sum + day.count, 0), days };
  } catch {
    return null;
  }
}
