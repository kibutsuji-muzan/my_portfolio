"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Pause, Play } from "@phosphor-icons/react";
import { PROCESS_BEATS } from "@/data/portfolio";
import { SectionCompanion3D } from "@/components/motion/SectionCompanion3D";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import { playSfx } from "@/lib/sfx";

interface ProcessSectionProps {
  theme?: "dark" | "light";
}

export function ProcessSection({ theme = "dark" }: ProcessSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [beatPulse, setBeatPulse] = useState(0);
  const reduce = useReducedMotion();
  const activeBeat = PROCESS_BEATS[activeIndex];
  const progressPercent = ((activeIndex + 1) / PROCESS_BEATS.length) * 100;

  useEffect(() => {
    if (!autoPlay || reduce) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROCESS_BEATS.length);
      setBeatPulse((p) => p + 1);
    }, 3200);
    return () => window.clearInterval(id);
  }, [autoPlay, reduce]);

  return (
    <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
      <div className="max-w-[54ch]">
        <ShadowText
          as="h2"
          reach={0.48}
          className="font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Development Process
        </ShadowText>
        <p className="mt-2.5 text-base text-[var(--text-secondary)]">
          Four disciplined beats from constraints to verified production delivery.
        </p>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              playSfx("click");
              setAutoPlay((p) => !p);
            }}
            aria-pressed={autoPlay}
            className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 font-mono text-xs font-medium transition-colors ${
              autoPlay
                ? "border-[var(--accent-ink)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
            }`}
          >
            {autoPlay ? <Pause size={13} weight="fill" /> : <Play size={13} weight="fill" />}
            <span>{autoPlay ? "Pause walkthrough" : "Auto-play beats"}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 flex justify-center lg:hidden">
        <SectionCompanion3D
          mode="process"
          theme={theme}
          actionTrigger={beatPulse}
          stageIndex={activeIndex}
          ariaLabel={`4-Beat Choreographer 3D character building Minecraft blocks for ${activeBeat.verb} stage`}
          className="h-[220px] w-[300px]"
        />
      </div>

      <div className="relative mt-6 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:mt-8">
        {/* Perched Minecraft builder + inspecting laptop cleanly overlapping top-right edge */}
        <div className="pointer-events-none hidden lg:block lg:absolute lg:-top-[235px] lg:right-4 lg:z-20">
          <SectionCompanion3D
            mode="process"
            theme={theme}
            actionTrigger={beatPulse}
            stageIndex={activeIndex}
            ariaLabel={`4-Beat Choreographer 3D character building Minecraft blocks for ${activeBeat.verb} stage`}
            className="h-[295px] w-[410px]"
          />
        </div>
        {/* Step Connector Bar */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden h-[2px] w-full bg-[var(--border-subtle)] sm:block"
          />
          <motion.div
            aria-hidden="true"
            animate={{ scaleX: progressPercent / 100 }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 26 }
            }
            style={{ transformOrigin: "left center" }}
            className="hidden h-[2px] -mt-[2px] bg-[var(--accent-ink)] sm:block"
          />

          <div className="mt-0 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-4">
            {PROCESS_BEATS.map((beat, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={beat.id}
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setActiveIndex(idx);
                    setBeatPulse((p) => p + 1);
                    playSfx("snap");
                  }}
                  aria-pressed={selected}
                  className={`rounded-[12px] border px-4 py-3 text-left transition-colors active:scale-[0.98] ${
                    selected
                      ? "border-[var(--accent-ink)] bg-[var(--bg-elevated)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                      selected
                        ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
                        : "bg-[var(--bg-surface)] text-[var(--text-muted)]"
                    }`}
                  >
                    {beat.verb}
                  </span>
                  <div className="mt-2 font-mono text-xs text-[var(--text-secondary)]">
                    {beat.artifact}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Beat Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeBeat.id}
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="mt-6 grid grid-cols-1 items-center gap-6 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 lg:grid-cols-12"
          >
            <div className="lg:col-span-6">
              <div className="font-mono text-[11px] text-[var(--accent-ink)]">
                STAGE 0{activeIndex + 1} / 0{PROCESS_BEATS.length} · {activeBeat.artifact}
              </div>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
                {activeBeat.verb}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {activeBeat.summary}
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-surface)]">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2 font-mono text-[10px] text-[var(--text-muted)]">
                  <span>pipeline://{activeBeat.id}</span>
                  <span className="text-[var(--status-ok)]">verified</span>
                </div>
                <div className="overflow-x-auto px-4 py-3.5 font-mono text-xs text-[var(--accent-ink)]">
                  {activeBeat.codeSnippet}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
