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
      className="relative w-full overflow-x-clip"
    >
      {/* Split Hero: Editorial Content Left + Interactive 3D Character & Hanging Theme Pull-Cord Right */}
      <div className="relative z-10 mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-6 px-4 py-2 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-12">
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

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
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
            className="mt-6 flex flex-wrap items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 px-3 py-1.5 shadow-xl"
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

        {/* Right Column: Static Lamp & Floating Chips stay anchored while ONLY the 3D Character walks off on scroll */}
        <div className="relative h-[430px] w-full sm:h-[500px] lg:col-span-6 lg:h-[590px]">
          {/* Hanging Kokonut Pull-Cord lamp directly above Kaifi's 3D character head to switch Light / Dark mode */}
          <div className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 scale-[0.68] origin-top sm:scale-[0.74] lg:-top-5 lg:scale-[0.76]">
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
