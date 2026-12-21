"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, Command } from "@phosphor-icons/react";
import {
  VoxelCharacter3D,
  type CharacterViewMode,
} from "@/components/motion/VoxelCharacter3D";
import { RollingText } from "@/components/motion/RollingText";
import { AnimateNumber } from "@/components/motion/AnimateNumber";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import PullCord from "@/components/kokonutui/pull-cord";
import { playSfx } from "@/lib/sfx";

interface HeroSectionProps {
  theme: "dark" | "light";
  onSetTheme: (next: "dark" | "light") => void;
  viewMode: CharacterViewMode;
  onChangeViewMode: (next: CharacterViewMode) => void;
  onOpenPalette: () => void;
}

const VIEW_MODES: { id: CharacterViewMode; label: string; tris: number }[] = [
  { id: "hero", label: "Hero", tris: 3968 },
  { id: "front", label: "Front", tris: 3968 },
  { id: "threeQuarter", label: "3/4 View", tris: 3968 },
  { id: "side", label: "Side", tris: 3968 },
];

const HERO_QUIPS = [
  "3,968 tris live on canvas",
  "Flutter · Python · Next.js",
  "Drag to spin · Scroll to explore ↓",
] as const;

export function HeroSection({
  theme,
  onSetTheme,
  viewMode,
  onChangeViewMode,
  onOpenPalette,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [quipIndex, setQuipIndex] = useState<number | null>(null);
  const [charUnavailable, setCharUnavailable] = useState(false);
  const activeMeta =
    VIEW_MODES.find((v) => v.id === viewMode) || VIEW_MODES[0];

  useEffect(() => {
    if (quipIndex === null) return;
    const t = window.setTimeout(() => setQuipIndex(null), 2400);
    return () => window.clearTimeout(t);
  }, [quipIndex]);

  const handleHeroCharacterTap = () => {
    setQuipIndex((prev) => (prev === null ? 0 : (prev + 1) % HERO_QUIPS.length));
  };

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  // Soft damped spring matches the calm 3.0s walk pace of Featured Projects
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 16,
    damping: 10,
    mass: 1.45,
  });
  const walkOutX = useTransform(smoothScroll, [0.04, 0.86], ["0vw", "62vw"]);
  const walkOutOpacity = useTransform(smoothScroll, [0.68, 0.88], [1, 0]);

  return (
    <section
      ref={heroRef}
      className="relative min-h-[100dvh] overflow-hidden border-b border-[var(--border-subtle)] pt-[68px]"
    >
      <div
        aria-hidden="true"
        className="dot-grid-canvas pointer-events-none absolute inset-0 opacity-25"
      />

      {/* Split Hero: Editorial Content Left + Interactive 3D Character & Hanging Theme Pull-Cord Right */}
      <div className="relative z-10 mx-auto grid min-h-[calc(100dvh-68px)] max-w-[1320px] grid-cols-1 items-center gap-8 px-4 pt-6 pb-12 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-8">
        {/* Left Column: Editorial Copy, CTAs & 3D View Controls */}
        <div className="flex flex-col items-start text-left lg:col-span-6">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-w-[600px] flex-col items-start"
          >
            <ShadowText
              as="p"
              reach={0.28}
              interactive={true}
              className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-ink)]"
            >
              Kaifi Ansari | Software Engineer
            </ShadowText>

            <ShadowText
              as="h1"
              reach={0.72}
              interactive={true}
              className="mt-4 max-w-[18ch] font-display text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl lg:text-[54px]"
            >
              Building scalable apps, packages, and APIs.
            </ShadowText>

            <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              From idea to production app, I help founders build reliable Flutter mobile apps, web platforms, and backend APIs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#projects"
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-[var(--accent-primary)] px-6 text-sm font-semibold text-[var(--accent-on-primary)] transition-transform duration-150 hover:brightness-95 active:scale-[0.98]"
              >
                <RollingText text="Explore work" />
                <ArrowRight size={16} weight="bold" />
              </a>

              <button
                type="button"
                onClick={onOpenPalette}
                className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-sm font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-ink)] active:scale-[0.98]"
              >
                <Command size={16} weight="bold" className="text-[var(--accent-ink)]" />
                <span>Command palette</span>
              </button>
            </div>
          </motion.div>

          {/* 3D Character View Bar (hidden cleanly when WebGL is unavailable) */}
          {!charUnavailable && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-wrap items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 px-3 py-2 shadow-xl"
          >
            <div className="flex items-center gap-1" role="group" aria-label="3D character view mode">
              {VIEW_MODES.map((item) => {
                const active = viewMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeViewMode(item.id)}
                    aria-pressed={active}
                    className={`relative rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                      active
                        ? "text-[var(--accent-on-primary)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="character-view-pill"
                        transition={{ type: "spring", stiffness: 320, damping: 28 }}
                        className="absolute inset-0 rounded-full bg-[var(--accent-primary)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="hidden h-4 w-[1px] bg-[var(--border-subtle)] sm:inline-block" />

            <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
              <AnimateNumber value={activeMeta.tris} className="text-[var(--accent-ink)]" /> tris | Drag model to spin
            </span>
          </motion.div>
          )}
        </div>

        {/* Right Column: Static Lamp, TV & Floating Chips stay anchored while ONLY the 3D Character walks off on scroll */}
        <div className="relative h-[500px] w-full sm:h-[580px] lg:col-span-6 lg:h-[660px]">
          {/* Hanging Kokonut Pull-Cord lamp directly above Kaifi's 3D character head to switch Light / Dark mode */}
          <div className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 scale-[0.72] origin-top sm:scale-[0.8] lg:-top-6 lg:scale-[0.82]">
            <PullCord
              variant="floating"
              checked={theme === "dark"}
              onCheckedChange={(lit) => {
                playSfx("snap");
                onSetTheme(lit ? "dark" : "light");
              }}
              label="Toggle dark mode lamp"
              statusText={theme === "dark" ? "Lamp on · Dark" : "Lamp off · Light"}
            />
          </div>

          {/* Static Retro-Modern Studio TV standing behind Kaifi — stays in place when he walks off */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[112px] left-1/2 z-[2] hidden -translate-x-1/2 flex-col items-center sm:flex"
          >
            {/* TV Cabinet */}
            <div className="relative flex w-[310px] items-stretch gap-2.5 rounded-[18px] border-[3px] border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.48)] lg:w-[344px]">
              {/* Recessed CRT / Studio Phosphor Screen */}
              <div className="relative h-[182px] flex-1 overflow-hidden rounded-[10px] border border-[#050403] bg-[#0D0A09] p-3.5 shadow-[inset_0_0_24px_rgba(0,0,0,0.85)] lg:h-[196px]">
                {/* Subtle scanline texture */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(0deg, transparent 0px, transparent 2px, rgba(255,255,255,0.08) 2px, rgba(255,255,255,0.08) 3px)",
                  }}
                />
                {/* Screen content revealed cleanly when character walks off */}
                <div className="relative flex h-full flex-col justify-between font-mono text-[10px]">
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5 text-[9px] tracking-[0.1em]">
                    <span className="text-[#F2635B]">CH 01 · KAIFI.DEV</span>
                    <span className="flex items-center gap-1 text-[#34D399]">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#34D399]" />
                      LIVE
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[10px] leading-tight text-[#C6B7A6]">
                    <div className="text-[#F7F1E8]">$ flutter build --release</div>
                    <div className="text-[#34D399]">✓ NyayBhakt · 18,869 statutes</div>
                    <div className="text-[#F5B841]">✓ AnsarOud · Web + Flutter</div>
                    <div className="text-[#C6B7A6]">✓ pkg story_editor.dart</div>
                    <div className="flex items-center gap-1 pt-0.5 text-[#F2635B]">
                      <span>&gt; Ready to ship</span>
                      <span className="inline-block h-2.5 w-1.5 animate-pulse bg-[#E03A33]" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-1 text-[9px] text-[#A3927F]">
                    <span>Lucknow, IN</span>
                    <span>Dart · Python · Next</span>
                  </div>
                </div>
                {/* Soft glass glare */}
                <div
                  className="pointer-events-none absolute -top-10 -left-10 h-24 w-[140%] -rotate-12 bg-white/[0.04]"
                />
              </div>

              {/* Right Bezel Speaker Grille & Mini Knobs */}
              <div className="flex w-7 flex-col items-center justify-between py-2">
                <div className="flex flex-col gap-1.5">
                  <span className="h-4 w-4 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]" />
                  <span className="h-4 w-4 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]" />
                </div>
                <div className="flex w-full flex-col gap-1 px-0.5">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      className="h-[2px] w-full rounded-full bg-[var(--border-strong)]/80"
                    />
                  ))}
                </div>
                <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)] shadow-[0_0_8px_rgba(224,58,51,0.8)]" />
              </div>
            </div>

            {/* Stand Neck & Angled Legs */}
            <div className="flex w-[240px] items-start justify-between px-4 lg:w-[270px]">
              <div className="h-6 w-3 -rotate-12 rounded-b-sm bg-[var(--border-strong)]" />
              <div className="h-6 w-3 rotate-12 rounded-b-sm bg-[var(--border-strong)]" />
            </div>
          </div>

          {/* Floating dev status & project shortcut chips framing the TV & character (stationary on scroll) */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: [0, -5, 0] }}
            transition={{ opacity: { duration: 0.45, delay: 0.15 }, y: { duration: 4.6, repeat: Infinity, ease: "easeInOut" } }}
            className="pointer-events-none absolute top-28 left-0 z-20 hidden items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 px-3.5 py-1.5 font-mono text-[11px] text-[var(--text-primary)] shadow-[0_14px_30px_rgba(0,0,0,0.36)] sm:flex lg:left-0"
          >
            <span className="h-2 w-2 rounded-full bg-[var(--status-ok)]" />
            <span className="text-[var(--accent-ink)]">&lt;/&gt;</span>
            <span>flutter · python · next.js</span>
          </motion.div>

          <motion.a
            href="#projects"
            initial={reduce ? false : { opacity: 0, x: 10 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0, y: [0, 5, 0] }}
            transition={{ opacity: { duration: 0.45, delay: 0.25 }, y: { duration: 5.2, repeat: Infinity, ease: "easeInOut" } }}
            className="pointer-events-auto absolute top-40 right-0 z-20 hidden flex-col rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 px-3.5 py-2.5 shadow-[0_16px_36px_rgba(0,0,0,0.38)] transition-colors hover:border-[var(--accent-ink)] sm:flex lg:right-2"
          >
            <span className="font-mono text-[10px] text-[var(--accent-ink)]">SHIPPED APP</span>
            <ShadowText as="span" reach={0.3} interactive={false} className="font-display text-sm font-bold text-[var(--text-primary)]">
              NyayBhakt
            </ShadowText>
            <span className="font-mono text-[10px] text-[var(--text-muted)]">18,869+ offline statutes</span>
          </motion.a>

          <motion.a
            href="#projects"
            initial={reduce ? false : { opacity: 0, x: -10 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0, y: [0, -6, 0] }}
            transition={{ opacity: { duration: 0.45, delay: 0.35 }, y: { duration: 5.6, repeat: Infinity, ease: "easeInOut" } }}
            className="pointer-events-auto absolute bottom-3 left-0 z-20 hidden flex-col rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 px-3.5 py-2.5 shadow-[0_16px_36px_rgba(0,0,0,0.38)] transition-colors hover:border-[var(--accent-ink)] sm:flex lg:left-0"
          >
            <span className="font-mono text-[10px] text-[var(--accent-ink)]">E-COMMERCE</span>
            <ShadowText as="span" reach={0.3} interactive={false} className="font-display text-sm font-bold text-[var(--text-primary)]">
              AnsarOud
            </ShadowText>
            <span className="font-mono text-[10px] text-[var(--text-muted)]">Web + Flutter companion</span>
          </motion.a>

          <motion.a
            href="#projects"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: [0, 4, 0] }}
            transition={{ opacity: { duration: 0.45, delay: 0.42 }, y: { duration: 4.9, repeat: Infinity, ease: "easeInOut" } }}
            className="pointer-events-auto absolute right-0 bottom-5 z-20 hidden items-center gap-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-elevated)]/95 px-3 py-2 font-mono text-[11px] text-[var(--text-secondary)] shadow-[0_14px_30px_rgba(0,0,0,0.36)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--text-primary)] sm:flex lg:right-4"
          >
            <span className="text-[var(--accent-ink)]">pkg</span>
            <span>story_editor.dart</span>
          </motion.a>

          {/* Moving Layer: ONLY the 3D character, its floor shadow, and its tap quip bubble walk off on scroll */}
          {!charUnavailable && (
          <motion.div
            style={reduce ? undefined : { x: walkOutX, opacity: walkOutOpacity }}
            className="relative z-10 h-full w-full"
          >
            {/* Soft ambient ground shadow oval beneath Hero sneakers */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[34px] left-1/2 h-4 w-44 -translate-x-1/2 rounded-full bg-black/35 blur-[10px]"
            />

            <AnimatePresence>
              {quipIndex !== null && (
                <motion.div
                  key={`hero-quip-${quipIndex}`}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.86, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 4 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className="pointer-events-none absolute top-[148px] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--accent-primary)] px-4 py-1.5 font-mono text-xs font-semibold text-[var(--accent-on-primary)] shadow-lg"
                >
                  {HERO_QUIPS[quipIndex]}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="absolute inset-x-0 bottom-0 h-[82%]">
              <VoxelCharacter3D
                viewMode={viewMode}
                theme={theme}
                variant="hero"
                scrollProgress={smoothScroll}
                onCharacterInteract={handleHeroCharacterTap}
                onUnavailable={() => setCharUnavailable(true)}
              />
            </div>
          </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
