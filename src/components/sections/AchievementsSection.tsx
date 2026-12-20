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

function DeckArtFrame({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 size-full"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 320 320"
    >
      <rect
        height="320"
        width="320"
        style={{ fill: dark ? "var(--bg-canvas)" : "var(--bg-elevated)" }}
      />
      {children}
    </svg>
  );
}

function MobileGridArt() {
  return (
    <DeckArtFrame dark>
      <circle cx="160" cy="148" r="68" style={{ fill: "var(--accent-primary)" }} />
      <rect height="118" rx="14" style={{ fill: "var(--bg-surface)", stroke: "var(--border-strong)" }} strokeWidth="2" width="76" x="122" y="92" />
      <rect height="10" rx="5" style={{ fill: "var(--accent-ink)" }} width="36" x="142" y="114" />
      <rect height="6" rx="3" style={{ fill: "var(--border-strong)" }} width="44" x="138" y="138" />
      <rect height="6" rx="3" style={{ fill: "var(--border-strong)" }} width="30" x="138" y="152" />
      <circle cx="160" cy="190" r="5" style={{ fill: "var(--text-secondary)" }} />
    </DeckArtFrame>
  );
}

function PackageLayersArt() {
  return (
    <DeckArtFrame>
      {[0, 1, 2].map((i) => (
        <polygon
          key={i}
          points={`160,${92 + i * 32} ${238},${130 + i * 32} 160,${168 + i * 32} ${82},${130 + i * 32}`}
          style={{
            fill: i === 0 ? "var(--accent-primary)" : i === 1 ? "var(--border-strong)" : "var(--bg-surface)",
            stroke: "var(--text-muted)",
            strokeWidth: i === 0 ? 0 : 1.5,
          }}
        />
      ))}
    </DeckArtFrame>
  );
}

function ApiNodesArt() {
  return (
    <DeckArtFrame dark>
      {[42, 82, 122].map((r) => (
        <circle
          key={r}
          cx="160"
          cy="160"
          r={r}
          style={{ fill: "none", stroke: "var(--border-strong)", strokeWidth: 1.5 }}
        />
      ))}
      <circle cx="160" cy="160" r="18" style={{ fill: "var(--accent-primary)" }} />
      <circle cx="160" cy="78" r="8" style={{ fill: "var(--text-primary)" }} />
      <circle cx="242" cy="160" r="8" style={{ fill: "var(--status-ok)" }} />
      <circle cx="96" cy="222" r="8" style={{ fill: "var(--accent-ink)" }} />
    </DeckArtFrame>
  );
}

function CycleBarsArt() {
  return (
    <DeckArtFrame>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          height={54 + i * 34}
          rx="6"
          style={{
            fill: i === 4 ? "var(--accent-primary)" : i === 3 ? "var(--accent-ink)" : "var(--border-strong)",
          }}
          width="30"
          x={64 + i * 40}
          y={254 - (54 + i * 34)}
        />
      ))}
    </DeckArtFrame>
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
  "prod-flutter": <MobileGridArt />,
  "pkg-arch": <PackageLayersArt />,
  "rest-apis": <ApiNodesArt />,
  "startup-velocity": <CycleBarsArt />,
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
        art: DECK_ART[item.id] ?? <MobileGridArt />,
        specs: DECK_SPECS[item.id] ?? [
          { label: "Focus", value: item.tag },
          { label: "Status", value: "Verified" },
          { label: "Scope", value: "Prod" },
        ],
      })),
    []
  );

  return (
    <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
      <div className="max-w-[54ch]">
        <ShadowText
          as="h2"
          reach={0.48}
          className="font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Achievements
        </ShadowText>
        <p className="mt-2.5 text-base text-[var(--text-secondary)]">
          Drag or throw cards in the achievement deck, click any top card to inspect specs, or review verified milestones.
        </p>
      </div>

      <div className="mt-4 flex justify-center lg:hidden">
        <SectionCompanion3D
          mode="achievements"
          theme={theme}
          actionTrigger={deckPulse}
          stageIndex={frontIndex}
          ariaLabel="Deck Dealer 3D character holding golden trophy in hand above milestone deck"
          className="h-[235px] w-[260px]"
        />
      </div>

      <div className="relative mt-6 grid grid-cols-1 items-center gap-8 lg:mt-8 lg:grid-cols-12">
        {/* Trophy showcase character perched right above the top-right milestone cards */}
        <div className="pointer-events-none hidden lg:block lg:absolute lg:-top-[232px] lg:right-4 lg:z-20">
          <SectionCompanion3D
            mode="achievements"
            theme={theme}
            actionTrigger={deckPulse}
            stageIndex={frontIndex}
            ariaLabel="Deck Dealer 3D character holding golden trophy in hand above milestone deck"
            className="h-[290px] w-[300px]"
          />
        </div>

        {/* Left Kokonut UI Swipeable / Throwable CardStack (Throw Deck) */}
        <div className="flex items-center justify-center rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 lg:col-span-5">
          <CardStack
            cards={cards}
            accent="var(--accent-primary)"
            actionLabel="Explore shipped work"
            className="min-h-[26rem] py-6"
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {VERIFIED_MILESTONES.map((ms, idx) => (
            <motion.div
              key={ms.title}
              whileHover={reduce ? undefined : { y: -3 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              <SpotlightCard className="h-full rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
                <span className="font-mono text-[11px] font-medium text-[var(--accent-ink)]">
                  0{idx + 1} · MILESTONE
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                  {ms.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {ms.detail}
                </p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
