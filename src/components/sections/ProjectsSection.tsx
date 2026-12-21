"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowUpRight, Globe, GooglePlayLogo, X } from "@phosphor-icons/react";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";
import { RollingText } from "@/components/motion/RollingText";
import { ScrambleText } from "@/components/motion/ScrambleText";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { VoxelCharacter3D } from "@/components/motion/VoxelCharacter3D";
import { ProjectStageshowPreview } from "@/components/sections/ProjectStageshowPreview";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import { playSfx } from "@/lib/sfx";

const WAVER_BUBBLES = ["HI!", "Try NyayBhakt!", "Explore AnsarOud!"] as const;

const STATUTE_MAPPINGS = [
  { oldCode: "IPC 420", newCode: "BNS 318(4)", note: "Cheating & electronic records" },
  { oldCode: "CrPC 438", newCode: "BNSS 482", note: "Anticipatory bail lookup" },
  { oldCode: "IEA 65B", newCode: "BSA 63", note: "Electronic evidence admissibility" },
] as const;

const ANSAROUD_SCENTS = {
  adl: {
    name: "ADL",
    profile: "Noble Taif Rose & Assamese Agarwood",
    longevity: "18+ Hours | 35% Extrait",
  },
  kesar: {
    name: "Kesar Chai",
    profile: "Kashmiri Saffron & Spiced Assam Tea",
    longevity: "18+ Hours | Mysore Sandalwood",
  },
} as const;

interface ProjectsSectionProps {
  theme?: "dark" | "light";
}

