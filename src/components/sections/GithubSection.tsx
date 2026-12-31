"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowsClockwise, ArrowUpRight, Check, Copy, Star } from "@phosphor-icons/react";
import type { GitHubPayload } from "@/app/api/github/route";
import { AnimateNumber } from "@/components/motion/AnimateNumber";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { PROFILE } from "@/data/portfolio";
import { SectionCompanion3D } from "@/components/motion/SectionCompanion3D";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import ActivityTerrain from "@/components/kokonutui/activity-terrain";
import { playSfx } from "@/lib/sfx";

const REPO_DESCRIPTIONS: Record<string, string> = {
  story_editor: "Reusable Flutter package for story creation, text overlays, and Matrix4 gestures.",
  wallzify: "Performance-focused Flutter wallpaper app with cached grid browsing.",
  onlinedekhovendor_ios_flutter: "Production Flutter vendor mobile client built for OnlineDekho.",
  matrix_gesture_detector: "Dart gesture detector mapping pan, zoom, and rotation to Matrix4.",
  excez_print_django: "Django backend powering printing orders, uploads, and booking workflows.",
  "personalised-learning-system": "Python backend for adaptive learning paths and recommendation logic.",
  "demo-ansaroud": "Web storefront and catalog experience for AnsarOud perfumery.",
  "demo-ansaroud-api": "REST API serving AnsarOud product catalogs and discovery bundles.",
  scarveskingdom: "Full-stack e-commerce storefront for apparel and catalog management.",
};

const LANG_HEX: Record<string, number> = {
  All: 0xe03a33,
  Dart: 0x38bdf8,
  Python: 0xfbbf24,
  TypeScript: 0x60a5fa,
  JavaScript: 0xfacc15,
  PHP: 0xa78bfa,
};

interface GithubSectionProps {
  theme?: "dark" | "light";
}

