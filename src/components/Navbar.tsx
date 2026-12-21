"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Command, List, SpeakerHigh, SpeakerSlash, X } from "@phosphor-icons/react";
import { MorphicNavbar, type NavItem } from "@/components/kokonutui/morphic-navbar";
import { DEFAULT_SECTION_ORDER, PROFILE } from "@/data/portfolio";
import { playSfx } from "@/lib/sfx";

interface NavbarProps {
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onOpenPalette: () => void;
}

const SHORT_LABELS: Record<string, string> = {
  hero: "Hero",
  projects: "Projects",
  about: "About",
  stack: "Stack",
  experience: "Exp",
  services: "Services",
  process: "Process",
  github: "GitHub",
  achievements: "Achievements",
  contact: "Contact",
};

const SPLIT_NAV_ITEMS: Record<string, NavItem> = Object.fromEntries(
  DEFAULT_SECTION_ORDER.map((sec) => [
    `#${sec.id}`,
    { name: SHORT_LABELS[sec.id] ?? sec.label },
  ])
);

export function Navbar({
  sfxEnabled,
  onToggleSfx,
  onOpenPalette,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#hero");
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = DEFAULT_SECTION_ORDER.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!els.length) return;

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
        if (bestRatio > 0) setActiveHref(`#${bestId}`);
      },
      { threshold: [0, 0.15, 0.35, 0.6] }
    );

    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {!reduce && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: "left center" }}
          className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] bg-[var(--accent-ink)]"
        />
      )}

      {/* Two floating header sections: (1) Combined brand + Cmd+K + SFX island, (2) Split MorphicNavbar */}
      <header className="pointer-events-none fixed top-3 right-0 left-0 z-40 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
          {/* Section 1: Combined brand + Command Palette + SFX pill */}
          <div className="pointer-events-auto flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 p-1 pr-1.5 text-[var(--text-primary)] shadow-[0_8px_24px_rgba(0,0,0,0.22)] backdrop-blur-md transition-colors hover:border-[var(--border-strong)]">
            <a
              href="#hero"
              onClick={() => {
                playSfx("click");
                setActiveHref("#hero");
              }}
              className="flex items-center gap-2 rounded-lg pr-2 pl-0.5 transition-opacity hover:opacity-85"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--accent-primary)] font-display text-xs font-bold text-[var(--accent-on-primary)]">
                K
              </span>
              <span className="font-display text-sm font-semibold tracking-tight">
                {PROFILE.brand}
              </span>
            </a>

            <span aria-hidden="true" className="mx-0.5 hidden h-4 w-px bg-[var(--border-subtle)] sm:inline-block" />

            <button
              type="button"
              onClick={() => {
                playSfx("click");
                onOpenPalette();
              }}
              aria-label="Open command palette"
              className="hidden h-7 items-center gap-1 rounded-full px-2 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:inline-flex"
            >
              <Command size={13} className="text-[var(--accent-ink)]" />
              <span>K</span>
            </button>

            <button
              type="button"
              onClick={onToggleSfx}
              aria-label={sfxEnabled ? "Mute UI sound effects" : "Enable UI sound effects"}
              aria-pressed={sfxEnabled}
              title={sfxEnabled ? "Sound: On" : "Sound: Muted"}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors active:scale-[0.96] ${
                sfxEnabled
                  ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              }`}
            >
              {sfxEnabled ? <SpeakerHigh size={14} /> : <SpeakerSlash size={14} />}
            </button>
          </div>

          {/* Section 2: Floating split MorphicNavbar (desktop) / Menu button (mobile) */}
          <div className="pointer-events-auto flex min-w-0 items-center">
            <div className="hidden lg:block">
              <MorphicNavbar
                items={SPLIT_NAV_ITEMS}
                activeHref={activeHref}
                onNavigate={(href) => {
                  playSfx("click");
                  setActiveHref(href);
                }}
                compact={false}
                floating={false}
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 text-[var(--text-primary)] shadow-[0_8px_24px_rgba(0,0,0,0.22)] backdrop-blur-md lg:hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mobileOpen ? "close" : "open"}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.14 }}
                  className="flex items-center justify-center"
                >
                  {mobileOpen ? <X size={18} /> : <List size={18} />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile floating split-pill drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile-nav"
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
              className="pointer-events-auto mx-auto mt-2.5 max-w-[560px] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 p-3 shadow-[0_18px_40px_rgba(0,0,0,0.35)] backdrop-blur-md lg:hidden"
            >
              <div className="flex flex-wrap gap-2">
                {DEFAULT_SECTION_ORDER.map((sec) => {
                  const active = activeHref === `#${sec.id}`;
                  return (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      onClick={() => {
                        playSfx("click");
                        setActiveHref(`#${sec.id}`);
                        setMobileOpen(false);
                      }}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-[var(--accent-ink)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {SHORT_LABELS[sec.id] ?? sec.label}
                    </a>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenPalette();
                  }}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 font-mono text-xs font-medium text-[var(--text-primary)]"
                >
                  <Command size={14} className="text-[var(--accent-ink)]" />
                  <span>Command palette</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
