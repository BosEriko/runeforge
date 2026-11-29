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

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "runeforge" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

async function githubGet(path: string) {
  return fetch(`https://api.github.com${path}`, { headers: githubHeaders(), cache: "no-store", signal: AbortSignal.timeout(8000) });
}

const BUSY = "GitHub is busy right now, so we couldn't check your repository. Try again in a minute.";

function opensLabel(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

export async function checkRepoForChallenge({
  owner,
  repo,
  githubId,
  opensAt,
}: {
  owner: string;
  repo: string;
  githubId: string;
  opensAt: Date;
}): Promise<string | null> {
  const path = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  let response: Response;
  try {
    response = await githubGet(path);
  } catch {
    return BUSY;
  }
  if (response.status === 404) return "We couldn't find that repository. Make sure it exists and is public.";
  if (!response.ok) return BUSY;

  const data = (await response.json()) as { private: boolean; fork: boolean; created_at: string; owner: { id: number } };
  if (data.private) return "That repository is private. Make it public so others can see it.";
  if (String(data.owner.id) !== githubId) return "You can only submit repositories on your own GitHub account.";
  if (data.fork) return "Forks can't be submitted. Create a new repository for this challenge.";
  if (new Date(data.created_at) < opensAt) {
    return `That repository was created before this challenge opened on ${opensLabel(opensAt)}. Start a new repository for it.`;
  }

  try {
    response = await githubGet(`${path}/commits?${new URLSearchParams({ since: opensAt.toISOString(), per_page: "1" })}`);
  } catch {
    return BUSY;
  }
  if (response.status === 409) return "That repository is empty. Push your work first, then submit it.";
  if (!response.ok) return BUSY;
  const commits = (await response.json()) as unknown[];
  if (commits.length === 0) return `Push at least one commit made after ${opensLabel(opensAt)}, then submit it.`;
  return null;
}