export function ProjectsSection({ theme = "dark" }: ProjectsSectionProps) {
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [statuteIdx, setStatuteIdx] = useState(0);
  const [scentKey, setScentKey] = useState<"adl" | "kesar">("adl");
  const nyayRowRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const rowInView = useInView(nyayRowRef, { amount: 0.25 });
  const [waverSeqActive, setWaverSeqActive] = useState(false);
  const [showHiBubble, setShowHiBubble] = useState(false);
  const [bubbleIdx, setBubbleIdx] = useState(0);
  const [waverPulse, setWaverPulse] = useState(0);
  const [departActive, setDepartActive] = useState(false);
  const [waverUnavailable, setWaverUnavailable] = useState(false);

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

  // Delayed sequence: walk in (0.40s-3.40s) -> stand (3.40s-4.05s) -> wave + "HI!" (4.05s-7.25s) -> lower hand
  useEffect(() => {
    if (rowInView) {
      setWaverSeqActive(true);
    }
  }, [rowInView]);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < 120) {
        setWaverSeqActive(false);
        setDepartActive(false);
        setShowHiBubble(false);
        setBubbleIdx(0);
        return;
      }
      // Fast-scroll catchup: if visitor skips quickly past the NyayBhakt row, settle Stage 2 cleanly
      const rect = nyayRowRef.current?.getBoundingClientRect();
      if (rect && rect.bottom < 120) {
        setWaverSeqActive(true);
        setDepartActive(true);
        setShowHiBubble(false);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleWaverTap = () => {
    setWaverPulse((p) => p + 1);
    setBubbleIdx((i) => (i + 1) % WAVER_BUBBLES.length);
    setShowHiBubble(true);
    playSfx("wave");
  };

  useEffect(() => {
    if (!waverSeqActive) {
      setShowHiBubble(false);
      return;
    }
    const showTimer = window.setTimeout(() => setShowHiBubble(true), 4150);
    const hideTimer = window.setTimeout(() => setShowHiBubble(false), 7350);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [waverSeqActive]);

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
    <section className="mx-auto max-w-[1320px] overflow-visible px-4 py-16 sm:px-6 lg:px-12 lg:py-24">
      <div className="max-w-[62ch]">
        <ShadowText
          as="h2"
          reach={0.48}
          className="font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Featured Projects
        </ShadowText>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Reusable Flutter packages, offline legal tech, luxury commerce platforms, and full-stack builds.
        </p>
      </div>

      {/* Flagship Wide Split Card: Story Editor Package */}
      <motion.article
        initial={reduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mt-10"
      >
        <SpotlightCard className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-5">
              <div>
                <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--accent-ink)]">
                  {flagship.category}
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
                  <ScrambleText text={flagship.title} />
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {flagship.summary}
                </p>
                <div className="mt-5 flex flex-wrap gap-2 font-mono text-xs text-[var(--text-muted)]">
                  {flagship.highlights.map((item) => (
                    <span
                      key={item}
                      className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelected(flagship)}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ink)] active:scale-[0.98]"
                >
                  <RollingText text="Inspect architecture" />
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </div>

            <div className="relative min-h-[290px] overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-5 sm:p-7 lg:col-span-7 lg:border-t-0 lg:border-l">
              <div className="h-full overflow-hidden rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-xl">
                <div className="flex h-9 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4">
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    story_editor/lib/gesture_layer.dart
                  </span>
                  <span className="font-mono text-[11px] text-[var(--accent-ink)]">
                    Flutter Package
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2">
                  <pre className="overflow-x-auto rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs leading-relaxed text-[var(--accent-ink)]">
{`MatrixGestureDetector(
  onMatrixUpdate: (m) {
    layer.transform = m;
  },
  child: StoryTextLayer(),
);`}
                  </pre>
                  <div className="flex flex-col items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <motion.div
                      drag={!reduce}
                      dragConstraints={{ left: -30, right: 30, top: -18, bottom: 18 }}
                      dragSnapToOrigin
                      whileHover={reduce ? undefined : { scale: 1.05, rotate: 2 }}
                      whileTap={reduce ? undefined : { scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 260, damping: 24 }}
                      className="flex h-20 w-40 cursor-grab items-center justify-center rounded-[12px] bg-[var(--accent-primary)] font-mono text-xs font-semibold text-[var(--accent-on-primary)] active:cursor-grabbing"
                    >
                      Drag Story Layer
                    </motion.div>
                    <span className="mt-3 font-mono text-[11px] text-[var(--text-muted)]">
                      Matrix4 gesture node
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </motion.article>

      {/* NyayBhakt + Middle Waving Character + AnsarOud (5 / 2 / 5 Split) */}
      <div
        ref={nyayRowRef}
        className="mt-6 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
      >
        {/* NyayBhakt Card (Left) */}
        <SpotlightCard
          className={`rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 ${
            waverUnavailable ? "lg:col-span-6" : "lg:col-span-5"
          }`}
        >
          <article className="flex h-full flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                    <ScrambleText text={nyaybhakt.title} />
                  </h3>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-ink)]">
                    {nyaybhakt.category}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {nyaybhakt.websiteUrl && (
                    <a
                      href={nyaybhakt.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 font-mono text-[11px] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                    >
                      <Globe size={13} className="text-[var(--accent-ink)]" />
                      <span>nyaybhakt.com</span>
                    </a>
                  )}
                  {nyaybhakt.playStoreUrl && (
                    <a
                      href={nyaybhakt.playStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 font-mono text-[11px] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                    >
                      <GooglePlayLogo size={13} className="text-[var(--accent-ink)]" />
                      <span>Play Store</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelected(nyaybhakt)}
                    aria-label={`Inspect ${nyaybhakt.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                  >
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
              <p className="mt-2.5 max-w-[54ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                {nyaybhakt.summary}
              </p>
            </div>

            {/* Interactive Offline Statutory Crosswalk Stage */}
            <div className="mt-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="mb-3 flex flex-wrap gap-1.5">
                {STATUTE_MAPPINGS.map((item, idx) => (
                  <button
                    key={item.oldCode}
                    type="button"
                    onClick={() => setStatuteIdx(idx)}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                      statuteIdx === idx
                        ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {item.oldCode}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 font-mono text-xs">
                <span className="text-[var(--accent-ink)]">
                  {STATUTE_MAPPINGS[statuteIdx].oldCode} -&gt; {STATUTE_MAPPINGS[statuteIdx].newCode}
                </span>
                <span className="text-[var(--text-secondary)]">
                  {STATUTE_MAPPINGS[statuteIdx].note}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                <span>SQLite FTS5 Offline Corpus</span>
                <span className="text-[var(--accent-ink)]">18,869+ statutes</span>
              </div>
            </div>
          </article>
        </SpotlightCard>

        {/* Middle Waving Character + Departure Portal (collapses cleanly when WebGL is unavailable) */}
        {!waverUnavailable && (
        <div className="relative z-30 flex min-h-[320px] flex-col items-center justify-end overflow-visible lg:col-span-2 lg:min-h-[400px]">
          <motion.div
            initial={reduce ? false : { x: "-42vw", opacity: 0 }}
            animate={
              reduce || departActive
                ? { x: "0vw", opacity: 1 }
                : waverSeqActive
                  ? { x: "0vw", opacity: 1 }
                  : { x: "-42vw", opacity: 0 }
            }
            transition={
              departActive
                ? { x: { duration: 0.25 }, opacity: { duration: 0.2 } }
                : {
                    x: { duration: 3.0, delay: 0.4, ease: [0.37, 0, 0.63, 1] },
                    opacity: { duration: 0.45, delay: 0.4 },
                  }
            }
            className="pointer-events-none relative flex h-[320px] w-[220px] flex-col items-center justify-end overflow-visible sm:h-[400px] sm:w-[265px]"
          >
            {/* Delayed Thought Bubble appearing while waving or tapped */}
            <AnimatePresence>
              {showHiBubble && (
                <motion.div
                  key={`waver-hi-bubble-${bubbleIdx}`}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.55, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: 6 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  className="pointer-events-none absolute top-2 right-1 z-40 flex flex-col items-start sm:right-2"
                >
                  <div className="whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--accent-primary)] px-4 py-1.5 font-mono text-xs font-bold tracking-wider text-[var(--accent-on-primary)] shadow-lg">
                    {WAVER_BUBBLES[bubbleIdx]}
                  </div>
                  <div className="ml-2 mt-1 h-2.5 w-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--accent-primary)]" />
                  <div className="ml-1 mt-0.5 h-1.5 w-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--accent-primary)]" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Oversized transparent overlay canvas so portal ribbons & limbs never crop at card edges */}
            <div className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[390px] -translate-x-1/2 -translate-y-1/2 sm:h-[560px] sm:w-[660px]">
              <VoxelCharacter3D
                viewMode="hero"
                theme={theme}
                variant="waver"
                sequenceActive={waverSeqActive}
                departActive={departActive}
                reactionPulse={waverPulse}
                onUnavailable={() => setWaverUnavailable(true)}
              />
            </div>

            {!departActive && (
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
          className={`rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8 ${
            waverUnavailable ? "lg:col-span-6" : "lg:col-span-5"
          }`}
        >
          <article className="flex h-full flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  <ScrambleText text={ansaroud.title} />
                </h3>
                <div className="flex items-center gap-2">
                  {ansaroud.websiteUrl && (
                    <a
                      href={ansaroud.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 font-mono text-[11px] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                    >
                      <Globe size={13} className="text-[var(--accent-ink)]" />
                      <span>ansaroud.com</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelected(ansaroud)}
                    aria-label={`Inspect ${ansaroud.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                  >
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {ansaroud.summary}
              </p>
            </div>

            <div className="mt-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="mb-3 flex gap-2">
                {(["adl", "kesar"] as const).map((key) => {
                  const active = scentKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setScentKey(key)}
                      className={`relative rounded-full px-3 py-1 font-mono text-[11px] ${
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
              <div className="font-mono text-xs text-[var(--text-primary)]">
                {ANSAROUD_SCENTS[scentKey].profile}
              </div>
              <div className="mt-1 font-mono text-[11px] text-[var(--status-ok)]">
                {ANSAROUD_SCENTS[scentKey].longevity}
              </div>
            </div>
          </article>
        </SpotlightCard>
      </div>

      {/* Bottom Asymmetric Pair (5/7 Split): Wallzify & Perfume & Clothing E-Commerce */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SpotlightCard className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-5">
          <article className="flex h-full flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  <ScrambleText text={wallzify.title} />
                </h3>
                <button
                  type="button"
                  onClick={() => setSelected(wallzify)}
                  aria-label={`Inspect ${wallzify.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                >
                  <ArrowUpRight size={15} />
                </button>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {wallzify.summary}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
              {wallzify.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
        </SpotlightCard>

        <SpotlightCard className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-7">
          <article className="flex h-full flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    <ScrambleText text={ecommerce.title} />
                  </h3>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-ink)]">
                    {ecommerce.category}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(ecommerce)}
                  aria-label={`Inspect ${ecommerce.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                >
                  <ArrowUpRight size={15} />
                </button>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {ecommerce.summary}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
              {ecommerce.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
        </SpotlightCard>
      </div>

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
