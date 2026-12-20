import { NextResponse } from "next/server";

const GITHUB_USERNAME = "kibutsuji-muzan";

export interface GitHubRepoDTO {
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  htmlUrl: string;
  updatedAt: string;
}

export interface GitHubEventDTO {
  id: string;
  type: string;
  repoName: string;
  createdAt: string;
}

export interface GitHubContributionsDTO {
  endDate: string;
  days: number[];
  total: number;
  source: "live" | "fallback";
  includesPrivate?: boolean;
}

export interface GitHubPayload {
  source: "live" | "fallback";
  fetchedAt: string;
  profile: {
    login: string;
    name: string;
    publicRepos: number;
    followers: number;
    following: number;
    htmlUrl: string;
    createdAt: string;
  };
  totalStars: number;
  languages: { name: string; count: number }[];
  repos: GitHubRepoDTO[];
  recentActivity: GitHubEventDTO[];
  contributions: GitHubContributionsDTO;
}

function emptyContributions(): GitHubContributionsDTO {
  const today = new Date().toISOString().slice(0, 10);
  return {
    endDate: today,
    days: Array(364).fill(0),
    total: 0,
    source: "fallback",
    includesPrivate: false,
  };
}

/**
 * Uses server-only GITHUB_TOKEN via GraphQL to return aggregate daily counts
 * INCLUDING private repository contributions (zero private repo names or code exposed).
 */
