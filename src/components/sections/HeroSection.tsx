"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, Command } from "@phosphor-icons/react";
import {
  VoxelCharacter3D,
  type CharacterViewMode,
} from "@/components/motion/VoxelCharacter3D";
import { RollingText } from "@/components/motion/RollingText";
import { ShadowText } from "@/components/kokonutui/shadow-text";

interface HeroSectionProps {
  theme?: "dark" | "light";
  viewMode: CharacterViewMode;
  onOpenPalette: () => void;
}

const HERO_QUIPS = [
  "3,968 tris live on canvas",
  "Flutter · Python · Next.js",
  "Drag to spin · Scroll to explore ↓",
] as const;

export function HeroSection({
  theme = "dark",
  viewMode,
  onOpenPalette,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [quipIndex, setQuipIndex] = useState<number | null>(null);
  const [charUnavailable, setCharUnavailable] = useState(false);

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
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-clip lg:h-full lg:justify-center"
    >
      <div className="relative mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-between lg:h-full lg:flex-none lg:justify-center">
      {/* Left Column: Editorial Copy & CTAs (floats above full-bleed character stage) */}
      <div className="pointer-events-none relative z-20 flex w-full flex-col items-start px-4 pt-[76px] pb-4 text-left sm:px-6 lg:px-12 lg:pt-[58px] lg:pb-0">
        <div className="pointer-events-auto flex max-w-[540px] flex-col items-start">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start"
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

            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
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
        </div>
      </div>

      {/* Full-bleed Right Character Stage anchored inside max-w container closer to copy */}
      <div className="relative h-[400px] w-full shrink-0 sm:h-[460px] lg:absolute lg:inset-y-0 lg:left-[47%] lg:z-10 lg:h-full lg:w-[44%]">
        {/* Moving Layer: Full-bleed 3D character grounded flush at bottom edge walks off on scroll */}
        {!charUnavailable && (
        <motion.div
          style={reduce ? undefined : { x: walkOutX, opacity: walkOutOpacity }}
          className="relative z-10 h-full w-full"
        >
          {/* Soft ambient ground shadow aligned under uniform 320px hero character */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-1/2 h-4 w-44 -translate-x-1/2 rounded-full bg-black/32 blur-[10px] lg:bottom-[202px]"
          />

          <AnimatePresence>
            {quipIndex !== null && (
              <motion.div
                key={`hero-quip-${quipIndex}`}
                initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.86, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 4 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className="pointer-events-none absolute top-[18%] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--accent-primary)] px-4 py-1.5 font-mono text-xs font-semibold text-[var(--accent-on-primary)] shadow-lg lg:top-[26%]"
              >
                {HERO_QUIPS[quipIndex]}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute inset-0">
            <VoxelCharacter3D
              viewMode={viewMode}
              theme={theme}
              variant="hero"
              screenYFrac={0.54}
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