export function GithubSection({ theme = "dark" }: GithubSectionProps) {
  const [data, setData] = useState<GitHubPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLang, setSelectedLang] = useState<string>("All");
  const [copiedRepo, setCopiedRepo] = useState<string | null>(null);
  const [ghPulse, setGhPulse] = useState(0);

  const loadGithub = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch("/api/github", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as GitHubPayload;
        setData(json);
      }
    } catch {
      // Retain existing state if network request fails
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadGithub(false);
  }, [loadGithub]);

  const handleCopyClone = async (repoName: string) => {
    playSfx("snap");
    const cmd = `git clone git@github.com:${PROFILE.githubUsername}/${repoName}.git`;
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Ignore clipboard denial
    }
    setCopiedRepo(repoName);
    setTimeout(() => setCopiedRepo(null), 1800);
  };

  const repos = data?.repos ?? [];
  const filteredRepos =
    selectedLang === "All"
      ? repos
      : repos.filter((r) => (r.language || "Other") === selectedLang);

  const languages = data?.languages ?? [];
  const totalLangRepos = languages.reduce((acc, l) => acc + l.count, 0) || 1;
  const activeDaysCount = data?.contributions?.days
    ? data.contributions.days.filter((d) => d > 0).length
    : 0;

  return (
    <section className="relative flex w-full flex-col justify-center overflow-x-clip lg:h-full">
      <div className="relative mx-auto flex w-full max-w-[1320px] flex-col justify-center lg:h-full">
      <div className="relative z-20 w-full px-4 py-2 sm:px-6 lg:px-12">
      <div className="flex flex-col items-start justify-between gap-2 lg:flex-row lg:items-center lg:pr-[290px]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
          <div>
            <ShadowText
              as="h2"
              reach={0.48}
              className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
            >
              GitHub &amp; Open Source
            </ShadowText>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)] sm:text-sm">
              Synced via server-side public GitHub API for{" "}
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[var(--accent-ink)] hover:underline"
              >
                @{PROFILE.githubUsername}
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] text-[var(--text-secondary)]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  data?.source === "live"
                    ? "bg-[var(--status-ok)]"
                    : "bg-[var(--status-warn)]"
                }`}
              />
              <span>
                {loading
                  ? "Connecting..."
                  : data?.source === "live"
                    ? "Live Sync"
                    : "Cached"}
              </span>
            </span>

            <button
              type="button"
              onClick={() => {
                playSfx("click");
                setGhPulse((p) => p + 1);
                loadGithub(true);
              }}
              disabled={refreshing}
              aria-label="Refresh live GitHub data"
              className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 font-mono text-[11px] text-[var(--text-primary)] hover:border-[var(--accent-ink)] disabled:opacity-50"
            >
              <ArrowsClockwise size={12} />
              <span>{refreshing ? "Syncing" : "Refresh"}</span>
            </button>
          </div>
        </div>

        <div className="hidden" />
      </div>

      <div className="relative mt-3 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:pr-[290px]">
        {/* Left Live Telemetry & Language Breakdown */}
        <div className="relative overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-4">
          <Image
            src="/images/projects/story-showcase-flow.webp"
            alt="Storia SDK timeline and insights screens preview"
            fill
            sizes="(max-width: 1024px) 92vw, 320px"
            className="pointer-events-none object-cover object-center opacity-[0.1]"
          />
          <div className="relative z-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                52w Contribs
              </span>
              <div className="mt-0.5 font-display text-2xl font-bold text-[var(--accent-ink)]">
                {loading ? "—" : <AnimateNumber value={data?.contributions?.total ?? 0} />}
              </div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                Active Days
              </span>
              <div className="mt-0.5 font-display text-2xl font-bold text-[var(--text-primary)]">
                {loading ? "—" : <AnimateNumber value={activeDaysCount} />}
              </div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                Repos
              </span>
              <div className="mt-0.5 font-display text-2xl font-bold text-[var(--text-primary)]">
                {loading ? "—" : <AnimateNumber value={data?.profile.publicRepos ?? 0} />}
              </div>
            </div>
          </div>

          {/* Language Composition Bar & Filter */}
          <div className="mt-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
              {languages.map((lang, idx) => {
                const widthPct = Math.max(8, Math.round((lang.count / totalLangRepos) * 100));
                const tone =
                  idx === 0
                    ? "var(--accent-primary)"
                    : idx === 1
                      ? "var(--status-ok)"
                      : idx === 2
                        ? "var(--text-secondary)"
                        : "var(--border-strong)";
                return (
                  <div
                    key={lang.name}
                    style={{ width: `${widthPct}%`, backgroundColor: tone }}
                    title={`${lang.name}: ${lang.count} repos`}
                  />
                );
              })}
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1">
              {loading ? (
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  Loading…
                </span>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setGhPulse((p) => p + 1);
                      setSelectedLang("All");
                    }}
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                      selectedLang === "All"
                        ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    All ({repos.length})
                  </button>
                  {languages.map((lang) => (
                    <button
                      key={lang.name}
                      type="button"
                      onClick={() => {
                        playSfx("click");
                        setGhPulse((p) => p + 1);
                        setSelectedLang(lang.name);
                      }}
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                        selectedLang === lang.name
                          ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {lang.name} ({lang.count})
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Recent Public Events */}
          <div className="mt-3 space-y-1.5">
            {(data?.recentActivity ?? []).length === 0 ? (
              <div className="font-mono text-[11px] text-[var(--text-muted)]">
                No recent public events recorded.
              </div>
            ) : (
              data?.recentActivity.slice(0, 2).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-[10px]"
                >
                  <span className="truncate text-[var(--text-primary)]">
                    {ev.type.replace("Event", "")} · {ev.repoName}
                  </span>
                  <span className="shrink-0 text-[var(--text-muted)]">
                    {ev.createdAt.slice(0, 10)}
                  </span>
                </div>
              ))
            )}
          </div>
          </div>
        </div>

        {/* Right Live Public Repository Cards (3×2 compact grid) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
          {filteredRepos.map((repo) => {
            const isCopied = copiedRepo === repo.name;
            return (
              <SpotlightCard
                key={repo.name}
                className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
              >
                <article className="flex h-full flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-w-0 items-center gap-1 font-mono text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-ink)]"
                      >
                        <span className="min-w-0 truncate">{repo.name}</span>
                        <ArrowUpRight size={12} className="shrink-0" />
                      </a>
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-ink)]">
                        <Star size={10} weight="fill" />
                        <span>{repo.stars}</span>
                      </span>
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
                      {repo.description ||
                        REPO_DESCRIPTIONS[repo.name] ||
                        `Open-source ${repo.language || "software"} project.`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      {repo.language || "Dart"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyClone(repo.name)}
                      aria-label={`Copy SSH clone command for ${repo.name}`}
                      className="inline-flex items-center gap-1 rounded-[7px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                    >
                      {isCopied ? (
                        <>
                          <Check size={11} className="text-[var(--status-ok)]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={11} />
                          <span>SSH</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              </SpotlightCard>
            );
          })}
        </div>
      </div>

      {/* Full-width 52-week interactive Kokonut UI Activity Terrain synced with live GitHub contributions */}
      <div className="mt-3.5">
        <ActivityTerrain
          data={data?.contributions?.days}
          endDate={data?.contributions?.endDate}
          title={
            data?.contributions?.source === "live"
              ? `GitHub Contribution Terrain · @${PROFILE.githubUsername}`
              : `Contribution Terrain (syncing @${PROFILE.githubUsername})`
          }
          theme={theme}
          defaultFlat={false}
          onViewChange={() => playSfx("click")}
        />
      </div>
      </div>

      {/* Desktop full-bleed Commit Builder 3D companion anchored inside max-w container */}
      <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-4 lg:z-10 lg:h-full lg:w-[340px]">
        <SectionCompanion3D
          mode="github"
          theme={theme}
          seated
          screenYFrac={0.34}
          actionTrigger={ghPulse}
          accentHex={LANG_HEX[selectedLang] ?? 0x34d399}
          ariaLabel={`Commit Builder 3D character seated holding GitHub mark with open boxes, laptop, phone, and monitor for ${selectedLang}`}
          className="h-full w-full"
        />
      </div>
      </div>
    </section>
  );
}
