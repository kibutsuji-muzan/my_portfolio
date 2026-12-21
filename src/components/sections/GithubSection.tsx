"use client";

import { useCallback, useEffect, useState } from "react";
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
    <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
      <div className="max-w-[54ch]">
        <ShadowText
          as="h2"
          reach={0.48}
          className="font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          GitHub &amp; Open Source
        </ShadowText>
        <p className="mt-2.5 text-base text-[var(--text-secondary)]">
          Synced via server-side public GitHub API for{" "}
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-sm text-[var(--accent-ink)] hover:underline"
          >
            @{PROFILE.githubUsername}
          </a>
          .
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono text-xs text-[var(--text-secondary)]">
            <span
              className={`h-2 w-2 rounded-full ${
                data?.source === "live"
                  ? "bg-[var(--status-ok)]"
                  : "bg-[var(--status-warn)]"
              }`}
            />
            <span>
              {loading
                ? "Connecting..."
                : data?.source === "live"
                  ? "Live GitHub Sync"
                  : "Cached Snapshot"}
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
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--accent-ink)] disabled:opacity-50"
          >
            <ArrowsClockwise size={13} />
            <span>{refreshing ? "Syncing" : "Refresh"}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 flex justify-center lg:hidden">
        <SectionCompanion3D
          mode="github"
          theme={theme}
          seated
          actionTrigger={ghPulse}
          accentHex={LANG_HEX[selectedLang] ?? 0x34d399}
          ariaLabel={`Commit Builder 3D character holding GitHub mark with open boxes, laptop, phone, and monitor for ${selectedLang}`}
          className="h-[230px] w-[320px]"
        />
      </div>

      <div className="relative mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-12">
        {/* Seated GitHub Octocat shield carrier perched on top of right-hand repo grid */}
        <div className="pointer-events-none hidden lg:block lg:absolute lg:-top-[230px] lg:right-2 lg:z-20">
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[60px] left-1/2 h-2 w-28 -translate-x-1/2 rounded-full bg-black/18 blur-[3px]" />
          <SectionCompanion3D
            mode="github"
            theme={theme}
            seated
            actionTrigger={ghPulse}
            accentHex={LANG_HEX[selectedLang] ?? 0x34d399}
            ariaLabel={`Commit Builder 3D character seated holding GitHub mark with open boxes, laptop, phone, and monitor for ${selectedLang}`}
            className="h-[295px] w-[420px]"
          />
        </div>
        {/* Left Live Telemetry & Language Breakdown */}
        <div className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 lg:col-span-5">
          <div className="flex flex-wrap items-baseline justify-between gap-6 border-b border-[var(--border-subtle)] pb-5">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Contributions (52w)
              </span>
              <div className="mt-1 font-display text-3xl font-bold text-[var(--accent-ink)]">
                {loading ? "—" : <AnimateNumber value={data?.contributions?.total ?? 0} />}
              </div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Active Days
              </span>
              <div className="mt-1 font-display text-3xl font-bold text-[var(--text-primary)]">
                {loading ? "—" : <AnimateNumber value={activeDaysCount} />}
              </div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Public Repos
              </span>
              <div className="mt-1 font-display text-3xl font-bold text-[var(--text-primary)]">
                {loading ? "—" : <AnimateNumber value={data?.profile.publicRepos ?? 0} />}
              </div>
            </div>
          </div>

          {/* Language Composition Bar & Filter */}
          <div className="mt-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center justify-between font-mono text-xs text-[var(--text-secondary)]">
              <span>Repository Languages</span>
              <span>Click to filter</span>
            </div>

            <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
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

            <div className="mt-4 flex flex-wrap gap-1.5">
              {loading ? (
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  Loading language breakdown…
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
                    className={`rounded-full px-3 py-1 font-mono text-[11px] ${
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
                      className={`rounded-full px-3 py-1 font-mono text-[11px] ${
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
          <div className="mt-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="font-mono text-xs text-[var(--text-secondary)]">
              Recent Public Activity
            </div>
            <div className="mt-3 space-y-2">
              {(data?.recentActivity ?? []).length === 0 ? (
                <div className="font-mono text-xs text-[var(--text-muted)]">
                  No recent public events recorded.
                </div>
              ) : (
                data?.recentActivity.slice(0, 3).map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-[11px]"
                  >
                    <span className="truncate text-[var(--text-primary)]">
                      {ev.type.replace("Event", "")} on {ev.repoName}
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

        {/* Right Live Public Repository Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {filteredRepos.map((repo) => {
            const isCopied = copiedRepo === repo.name;
            return (
              <SpotlightCard
                key={repo.name}
                className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <article className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-ink)]"
                      >
                        <span className="min-w-0 break-words [overflow-wrap:anywhere]">{repo.name.replaceAll("_", "_\u200B")}</span>
                        <ArrowUpRight size={13} className="shrink-0" />
                      </a>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-ink)]">
                        <Star size={11} weight="fill" />
                        <span>{repo.stars}</span>
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                      {repo.description ||
                        REPO_DESCRIPTIONS[repo.name] ||
                        `Open-source ${repo.language || "software"} project.`}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {repo.language || "Dart / Multi"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyClone(repo.name)}
                      aria-label={`Copy SSH clone command for ${repo.name}`}
                      className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                    >
                      {isCopied ? (
                        <>
                          <Check size={12} className="text-[var(--status-ok)]" />
                          <span>SSH Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Clone SSH</span>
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
      <div className="mt-6">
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
    </section>
  );
}
