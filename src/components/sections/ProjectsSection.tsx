"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowUpRight, Globe, GooglePlayLogo, X } from "@phosphor-icons/react";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";
import { ScrambleText } from "@/components/motion/ScrambleText";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { VoxelCharacter3D } from "@/components/motion/VoxelCharacter3D";
import { ProjectStageshowPreview } from "@/components/sections/ProjectStageshowPreview";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import { playSfx } from "@/lib/sfx";

const WAVER_BUBBLES = ["HI!", "Try NyayBhakt!", "Explore AnsarOud!"] as const;

const STATUTE_MAPPINGS = [
  {
    oldCode: "IPC 420",
    newCode: "BNS 318(4)",
    note: "Cheating & electronic records",
    shot: "/images/projects/nyaybhakt-screen-5.webp",
    shotAlt: "NyayBhakt BNS to IPC converter screen",
  },
  {
    oldCode: "CrPC 438",
    newCode: "BNSS 482",
    note: "Anticipatory bail lookup",
    shot: "/images/projects/nyaybhakt-screen-1.webp",
    shotAlt: "NyayBhakt offline Bare Acts vault screen",
  },
  {
    oldCode: "IEA 65B",
    newCode: "BSA 63",
    note: "Electronic evidence admissibility",
    shot: "/images/projects/nyaybhakt-screen-2.webp",
    shotAlt: "NyayBhakt 12 courtroom modules screen",
  },
] as const;

const ANSAROUD_SCENTS = {
  adl: {
    name: "ADL",
    profile: "Noble Taif Rose & Assamese Agarwood",
    longevity: "18+ Hours | 35% Extrait",
    photo: "/images/projects/ansaroud-adl.webp",
    photoAlt: "AnsarOud ADL extrait bottle on dark stone slab",
  },
  kesar: {
    name: "Kesar Chai",
    profile: "Kashmiri Saffron & Spiced Assam Tea",
    longevity: "18+ Hours | Mysore Sandalwood",
    photo: "/images/projects/ansaroud-kesar-chai.webp",
    photoAlt: "AnsarOud Kesar Chai bottle flat-lay with saffron and tea",
  },
  coffret: {
    name: "Coffret",
    profile: "4 × 10ml Bespoke Travel Sprays",
    longevity: "₹349 · Includes ₹350 voucher",
    photo: "/images/projects/ansaroud-coffret.jpg",
    photoAlt: "AnsarOud 4×10ml discovery coffret pouch and vials",
  },
} as const;

interface ProjectsSectionProps {
  theme?: "dark" | "light";
}

