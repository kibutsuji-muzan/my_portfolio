"use client";

import { useMemo, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { SectionCompanion3D } from "@/components/motion/SectionCompanion3D";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import CardStack, { type DeckCard } from "@/components/kokonutui/card-stack";
import { ACHIEVEMENTS_DECK, VERIFIED_MILESTONES } from "@/data/portfolio";
import { playSfx } from "@/lib/sfx";

interface AchievementsSectionProps {
  theme?: "dark" | "light";
}

/* Creative Stageshow-grade interactive/typographic card interiors (uses <span> because CardStack wraps art in <motion.span>). */
function ShippedAppsDeckArt() {
  const apps = [
    { name: "NyayBhakt", meta: "18,872+ acts · v1.2.1", status: "LIVE" },
    { name: "Wallzify", meta: "HD & 4K cached feeds", status: "PLAY" },
    { name: "OnlineDekho", meta: "Vendor mobile client", status: "PROD" },
  ];
  return (
    <span className="relative flex size-full flex-col justify-between overflow-hidden bg-[var(--bg-canvas)] p-3.5 text-left">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-[var(--accent-primary)]/20 blur-2xl"
      />
      <span className="relative flex items-center justify-between gap-2">
        <span className="whitespace-nowrap font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
          RELEASES
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[9px] text-[var(--status-ok)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ok)]" />
          3+ Apps
        </span>
      </span>

      <span className="relative flex flex-col gap-1.5">
        {apps.map((app, i) => (
          <span
            key={app.name}
            className={`flex items-center justify-between rounded-[9px] border px-2.5 py-2 ${
              i === 0
                ? "border-[var(--accent-ink)]/55 bg-[var(--bg-elevated)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            <span className="min-w-0">
              <span className="block truncate font-display text-xs font-semibold leading-tight text-[var(--text-primary)]">
                {app.name}
              </span>
              <span className="block truncate font-mono text-[9px] text-[var(--text-muted)]">
                {app.meta}
              </span>
            </span>
            <span
              className={`ml-2 shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[8px] font-semibold ${
                i === 0
                  ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                  : "border border-[var(--border-strong)] text-[var(--text-secondary)]"
              }`}
            >
              {app.status}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

function PackageBlueprintDeckArt() {
  return (
    <span className="relative flex size-full flex-col justify-between overflow-hidden bg-[var(--bg-canvas)] p-3.5 text-left">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--border-strong) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />
      <span className="relative flex items-center justify-between font-mono text-[9px]">
        <span className="font-semibold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
          storia_sdk / dart
        </span>
        <span className="text-[var(--text-muted)]">Matrix4</span>
      </span>

      <span className="relative my-auto flex flex-col gap-1.5 py-1">
        <span className="ml-auto w-[86%] -rotate-2 rounded-[9px] border border-[var(--accent-ink)]/70 bg-[var(--accent-primary)] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[var(--accent-on-primary)] shadow-md">
          01 · StoryEditorPlugin
        </span>
        <span className="w-[84%] rotate-1 rounded-[9px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-[10px] text-[var(--text-primary)]">
          02 · GestureTransformNode
        </span>
        <span className="mx-auto w-[88%] rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[10px] text-[var(--text-secondary)]">
          03 · JsonLayerSerializer
        </span>
      </span>

      <span className="relative flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 font-mono text-[9px] text-[var(--text-muted)]">
        <span>scale(1.04) · rot(-2deg)</span>
        <span className="text-[var(--status-ok)]">0 lock-in</span>
      </span>
    </span>
  );
}

function RestConsoleDeckArt() {
  const routes = [
    { method: "GET", path: "/acts/fts5?q=420", status: "200 · 0.2ms" },
    { method: "POST", path: "/api/v1/orders", status: "201 · 38ms" },
    { method: "GET", path: "/coffret/notes", status: "200 · 24ms" },
  ];
  return (
    <span className="relative flex size-full flex-col justify-between overflow-hidden bg-[#0e0b0a] p-3.5 text-left font-mono">
      <span className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 text-[9px]">
        <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-warn)]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ok)]" />
        </span>
        <span className="text-[var(--text-muted)]">REST · JSON</span>
      </span>

      <span className="my-auto flex flex-col gap-1.5 py-1.5">
        {routes.map((r) => (
          <span
            key={r.path}
            className="flex flex-col gap-0.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5"
          >
            <span className="flex items-center justify-between gap-2 text-[9px]">
              <span className="font-semibold text-[var(--accent-ink)]">{r.method}</span>
              <span className="text-[var(--status-ok)]">{r.status}</span>
            </span>
            <span className="truncate text-[10px] text-[var(--text-primary)]">{r.path}</span>
          </span>
        ))}
      </span>

      <span className="flex items-center justify-between text-[9px] text-[var(--text-muted)]">
        <span>JWT + Laravel + Python</span>
        <span className="text-[var(--text-primary)]">99% Uptime</span>
      </span>
    </span>
  );
}

function DeliveryCadenceDeckArt() {
  const steps = [
    { label: "Discover", tag: "spec", done: true },
    { label: "Architect", tag: "sdk", done: true },
    { label: "Build", tag: "api+ui", done: true },
    { label: "Ship", tag: "v1.2.1", active: true },
  ];
  return (
    <span className="relative flex size-full flex-col justify-between overflow-hidden bg-[var(--bg-canvas)] p-3.5 text-left">
      <span className="flex items-baseline justify-between">
        <span className="font-display text-3xl font-bold leading-none tracking-[-0.04em] text-[var(--text-primary)]">
          0→1
        </span>
        <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[9px] font-semibold text-[var(--accent-ink)]">
          STARTUP CADENCE
        </span>
      </span>

      <span className="my-auto flex flex-col gap-1.5 py-1">
        {steps.map((s) => (
          <span key={s.label} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  s.active
                    ? "bg-[var(--accent-primary)] ring-4 ring-[var(--accent-primary)]/20"
                    : "bg-[var(--status-ok)]"
                }`}
              />
              <span className="text-xs font-medium text-[var(--text-primary)]">{s.label}</span>
            </span>
            <span className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[9px] text-[var(--text-secondary)]">
              {s.tag}
            </span>
          </span>
        ))}
      </span>

      <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
        <span className="block h-full w-full rounded-full bg-[var(--accent-primary)]" />
      </span>
    </span>
  );
}