async function fetchGraphQLContributions(
  token: string
): Promise<GitHubContributionsDTO | null> {
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "kaifi-ansari-portfolio",
      },
      body: JSON.stringify({
        query: `query($login: String!) {
          user(login: $login) {
            contributionsCollection {
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                  }
                }
              }
            }
          }
        }`,
        variables: { login: GITHUB_USERNAME },
      }),
      signal: AbortSignal.timeout(5500),
      next: { revalidate: 1800 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: {
        user?: {
          contributionsCollection?: {
            contributionCalendar?: {
              totalContributions?: number;
              weeks?: Array<{
                contributionDays?: Array<{
                  date?: string;
                  contributionCount?: number;
                }>;
              }>;
            };
          };
        };
      };
    };
    const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
    if (!cal?.weeks?.length) return null;

    const flat = cal.weeks
      .flatMap((w) => w.contributionDays ?? [])
      .filter((d) => typeof d.date === "string")
      .map((d) => ({
        date: String(d.date),
        count: Math.max(0, Number(d.contributionCount) || 0),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    if (flat.length === 0) return null;
    const sliced = flat.slice(-364);
    const total = sliced.reduce((sum, r) => sum + r.count, 0);
    return {
      endDate: sliced[sliced.length - 1].date,
      days: sliced.map((r) => r.count),
      total,
      source: "live",
      includesPrivate: true,
    };
  } catch {
    return null;
  }
}

function parseGitHubContributionsHtml(html: string): GitHubContributionsDTO | null {
  const idToDate = new Map<string, string>();
  const tdRegex = /<td[^>]+>/g;
  for (const match of html.matchAll(tdRegex)) {
    const tag = match[0];
    const idMatch = tag.match(/id="(contribution-day-component-\d+-\d+)"/);
    const dateMatch = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/);
    if (idMatch && dateMatch) {
      idToDate.set(idMatch[1], dateMatch[1]);
    }
  }
  if (idToDate.size < 300) return null;

  const idToCount = new Map<string, number>();
  const tipRegex = /for="(contribution-day-component-\d+-\d+)"[^>]*>([^<]+)</g;
  for (const match of html.matchAll(tipRegex)) {
    const cid = match[1];
    const text = match[2].trim();
    const numMatch = text.match(/^(\d+)\s+contribution/);
    idToCount.set(cid, numMatch ? Number.parseInt(numMatch[1], 10) : 0);
  }

  const rows = Array.from(idToDate.entries())
    .map(([cid, date]) => ({ date, count: idToCount.get(cid) ?? 0 }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (rows.length === 0) return null;
  const sliced = rows.slice(-364);
  const total = sliced.reduce((sum, r) => sum + r.count, 0);
  return {
    endDate: sliced[sliced.length - 1].date,
    days: sliced.map((r) => r.count),
    total,
    source: "live",
    includesPrivate: false,
  };
}

const FALLBACK_DATA: GitHubPayload = {
  source: "fallback",
  fetchedAt: "2026-12-17T00:00:00Z",
  profile: {
    login: GITHUB_USERNAME,
    name: "Mohammad Kaifi",
    publicRepos: 16,
    followers: 1,
    following: 0,
    htmlUrl: `https://github.com/${GITHUB_USERNAME}`,
    createdAt: "2020-03-26T10:52:32Z",
  },
  totalStars: 3,
  languages: [
    { name: "Dart", count: 4 },
    { name: "Python", count: 3 },
    { name: "JavaScript", count: 2 },
    { name: "PHP", count: 2 },
    { name: "CSS", count: 2 },
    { name: "HTML", count: 1 },
  ],
  repos: [
    {
      name: "story_editor",
      description: "Reusable Flutter package for story creation and media editing.",
      stars: 1,
      forks: 0,
      language: "Dart",
      htmlUrl: `https://github.com/${GITHUB_USERNAME}/story_editor`,
      updatedAt: "2025-01-01T00:00:00Z",
    },
    {
      name: "wallzify",
      description: "Flutter wallpaper application focused on performance and smooth browsing.",
      stars: 1,
      forks: 0,
      language: "Dart",
      htmlUrl: `https://github.com/${GITHUB_USERNAME}/wallzify`,
      updatedAt: "2025-01-01T00:00:00Z",
    },
    {
      name: "onlinedekhovendor_ios_flutter",
      description: "Production Flutter vendor mobile application for OnlineDekho.",
      stars: 1,
      forks: 0,
      language: "Dart",
      htmlUrl: `https://github.com/${GITHUB_USERNAME}/onlinedekhovendor_ios_flutter`,
      updatedAt: "2025-01-01T00:00:00Z",
    },
    {
      name: "matrix_gesture_detector",
      description: "A gesture detector mapping translation/rotation/scale gestures to a Matrix4 object.",
      stars: 0,
      forks: 0,
      language: "Dart",
      htmlUrl: `https://github.com/${GITHUB_USERNAME}/matrix_gesture_detector`,
      updatedAt: "2025-01-01T00:00:00Z",
    },
    {
      name: "excez_print_django",
      description: "Django backend and booking workflows for ExizPrint printing services.",
      stars: 0,
      forks: 0,
      language: "HTML",
      htmlUrl: `https://github.com/${GITHUB_USERNAME}/excez_print_django`,
      updatedAt: "2025-01-01T00:00:00Z",
    },
    {
      name: "personalised-learning-system",
      description: "Python-based adaptive learning system backend and matching workflows.",
      stars: 0,
      forks: 0,
      language: "Python",
      htmlUrl: `https://github.com/${GITHUB_USERNAME}/personalised-learning-system`,
      updatedAt: "2025-01-01T00:00:00Z",
    },
  ],
  recentActivity: [
    {
      id: "fallback-1",
      type: "WatchEvent",
      repoName: "walidboulanouar/freefall",
      createdAt: "2026-12-15T21:12:54Z",
    },
  ],
  contributions: emptyContributions(),
};

function buildHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "kaifi-ansari-portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  // Optional server-only token; never exposed to browser
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function isSafeHttpsUrl(url: unknown): url is string {
  return typeof url === "string" && url.startsWith("https://github.com/");
}

export async function GET() {
  const headers = buildHeaders();

  try {
    const token = process.env.GITHUB_TOKEN?.trim();
    const contribPromise = token
      ? fetchGraphQLContributions(token).then(async (gql) => {
          if (gql) return gql;
          const r = await fetch(`https://github.com/users/${GITHUB_USERNAME}/contributions`, {
            headers: { "User-Agent": "kaifi-ansari-portfolio", Accept: "text/html" },
            signal: AbortSignal.timeout(5500),
            next: { revalidate: 1800 },
          }).catch(() => null);
          return r && r.ok
            ? parseGitHubContributionsHtml(await r.text()) ?? emptyContributions()
            : emptyContributions();
        })
      : fetch(`https://github.com/users/${GITHUB_USERNAME}/contributions`, {
          headers: { "User-Agent": "kaifi-ansari-portfolio", Accept: "text/html" },
          signal: AbortSignal.timeout(5500),
          cache: "no-store",
        })
          .then(async (r) =>
            r.ok
              ? parseGitHubContributionsHtml(await r.text()) ?? emptyContributions()
              : emptyContributions()
          )
          .catch(() => emptyContributions());

    const [userRes, reposRes, eventsRes, contributions] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers,
        signal: AbortSignal.timeout(5500),
        next: { revalidate: 1800 },
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30&type=owner`,
        {
          headers,
          signal: AbortSignal.timeout(5500),
          next: { revalidate: 1800 },
        }
      ),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=10`,
        {
          headers,
          signal: AbortSignal.timeout(5500),
          next: { revalidate: 1800 },
        }
      ),
      contribPromise,
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return NextResponse.json(
        { ...FALLBACK_DATA, contributions },
        {
          status: 200,
          headers: {
            "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
            "X-Content-Type-Options": "nosniff",
          },
        }
      );
    }

    const userRaw = (await userRes.json()) as Record<string, unknown>;
    const reposRaw = (await reposRes.json()) as Array<Record<string, unknown>>;
    const eventsRaw = eventsRes.ok
      ? ((await eventsRes.json()) as Array<Record<string, unknown>>)
      : [];

    const safeRepos: GitHubRepoDTO[] = Array.isArray(reposRaw)
      ? reposRaw
          .filter(
            (r) =>
              r &&
              r.private === false &&
              typeof r.name === "string" &&
              isSafeHttpsUrl(r.html_url)
          )
          .map((r) => ({
            name: String(r.name),
            description:
              typeof r.description === "string" ? r.description : null,
            stars: Number(r.stargazers_count) || 0,
            forks: Number(r.forks_count) || 0,
            language: typeof r.language === "string" ? r.language : null,
            htmlUrl: String(r.html_url),
            updatedAt:
              typeof r.updated_at === "string"
                ? r.updated_at
                : new Date().toISOString(),
          }))
      : FALLBACK_DATA.repos;

    const langCounts = new Map<string, number>();
    let totalStars = 0;
    for (const repo of safeRepos) {
      totalStars += repo.stars;
      if (repo.language) {
        langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + 1);
      }
    }

    const languages = Array.from(langCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Prioritize starred and featured repos for display
    const sortedRepos = [...safeRepos]
      .sort((a, b) => b.stars - a.stars || b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 6);

    const recentActivity: GitHubEventDTO[] = Array.isArray(eventsRaw)
      ? eventsRaw
          .filter((ev) => ev && typeof ev.id === "string" && typeof ev.type === "string")
          .slice(0, 5)
          .map((ev) => ({
            id: String(ev.id),
            type: String(ev.type),
            repoName:
              ev.repo &&
              typeof (ev.repo as Record<string, unknown>).name === "string"
                ? String((ev.repo as Record<string, unknown>).name)
                : GITHUB_USERNAME,
            createdAt:
              typeof ev.created_at === "string"
                ? ev.created_at
                : new Date().toISOString(),
          }))
      : [];

    const payload: GitHubPayload = {
      source: "live",
      fetchedAt: new Date().toISOString(),
      profile: {
        login: GITHUB_USERNAME,
        name:
          typeof userRaw.name === "string" ? userRaw.name : "Mohammad Kaifi",
        publicRepos: Number(userRaw.public_repos) || safeRepos.length,
        followers: Number(userRaw.followers) || 0,
        following: Number(userRaw.following) || 0,
        htmlUrl: isSafeHttpsUrl(userRaw.html_url)
          ? userRaw.html_url
          : `https://github.com/${GITHUB_USERNAME}`,
        createdAt:
          typeof userRaw.created_at === "string"
            ? userRaw.created_at
            : "2020-03-26T10:52:32Z",
      },
      totalStars,
      languages,
      repos: sortedRepos,
      recentActivity,
      contributions,
    };

    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(FALLBACK_DATA, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
}