export function ProjectsSection({ theme = "dark" }: ProjectsSectionProps) {
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [statuteIdx, setStatuteIdx] = useState(0);
  const [scentKey, setScentKey] = useState<"adl" | "kesar" | "coffret">("adl");
  const sectionRef = useRef<HTMLElement>(null);
  const nyayRowRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const rowInView = useInView(nyayRowRef, { amount: 0.25 });
  const [waverSeqActive, setWaverSeqActive] = useState(false);
  const [waverWalkBack, setWaverWalkBack] = useState(false);
  const [showHiBubble, setShowHiBubble] = useState(false);
  const [bubbleIdx, setBubbleIdx] = useState(0);
  const [waverPulse, setWaverPulse] = useState(0);
  const [departActive, setDepartActive] = useState(false);
  const [waverUnavailable, setWaverUnavailable] = useState(false);
  const waverSeqRef = useRef(false);
  const waverWalkBackRef = useRef(false);
  const departActiveRef = useRef(false);
  waverSeqRef.current = waverSeqActive;
  waverWalkBackRef.current = waverWalkBack;
  departActiveRef.current = departActive;

  const { scrollYProgress: departScroll } = useScroll({
    target: nyayRowRef,
    offset: ["start 24%", "end 10%"],
  });

  useMotionValueEvent(departScroll, "change", (latest) => {
    if (latest > 0.05) {
      setDepartActive(true);
      setShowHiBubble(false);
    } else if (latest <= 0.01) {
      setDepartActive(false);
    }
  });

  // Delayed sequence: walk in OVER NyayBhakt (0.40s-3.40s) -> stand (3.40s-4.05s) -> wave + "HI!" (4.05s-7.25s) -> lower hand
  useEffect(() => {
    const syncWalkState = () => {
      const secRect = sectionRef.current?.getBoundingClientRect();
      if (!secRect) return;

      if (window.scrollY < 20 || secRect.top > window.innerHeight * 0.94) {
        setWaverSeqActive(false);
        setWaverWalkBack(false);
        setDepartActive(false);
        setShowHiBubble(false);
        setBubbleIdx(0);
        return;
      }

      // Scrolling UP past Projects: turn left and walk back across NyayBhakt
      if (secRect.top > 70 && waverSeqRef.current && !departActiveRef.current) {
        if (!waverWalkBackRef.current) {
          setWaverWalkBack(true);
          setShowHiBubble(false);
        }
        return;
      }

      // Fast-scroll catchup: if visitor skips quickly past the NyayBhakt row, settle Stage 2 cleanly
      const rect = nyayRowRef.current?.getBoundingClientRect();
      if (rect && rect.bottom < 120) {
        setWaverWalkBack(false);
        setWaverSeqActive(true);
        setDepartActive(true);
        setShowHiBubble(false);
        return;
      }

      // Entering or settled on Projects (from above or returning from partial scroll up)
      if (secRect.top <= 120 && secRect.bottom > 180) {
        if (waverWalkBackRef.current) {
          setWaverWalkBack(false);
        }
        if (!waverSeqRef.current) {
          setWaverSeqActive(true);
        }
      }
    };

    syncWalkState();
    window.addEventListener("scroll", syncWalkState, { passive: true });
    return () => window.removeEventListener("scroll", syncWalkState);
  }, []);

  // Also trigger walk-in if IntersectionObserver confirms row settled in view
  useEffect(() => {
    if (!rowInView) return;
    const secRect = sectionRef.current?.getBoundingClientRect();
    if (secRect && secRect.top <= 120 && secRect.bottom > 180) {
      setWaverWalkBack(false);
      setWaverSeqActive(true);
    }
  }, [rowInView]);

  const handleWaverTap = () => {
    setWaverPulse((p) => p + 1);
    setBubbleIdx((i) => (i + 1) % WAVER_BUBBLES.length);
    setShowHiBubble(true);
    playSfx("wave");
  };

  useEffect(() => {
    if (!waverSeqActive || waverWalkBack) {
      setShowHiBubble(false);
      return;
    }
    const showTimer = window.setTimeout(() => setShowHiBubble(true), 4150);
    const hideTimer = window.setTimeout(() => setShowHiBubble(false), 7350);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [waverSeqActive, waverWalkBack]);

  const flagship = PROJECTS[0];
  const nyaybhakt = PROJECTS[1];
  const ansaroud = PROJECTS[2];
  const wallzify = PROJECTS[3];
  const ecommerce = PROJECTS[4];

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <section
      ref={sectionRef}
      className="relative flex w-full flex-col justify-center overflow-x-clip lg:h-full"
    >
      <div className="mx-auto w-full max-w-[1320px] px-4 py-2 sm:px-6 lg:px-12">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <ShadowText
            as="h2"
            reach={0.48}
            className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl"
          >
            Featured Projects
          </ShadowText>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Flutter packages, offline legal tech, and full-stack builds.
          </p>
        </div>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          Click any card to inspect live architecture
        </span>
      </div>

      {/* Row 1 (1fr / 250px / 1fr): NyayBhakt + Waving 3D Character + AnsarOud */}
      <div
        ref={nyayRowRef}
        className={`mt-4 grid grid-cols-1 items-stretch gap-4 ${
          waverUnavailable ? "lg:grid-cols-2" : "lg:grid-cols-[minmax(0,1fr)_250px_minmax(0,1fr)]"
        }`}
      >
        {/* NyayBhakt Card (Left) */}
        <SpotlightCard
          className="relative z-20 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
        >
          <article className="flex h-full flex-col justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    <ScrambleText text={nyaybhakt.title} />
                  </h3>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-ink)]">
                    {nyaybhakt.category}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {nyaybhakt.websiteUrl && (
                    <a
                      href={nyaybhakt.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 font-mono text-[10px] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                    >
                      <Globe size={12} className="text-[var(--accent-ink)]" />
                      <span>Web</span>
                    </a>
                  )}
                  {nyaybhakt.playStoreUrl && (
                    <a
                      href={nyaybhakt.playStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 font-mono text-[10px] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                    >
                      <GooglePlayLogo size={12} className="text-[var(--accent-ink)]" />
                      <span>Play</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelected(nyaybhakt)}
                    aria-label={`Inspect ${nyaybhakt.title}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                  >
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {nyaybhakt.summary}
              </p>
            </div>

            {/* Interactive Offline Statutory Crosswalk + Real Play Store Screenshot */}
            <div className="grid grid-cols-1 items-stretch gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 sm:grid-cols-[minmax(0,1fr)_92px]">
              <div className="flex flex-col justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {STATUTE_MAPPINGS.map((item, idx) => (
                    <button
                      key={item.oldCode}
                      type="button"
                      onClick={() => setStatuteIdx(idx)}
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-colors ${
                        statuteIdx === idx
                          ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {item.oldCode}
                    </button>
                  ))}
                </div>
                <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[10px]">
                  <div className="font-semibold text-[var(--accent-ink)]">
                    {STATUTE_MAPPINGS[statuteIdx].oldCode} -&gt; {STATUTE_MAPPINGS[statuteIdx].newCode}
                  </div>
                  <div className="truncate text-[var(--text-secondary)]">
                    {STATUTE_MAPPINGS[statuteIdx].note}
                  </div>
                </div>
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                  <span>SQLite FTS5</span>
                  <span className="text-[var(--accent-ink)]">18,872+ acts</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelected(nyaybhakt)}
                aria-label="Preview NyayBhakt Play Store screenshots"
                className="relative hidden h-[116px] w-[92px] overflow-hidden rounded-[9px] border border-[var(--border-strong)] bg-[#0b0d12] transition-transform hover:scale-[1.03] sm:block"
              >
                <Image
                  key={STATUTE_MAPPINGS[statuteIdx].shot}
                  src={STATUTE_MAPPINGS[statuteIdx].shot}
                  alt={STATUTE_MAPPINGS[statuteIdx].shotAlt}
                  fill
                  sizes="92px"
                  className="object-cover object-top"
                />
              </button>
            </div>
          </article>
        </SpotlightCard>

        {/* Middle Waving Character spacer on desktop (renders full-bleed via section-level canvas below) */}
        {!waverUnavailable && (
        <div className="relative z-10 flex h-[280px] flex-col items-center justify-end overflow-visible lg:h-[275px]">
          <motion.div
            initial={reduce ? false : { scale: 0.9, y: 18, opacity: 0 }}
            animate={
              reduce || departActive
                ? { scale: 1, y: 0, opacity: 1 }
                : waverSeqActive
                  ? { scale: 1, y: 0, opacity: 1 }
                  : { scale: 0.9, y: 18, opacity: 0 }
            }
            transition={
              departActive
                ? { duration: 0.2 }
                : {
                    type: "spring",
                    stiffness: 320,
                    damping: 18,
                    mass: 0.72,
                  }
            }
            className="pointer-events-none relative flex h-[280px] w-[220px] flex-col items-center justify-end overflow-visible lg:h-[275px] lg:w-[246px]"
          >
            {/* Thought Bubble appearing while waving or tapped */}
            <AnimatePresence>
              {showHiBubble && (
                <motion.div
                  key={`waver-hi-bubble-${bubbleIdx}`}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.55, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 6 }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                  className="pointer-events-none absolute -top-2 right-0 z-40 flex flex-col items-start lg:-top-6"
                >
                  <div className="whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--accent-primary)] px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-[var(--accent-on-primary)] shadow-lg">
                    {WAVER_BUBBLES[bubbleIdx]}
                  </div>
                  <div className="ml-2 mt-1 h-2 w-2 rounded-full border border-[var(--border-strong)] bg-[var(--accent-primary)]" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Mobile inline canvas */}
            <div className="pointer-events-none absolute top-1/2 left-1/2 h-[310px] w-[235px] -translate-x-1/2 -translate-y-1/2 lg:hidden">
              <VoxelCharacter3D
                viewMode="hero"
                theme={theme}
                variant="waver"
                sequenceActive={waverSeqActive}
                walkBack={waverWalkBack}
                departActive={departActive}
                reactionPulse={waverPulse}
                onUnavailable={() => setWaverUnavailable(true)}
              />
            </div>

            {!departActive && !waverWalkBack && (
              <button
                type="button"
                onClick={handleWaverTap}
                aria-label="Wave back at 3D character"
                className="pointer-events-auto relative z-30 h-56 w-32 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[var(--accent-ink)]"
              />
            )}
          </motion.div>
        </div>
        )}

        {/* AnsarOud Card (Right) */}
        <SpotlightCard
          className="relative z-20 rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 sm:p-5"
        >
          <article className="flex h-full flex-col justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  <ScrambleText text={ansaroud.title} />
                </h3>
                <div className="flex items-center gap-1.5">
                  {ansaroud.websiteUrl && (
                    <a
                      href={ansaroud.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 font-mono text-[10px] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                    >
                      <Globe size={12} className="text-[var(--accent-ink)]" />
                      <span>ansaroud.com</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelected(ansaroud)}
                    aria-label={`Inspect ${ansaroud.title}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                  >
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                {ansaroud.summary}
              </p>
            </div>

            {/* Interactive Scent Switcher + Real AnsarOud Product Photography */}
            <div className="grid grid-cols-1 items-stretch gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 sm:grid-cols-[minmax(0,1fr)_96px]">
              <div className="flex flex-col justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {(["adl", "kesar", "coffret"] as const).map((key) => {
                    const active = scentKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setScentKey(key)}
                        className={`relative rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                          active
                            ? "font-semibold text-[var(--accent-on-primary)]"
                            : "bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="ansaroud-scent-pill"
                            transition={{ type: "spring", stiffness: 320, damping: 28 }}
                            className="absolute inset-0 rounded-full bg-[var(--accent-primary)]"
                          />
                        )}
                        <span className="relative z-10">{ANSAROUD_SCENTS[key].name}</span>
                      </button>
                    );
                  })}
                </div>
                <div>
                  <div className="font-mono text-[11px] leading-snug text-[var(--text-primary)]">
                    {ANSAROUD_SCENTS[scentKey].profile}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[var(--status-ok)]">
                    {ANSAROUD_SCENTS[scentKey].longevity}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelected(ansaroud)}
                aria-label="Inspect AnsarOud product gallery"
                className="relative hidden h-[116px] w-[96px] overflow-hidden rounded-[9px] border border-[var(--border-strong)] bg-[var(--bg-surface)] transition-transform hover:scale-[1.03] sm:block"
              >
                <Image
                  key={ANSAROUD_SCENTS[scentKey].photo}
                  src={ANSAROUD_SCENTS[scentKey].photo}
                  alt={ANSAROUD_SCENTS[scentKey].photoAlt}
                  fill
                  sizes="96px"
                  className="object-cover object-center"
                />
              </button>
            </div>
          </article>
        </SpotlightCard>
      </div>

      {/* Row 2 (4 / 4 / 4): Storia SDK + Wallzify + ScarvesKingdom with real project screenshots */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SpotlightCard className="overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4 lg:col-span-4">
          <article className="flex h-full flex-col justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setSelected(flagship)}
              aria-label={`Open ${flagship.title} gallery`}
              className="group relative h-[108px] w-full overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[#0b0d12]"
            >
              <Image
                src={flagship.image}
                alt={flagship.imageAlt}
                fill
                sizes="(max-width: 1024px) 92vw, 380px"
                className="object-cover object-[50%_30%] transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>

            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <h3 className="truncate font-display text-base font-semibold leading-tight text-[var(--text-primary)]">
                    <ScrambleText text={flagship.title} />
                  </h3>
                  <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-ink)]">
                    {flagship.category}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(flagship)}
                  aria-label={`Inspect ${flagship.title}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                >
                  <ArrowUpRight size={14} />
                </button>
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
                {flagship.summary}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5">
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                story_editor.dart
              </span>
              <motion.div
                drag={!reduce}
                dragConstraints={{ left: -18, right: 18, top: -6, bottom: 6 }}
                dragSnapToOrigin
                whileHover={reduce ? undefined : { scale: 1.04, rotate: 1.5 }}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={{ type: "spring", stiffness: 320, damping: 18 }}
                className="flex h-7 cursor-grab items-center justify-center rounded-[7px] bg-[var(--accent-primary)] px-2.5 font-mono text-[10px] font-semibold text-[var(--accent-on-primary)] active:cursor-grabbing"
              >
                Drag Layer
              </motion.div>
            </div>
          </article>
        </SpotlightCard>

        <SpotlightCard className="overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4 lg:col-span-4">
          <article className="flex h-full flex-col justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setSelected(wallzify)}
              aria-label={`Open ${wallzify.title} gallery`}
              className="group relative h-[108px] w-full overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[#0b0d12]"
            >
              <Image
                src={wallzify.image}
                alt={wallzify.imageAlt}
                fill
                sizes="(max-width: 1024px) 92vw, 380px"
                className="object-cover object-[50%_18%] transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>

            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  <ScrambleText text={wallzify.title} />
                </h3>
                <button
                  type="button"
                  onClick={() => setSelected(wallzify)}
                  aria-label={`Inspect ${wallzify.title}`}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                >
                  <ArrowUpRight size={14} />
                </button>
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
                {wallzify.summary}
              </p>
            </div>
            <div className="flex flex-wrap gap-1 font-mono text-[10px] text-[var(--text-muted)]">
              {wallzify.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
        </SpotlightCard>

        <SpotlightCard className="overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-4 lg:col-span-4">
          <article className="flex h-full flex-col justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setSelected(ecommerce)}
              aria-label={`Open ${ecommerce.title} gallery`}
              className="group relative h-[108px] w-full overflow-hidden rounded-[10px] border border-[var(--border-subtle)] bg-[#161210]"
            >
              <Image
                src={ecommerce.image}
                alt={ecommerce.imageAlt}
                fill
                sizes="(max-width: 1024px) 92vw, 380px"
                className="object-cover object-top brightness-90 contrast-105 transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F0D]/55 via-transparent to-transparent"
              />
            </button>

            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate font-display text-base font-semibold leading-tight text-[var(--text-primary)]">
                  <ScrambleText text={ecommerce.title} />
                </h3>
                <button
                  type="button"
                  onClick={() => setSelected(ecommerce)}
                  aria-label={`Inspect ${ecommerce.title}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                >
                  <ArrowUpRight size={14} />
                </button>
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
                {ecommerce.summary}
              </p>
            </div>
            <div className="flex flex-wrap gap-1 font-mono text-[10px] text-[var(--text-muted)]">
              {ecommerce.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
        </SpotlightCard>
      </div>

      </div>

      {/* Desktop full-bleed transparent canvas: walks in OVER NyayBhakt from left, walks back left on scroll up */}
      {!waverUnavailable && (
        <motion.div
          initial={reduce ? false : { x: "-56vw" }}
          animate={
            reduce
              ? { x: "0vw" }
              : waverWalkBack
                ? { x: "-56vw" }
                : waverSeqActive || departActive
                  ? { x: "0vw" }
                  : { x: "-56vw" }
          }
          transition={
            reduce
              ? { duration: 0 }
              : waverWalkBack
                ? { duration: 1.5, ease: [0.28, 0.08, 0.25, 1] }
                : departActive
                  ? { duration: 0.25 }
                  : waverSeqActive
                    ? { delay: 0.4, duration: 3.0, ease: [0.22, 0.08, 0.25, 1] }
                    : { duration: 0 }
          }
          className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-1/2 lg:z-30 lg:h-full lg:w-[460px] lg:-translate-x-1/2"
        >
          <VoxelCharacter3D
            viewMode="hero"
            theme={theme}
            variant="waver"
            screenYFrac={0.315}
            sequenceActive={waverSeqActive}
            walkBack={waverWalkBack}
            departActive={departActive}
            reactionPulse={waverPulse}
            onUnavailable={() => setWaverUnavailable(true)}
          />
        </motion.div>
      )}

      {/* Case Study Inspector Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="project-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              key="project-modal-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-project-title"
              initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="isolate max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs text-[var(--accent-ink)]">
                    {selected.category}
                  </span>
                  <h3
                    id="modal-project-title"
                    className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl"
                  >
                    {selected.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close project details"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {selected.architecture}
              </p>

              <ProjectStageshowPreview project={selected} />

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {selected.highlights.map((m) => (
                  <div
                    key={m}
                    className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-3 font-mono text-xs text-[var(--text-primary)]"
                  >
                    {m}
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {selected.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
                <div className="flex flex-wrap items-center gap-4">
                  {selected.websiteUrl && (
                    <a
                      href={selected.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-ink)] hover:underline"
                    >
                      <Globe size={14} />
                      <span>{selected.websiteUrl.replace("https://", "")}</span>
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                  {selected.playStoreUrl && (
                    <a
                      href={selected.playStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-ink)] hover:underline"
                    >
                      <GooglePlayLogo size={14} />
                      <span>Google Play</span>
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                  {selected.repoUrl && (
                    <a
                      href={selected.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
                    >
                      <span>github.com/{selected.repoSlug}</span>
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-[var(--accent-on-primary)]"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