const DECK_SPECS: Record<string, { label: string; value: string }[]> = {
  "prod-flutter": [
    { label: "Layer", value: "Mobile" },
    { label: "Stack", value: "Flutter" },
    { label: "Mode", value: "Shipped" },
  ],
  "pkg-arch": [
    { label: "Layer", value: "SDK / Pkg" },
    { label: "Math", value: "Matrix4" },
    { label: "Pattern", value: "Plugins" },
  ],
  "rest-apis": [
    { label: "Layer", value: "Backend" },
    { label: "Format", value: "REST/JSON" },
    { label: "Auth", value: "Secured" },
  ],
  "startup-velocity": [
    { label: "Layer", value: "Full-Stack" },
    { label: "Pace", value: "Startup" },
    { label: "Scope", value: "End-to-End" },
  ],
};

const DECK_ART: Record<string, ReactNode> = {
  "prod-flutter": <ShippedAppsDeckArt />,
  "pkg-arch": <PackageBlueprintDeckArt />,
  "rest-apis": <RestConsoleDeckArt />,
  "startup-velocity": <DeliveryCadenceDeckArt />,
};

export function AchievementsSection({ theme = "dark" }: AchievementsSectionProps) {
  const [frontIndex, setFrontIndex] = useState(0);
  const [deckPulse, setDeckPulse] = useState(0);
  const reduce = useReducedMotion();

  const cards = useMemo<DeckCard[]>(
    () =>
      ACHIEVEMENTS_DECK.map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: `${item.tag} · ${item.badge}`,
        description: item.detail,
        art: DECK_ART[item.id] ?? <ShippedAppsDeckArt />,
        specs: DECK_SPECS[item.id] ?? [
          { label: "Focus", value: item.tag },
          { label: "Status", value: "Verified" },
          { label: "Scope", value: "Prod" },
        ],
      })),
    []
  );

  return (
    <section className="relative flex w-full flex-col justify-center overflow-x-clip lg:h-full">
      <div className="relative mx-auto flex w-full max-w-[1320px] flex-col justify-center lg:h-full">
      <div className="relative z-20 w-full px-4 py-2 sm:px-6 lg:px-12 lg:pr-[290px]">
      <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-[54ch]">
          <ShadowText
            as="h2"
            reach={0.48}
            className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl"
          >
            Achievements
          </ShadowText>
          <p className="mt-1 text-sm text-[var(--text-secondary)] sm:text-base">
            Drag or throw cards in the achievement deck, click any top card to inspect specs, or review verified milestones.
          </p>
        </div>

        <div className="flex w-full justify-center lg:hidden">
          <SectionCompanion3D
            mode="achievements"
            theme={theme}
            actionTrigger={deckPulse}
            stageIndex={frontIndex}
            ariaLabel="Deck Dealer 3D character holding golden trophy in hand above milestone deck"
            className="h-[260px] w-[285px]"
          />
        </div>
      </div>

      <div className="relative mt-4 grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
        {/* Left Kokonut UI Swipeable / Throwable CardStack (Throw Deck) */}
        <div className="flex items-center justify-center rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 lg:col-span-5">
          <CardStack
            cards={cards}
            accent="var(--accent-primary)"
            actionLabel="Explore shipped work"
            className="min-h-[21rem] py-4"
            onChange={(card) => {
              playSfx("snap");
              setDeckPulse((p) => p + 1);
              const idx = ACHIEVEMENTS_DECK.findIndex((d) => d.id === card.id);
              if (idx >= 0) setFrontIndex(idx);
            }}
            onAction={() => {
              playSfx("click");
              document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
            }}
          />
        </div>

        {/* Right 2x2 Milestone Grid */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
          {VERIFIED_MILESTONES.map((ms, idx) => (
            <motion.div
              key={ms.title}
              whileHover={reduce ? undefined : { y: -3 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
            >
              <SpotlightCard className="h-full rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
                <span className="font-mono text-[10px] font-medium text-[var(--accent-ink)]">
                  0{idx + 1} · MILESTONE
                </span>
                <h3 className="mt-1.5 font-display text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                  {ms.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  {ms.detail}
                </p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
      </div>

      {/* Desktop full-bleed Deck Dealer 3D companion anchored inside max-w container */}
      <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-4 lg:z-10 lg:h-full lg:w-[340px]">
        <SectionCompanion3D
          mode="achievements"
          theme={theme}
          screenYFrac={0.48}
          actionTrigger={deckPulse}
          stageIndex={frontIndex}
          ariaLabel="Deck Dealer 3D character holding golden trophy in hand above milestone deck"
          className="h-full w-full"
        />
      </div>
      </div>
    </section>
  );
}
