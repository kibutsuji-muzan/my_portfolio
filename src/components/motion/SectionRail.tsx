"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { DEFAULT_SECTION_ORDER } from "@/data/portfolio";
import { playSfx } from "@/lib/sfx";

export function SectionRail() {
  const [activeId, setActiveId] = useState<string>("hero");
  const reduce = useReducedMotion();

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = DEFAULT_SECTION_ORDER.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!elements.length) return;

    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.intersectionRatio);
        }
        let bestId = "hero";
        let bestRatio = -1;
        for (const sec of DEFAULT_SECTION_ORDER) {
          const r = ratios.get(sec.id) ?? 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestId = sec.id;
          }
        }
        if (bestRatio > 0) setActiveId(bestId);
      },
      { threshold: [0, 0.2, 0.45, 0.7] }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Section quick jump"
      className="pointer-events-none fixed top-1/2 right-3 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      {DEFAULT_SECTION_ORDER.map((sec) => {
        const active = sec.id === activeId;
        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => {
              playSfx("click");
              document
                .getElementById(sec.id)
                ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
            }}
            aria-label={`Jump to ${sec.label}`}
            aria-current={active ? "location" : undefined}
            title={sec.label}
            className="group pointer-events-auto relative flex h-4 w-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--accent-ink)]"
          >
            <span
              className="pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-2.5 py-0.5 font-mono text-[10px] text-[var(--text-primary)] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {sec.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-200 ${
                active
                  ? "h-2.5 w-2.5 bg-[var(--accent-primary)] ring-2 ring-[var(--accent-ink)]/40"
                  : "h-1.5 w-1.5 bg-[var(--border-strong)] group-hover:bg-[var(--text-primary)]"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
