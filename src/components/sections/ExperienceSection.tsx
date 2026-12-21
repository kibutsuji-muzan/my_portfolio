"use client";

import { useRef, useState } from "react";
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
    <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <ShadowText
            as="h2"
            reach={0.48}
            className="font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            Experience
          </ShadowText>
          <p className="mt-2.5 text-base text-[var(--text-secondary)]">
            Select a role to inspect architectural scope, stack allocation, and shipped impact.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="inline-flex h-9 items-center self-start rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ink)] sm:self-auto"
        >
          {allOpen ? "Collapse details" : "Expand all roles"}
        </button>
      </div>

      <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-start">
        <div ref={railRef} className="relative flex-1 pl-8 sm:pl-12">
          {/* Scroll-synced vertical progress rail */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-[2px] rounded-full bg-[var(--border-subtle)] sm:left-4"
          />
          {!reduce && (
            <motion.div
              aria-hidden="true"
              style={{ scaleY, transformOrigin: "top" }}
              className="absolute top-2 bottom-2 left-2.5 w-[2px] rounded-full bg-[var(--accent-ink)] sm:left-4"
            />
          )}

          <div className="space-y-5">
            {EXPERIENCES.map((exp, idx) => {
              const isOpen = openIds.includes(exp.id);
              return (
                <div key={exp.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute top-6 -left-[27px] h-3.5 w-3.5 rounded-full border-2 transition-colors sm:-left-[39px] ${
                      isOpen
                        ? "border-[var(--accent-ink)] bg-[var(--accent-primary)]"
                        : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                    }`}
                  />

                  <div
                    className={`rounded-[16px] border transition-colors ${
                      isOpen
                        ? "border-[var(--accent-ink)]/70 bg-[var(--bg-elevated)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleRole(exp.id, idx)}
                      className="flex w-full flex-col items-start justify-between gap-3 p-5 text-left sm:flex-row sm:items-center sm:p-6"
                    >
                    <div>
                      <div className="font-mono text-xs text-[var(--accent-ink)]">
                        {exp.period}
                      </div>
                      <h3 className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]">
                        {exp.role}
                      </h3>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-center">
                      <div className="text-right">
                        <div className="text-sm font-semibold text-[var(--text-primary)]">
                          {exp.company}
                        </div>
                        <div className="font-mono text-xs text-[var(--text-muted)]">
                          {exp.location}
                        </div>
                      </div>
                      <CaretDown
                        size={18}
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
                        className="border-t border-[var(--border-subtle)] px-5 pt-4 pb-6 sm:px-6"
                      >
                        <p className="max-w-[70ch] text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                          {exp.summary}
                        </p>

                        {/* Interactive Scope Distribution Bar */}
                        <div className="mt-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                            <span>Engineering Allocation</span>
                            <div className="flex flex-wrap gap-3">
                              {exp.scopeBreakdown.map((seg, sIdx) => (
                                <span key={seg.label} className="inline-flex items-center gap-1.5">
                                  <span
                                    className="h-2 w-2 rounded-full"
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
                          <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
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

                        <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {exp.highlights.map((item) => (
                            <li
                              key={item}
                              className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm"
                            >
                              {item}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {exp.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 font-mono text-[11px] text-[var(--accent-ink)]"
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

        {/* Sticky Timeline Explorer 3D companion (hidden cleanly when WebGL is unavailable so no lonely pill floats) */}
        {!companionUnavailable && (
        <div className="flex flex-col items-center overflow-visible lg:sticky lg:top-24 lg:w-[300px] lg:shrink-0">
          <SectionCompanion3D
            mode="experience"
            theme={theme}
            actionTrigger={expPulse}
            stageIndex={activeRoleIdx}
            onUnavailable={() => setCompanionUnavailable(true)}
            ariaLabel="Timeline Explorer 3D character inspecting experience roles with gears, lightbulb, laptop, and phone"
            className="h-[260px] w-[300px] sm:h-[290px] sm:w-[340px]"
          />
          <span className="-mt-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 font-mono text-[11px] text-[var(--accent-ink)]">
            {EXPERIENCES[activeRoleIdx]?.company}
          </span>
        </div>
        )}
      </div>
    </section>
  );
}
