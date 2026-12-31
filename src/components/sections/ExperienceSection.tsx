"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { CaretDown } from "@phosphor-icons/react";
import { EXPERIENCES } from "@/data/portfolio";
import { SectionCompanion3D } from "@/components/motion/SectionCompanion3D";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import { playSfx } from "@/lib/sfx";

interface ExperienceSectionProps {
  theme?: "dark" | "light";
}

export function ExperienceSection({ theme = "dark" }: ExperienceSectionProps) {
  const [openIds, setOpenIds] = useState<string[]>([EXPERIENCES[0].id]);
  const [expPulse, setExpPulse] = useState(0);
  const [activeRoleIdx, setActiveRoleIdx] = useState(0);
  const [companionUnavailable, setCompanionUnavailable] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 80%", "end 45%"],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 200, damping: 28 });

  const allOpen = openIds.length === EXPERIENCES.length;

  const toggleRole = (id: string, idx: number) => {
    playSfx("click");
    setActiveRoleIdx(idx);
    setExpPulse((p) => p + 1);
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    playSfx("snap");
    setExpPulse((p) => p + 1);
    setOpenIds(allOpen ? [EXPERIENCES[0].id] : EXPERIENCES.map((e) => e.id));
  };

  return (
    <section className="relative flex w-full flex-col justify-center overflow-x-clip lg:h-full">
      <div className="relative mx-auto flex w-full max-w-[1320px] flex-col justify-center lg:h-full">
      <div className="relative z-20 w-full px-4 py-2 sm:px-6 lg:px-12 lg:pr-[390px]">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <ShadowText
            as="h2"
            reach={0.48}
            className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl"
          >
            Experience
          </ShadowText>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Select a role to inspect architectural scope, stack allocation, and shipped impact.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="inline-flex h-8 items-center self-start rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 font-mono text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ink)] sm:self-auto"
        >
          {allOpen ? "Collapse details" : "Expand all roles"}
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-center">
        <div
          ref={railRef}
          className={`relative flex-1 pl-7 sm:pl-10 ${allOpen ? "lg:max-h-[540px] lg:overflow-y-auto lg:pr-2" : ""}`}
        >
          {/* Scroll-synced vertical progress rail */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-[2px] rounded-full bg-[var(--border-subtle)] sm:left-3.5"
          />
          {!reduce && (
            <motion.div
              aria-hidden="true"
              style={{ scaleY, transformOrigin: "top" }}
              className="absolute top-2 bottom-2 left-2.5 w-[2px] rounded-full bg-[var(--accent-ink)] sm:left-3.5"
            />
          )}

          <div className="space-y-3">
            {EXPERIENCES.map((exp, idx) => {
              const isOpen = openIds.includes(exp.id);
              return (
                <div key={exp.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute top-5 -left-[23px] h-3 w-3 rounded-full border-2 transition-colors sm:-left-[31px] ${
                      isOpen
                        ? "border-[var(--accent-ink)] bg-[var(--accent-primary)]"
                        : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                    }`}
                  />

                  <div
                    className={`relative overflow-hidden rounded-[14px] border transition-colors ${
                      isOpen
                        ? "border-[var(--accent-ink)]/70 bg-[var(--bg-elevated)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {isOpen && (
                      <>
                        <Image
                          src="/images/sections/experience-studio.webp"
                          alt="Dim evening studio desk with ultrawide monitor and brass pen"
                          fill
                          sizes="(max-width: 1024px) 92vw, 760px"
                          className="pointer-events-none object-cover object-right opacity-[0.18]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#251E1A]/95 via-[#251E1A]/85 to-[#251E1A]/55"
                        />
                      </>
                    )}
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleRole(exp.id, idx)}
                      className="relative z-10 flex w-full flex-col items-start justify-between gap-2 px-4 py-3 text-left sm:flex-row sm:items-center sm:px-5 sm:py-3.5"
                    >
                    <div>
                      <div className="font-mono text-[11px] text-[var(--accent-ink)]">
                        {exp.period}
                      </div>
                      <h3 className="mt-0.5 font-display text-lg font-semibold text-[var(--text-primary)]">
                        {exp.role}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="text-right">
                        <div className="text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
                          {exp.company}
                        </div>
                        <div className="font-mono text-[10px] text-[var(--text-muted)]">
                          {exp.location}
                        </div>
                      </div>
                      <CaretDown
                        size={16}
                        className={`text-[var(--text-secondary)] transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[var(--accent-ink)]" : ""
                        }`}
                      />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key={`${exp.id}-body`}
                        initial={reduce ? { opacity: 1 } : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                        className="relative z-10 border-t border-[var(--border-subtle)] px-4 pt-3 pb-4 sm:px-5"
                      >
                        <p className="max-w-[70ch] text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                          {exp.summary}
                        </p>

                        {/* Interactive Scope Distribution Bar */}
                        <div className="mt-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[var(--text-muted)]">
                            <span>Engineering Allocation</span>
                            <div className="flex flex-wrap gap-2.5">
                              {exp.scopeBreakdown.map((seg, sIdx) => (
                                <span key={seg.label} className="inline-flex items-center gap-1">
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{
                                      backgroundColor:
                                        sIdx === 0
                                          ? "var(--accent-primary)"
                                          : sIdx === 1
                                            ? "var(--status-ok)"
                                            : "var(--text-secondary)",
                                    }}
                                  />
                                  <span className="text-[var(--text-secondary)]">
                                    {seg.label} ({seg.pct}%)
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                            {exp.scopeBreakdown.map((seg, sIdx) => (
                              <motion.div
                                key={seg.label}
                                initial={reduce ? false : { width: 0 }}
                                animate={{ width: `${seg.pct}%` }}
                                transition={{ duration: 0.45, delay: sIdx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                                style={{
                                  backgroundColor:
                                    sIdx === 0
                                      ? "var(--accent-primary)"
                                      : sIdx === 1
                                        ? "var(--status-ok)"
                                        : "var(--text-secondary)",
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {exp.highlights.map((item) => (
                            <li
                              key={item}
                              className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs leading-snug text-[var(--text-primary)]"
                            >
                              {item}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {exp.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--accent-ink)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>

        {/* Mobile Timeline Explorer 3D companion */}
        {!companionUnavailable && (
        <div className="flex flex-col items-center overflow-visible lg:hidden">
          <SectionCompanion3D
            mode="experience"
            theme={theme}
            actionTrigger={expPulse}
            stageIndex={activeRoleIdx}
            onUnavailable={() => setCompanionUnavailable(true)}
            ariaLabel="Timeline Explorer 3D character inspecting experience roles with gears, lightbulb, laptop, and phone"
            className="h-[310px] w-[335px]"
          />
          <span className="-mt-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-0.5 font-mono text-[10px] text-[var(--accent-ink)]">
            {EXPERIENCES[activeRoleIdx]?.company}
          </span>
        </div>
        )}
      </div>
      </div>

      {/* Desktop full-bleed Timeline Explorer 3D companion anchored inside max-w container */}
      {!companionUnavailable && (
        <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-4 lg:z-10 lg:h-full lg:w-[430px]">
          <SectionCompanion3D
            mode="experience"
            theme={theme}
            screenYFrac={0.5}
            actionTrigger={expPulse}
            stageIndex={activeRoleIdx}
            onUnavailable={() => setCompanionUnavailable(true)}
            ariaLabel="Timeline Explorer 3D character inspecting experience roles with gears, lightbulb, laptop, and phone"
            className="h-full w-full"
          />
          <span className="absolute bottom-[22%] left-1/2 -translate-x-1/2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-0.5 font-mono text-[10px] text-[var(--accent-ink)]">
            {EXPERIENCES[activeRoleIdx]?.company}
          </span>
        </div>
      )}
      </div>
    </section>
  );
}
