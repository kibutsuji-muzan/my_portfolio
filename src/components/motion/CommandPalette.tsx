"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, MagnifyingGlass, Moon, Sun, X } from "@phosphor-icons/react";
import { DEFAULT_SECTION_ORDER, PROFILE } from "@/data/portfolio";
import type { CharacterViewMode } from "./VoxelCharacter3D";

interface CommandItem {
  id: string;
  label: string;
  group: "Sections" | "3D Character" | "Actions";
  shortcut?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onSelectViewMode: (view: CharacterViewMode) => void;
}

export function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  sfxEnabled,
  onToggleSfx,
  onSelectViewMode,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const reduce = useReducedMotion();

  const items = useMemo<CommandItem[]>(() => {
    const sectionItems: CommandItem[] = DEFAULT_SECTION_ORDER.map((sec) => ({
      id: `nav-${sec.id}`,
      label: `Jump to ${sec.label}`,
      group: "Sections",
      run: () => {
        document.getElementById(sec.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        onClose();
      },
    }));

    const characterItems: CommandItem[] = (
      [
        ["hero", "Hero"],
        ["front", "Front"],
        ["threeQuarter", "3/4 View"],
        ["side", "Side"],
      ] as [CharacterViewMode, string][]
    ).map(([mode, label]) => ({
      id: `char-${mode}`,
      label: `Set 3D character angle to ${label}`,
      group: "3D Character",
      run: () => {
        onSelectViewMode(mode);
        document.getElementById("hero")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        onClose();
      },
    }));

    const actionItems: CommandItem[] = [
      {
        id: "action-theme",
        label: theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
        group: "Actions",
        shortcut: "T",
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "action-sfx",
        label: sfxEnabled ? "Mute UI & 3D sound effects" : "Enable UI & 3D sound effects",
        group: "Actions",
        run: () => {
          onToggleSfx();
          onClose();
        },
      },
      {
        id: "action-email",
        label: `Copy email address (${PROFILE.email})`,
        group: "Actions",
        run: () => {
          navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
          onClose();
        },
      },
      {
        id: "action-github",
        label: `Open GitHub (${PROFILE.githubUsername})`,
        group: "Actions",
        run: () => {
          window.open(PROFILE.githubUrl, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
    ];

    return [...sectionItems, ...characterItems, ...actionItems];
  }, [onClose, onSelectViewMode, onToggleSfx, onToggleTheme, reduce, sfxEnabled, theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) || it.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[activeIdx]) {
        e.preventDefault();
        filtered[activeIdx].run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, activeIdx, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-24"
        >
          <motion.div
            key="cmd-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
              <MagnifyingGlass size={18} className="text-[var(--accent-ink)]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, rotate 3D character, or toggle theme..."
                aria-label="Search commands"
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
              >
                <X size={14} />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center font-mono text-xs text-[var(--text-muted)]">
                  No matching commands
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={item.run}
                      className="relative flex w-full items-center justify-between rounded-[12px] px-3.5 py-2.5 text-left text-sm"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="cmd-active-pill"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-[12px] bg-[var(--bg-elevated)]"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-3 text-[var(--text-primary)]">
                        {item.id === "action-theme" ? (
                          theme === "dark" ? (
                            <Sun size={15} className="text-[var(--accent-ink)]" />
                          ) : (
                            <Moon size={15} className="text-[var(--accent-ink)]" />
                          )
                        ) : (
                          <ArrowRight size={14} className="text-[var(--accent-ink)]" />
                        )}
                        <span>{item.label}</span>
                      </span>
                      <span className="relative z-10 font-mono text-[11px] text-[var(--text-muted)]">
                        {item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
