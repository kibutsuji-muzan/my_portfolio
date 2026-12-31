"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowsOutSimple, Check, Database, Drop, MagnifyingGlass, ShoppingBag } from "@phosphor-icons/react";
import type { ProjectItem } from "@/data/portfolio";
import { playSfx } from "@/lib/sfx";

const NYAY_CASES = [
  {
    query: "IPC 420",
    bns: "BNS 318(4)",
    title: "Cheating & dishonestly inducing delivery",
    latency: "0.4 ms",
  },
  {
    query: "CrPC 438",
    bns: "BNSS 482",
    title: "Direction for grant of anticipatory bail",
    latency: "0.3 ms",
  },
  {
    query: "IEA 65B",
    bns: "BSA 63",
    title: "Admissibility of electronic records",
    latency: "0.5 ms",
  },
  {
    query: "IPC 302",
    bns: "BNS 103(1)",
    title: "Punishment for murder",
    latency: "0.3 ms",
  },
] as const;

const VIAL_OPTIONS = [
  { id: "adl", label: "ADL", notes: "Taif Rose · Assam Oud", strength: "35% Extrait" },
  { id: "kesar", label: "Kesar Chai", notes: "Kashmiri Saffron · Assam Tea", strength: "32% Extrait" },
  { id: "mysore", label: "Sandalwood Reserve", notes: "Mysore Heartwood · Amber", strength: "38% Extrait" },
  { id: "vetiver", label: "Kannauj Ruh", notes: "Rain-soaked Vetiver · Musk", strength: "30% Extrait" },
] as const;

export function ProjectStageshowPreview({ project }: { project: ProjectItem }) {
  const [nyayIdx, setNyayIdx] = useState(0);
  const [selectedVials, setSelectedVials] = useState<string[]>(["adl", "kesar", "mysore"]);
  const [editorTransform, setEditorTransform] = useState<"idle" | "tilt" | "zoom">("idle");
  const [cacheMode, setCacheMode] = useState<"network" | "cached">("cached");
  const [cartStep, setCartStep] = useState<"catalog" | "bag" | "checkout">("bag");
  const [shotIdx, setShotIdx] = useState(0);

  useEffect(() => {
    setShotIdx(0);
  }, [project.id]);

  const gallery = project.gallery ?? [{ src: project.image, alt: project.imageAlt, caption: project.title }];
  const activeShot = gallery[shotIdx] ?? gallery[0];

  const galleryStrip = (
    <div className="mt-5 overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
      <div className="relative h-56 w-full overflow-hidden bg-[var(--bg-elevated)] sm:h-64">
        <Image
          key={activeShot.src}
          src={activeShot.src}
          alt={activeShot.alt}
          fill
          sizes="(max-width: 768px) 92vw, 700px"
          className="object-contain p-2"
        />
      </div>
      {gallery.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
          {gallery.map((shot, idx) => (
            <button
              key={shot.src}
              type="button"
              onClick={() => {
                setShotIdx(idx);
                playSfx("click");
              }}
              className={`rounded-full px-3 py-1 font-mono text-[10px] transition-colors ${
                idx === shotIdx
                  ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {shot.caption}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  if (project.id === "nyaybhakt") {
    const active = NYAY_CASES[nyayIdx];
    return (
      <>
        {galleryStrip}
        <div className="mt-4 overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-primary)]">
            <Database size={13} className="text-[var(--accent-ink)]" />
            <span>Chamber OS · SQLite FTS5</span>
          </div>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--status-ok)]">
            Offline · 0ms net
          </span>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-2.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
            <MagnifyingGlass size={14} className="text-[var(--accent-ink)]" />
            <span className="font-mono text-xs text-[var(--text-primary)]">{active.query}</span>
            <span className="ml-auto font-mono text-[10px] text-[var(--text-muted)]">
              {active.latency}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {NYAY_CASES.map((item, idx) => (
              <button
                key={item.query}
                type="button"
                onClick={() => {
                  setNyayIdx(idx);
                  playSfx("click");
                }}
                className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                  idx === nyayIdx
                    ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.query}
              </button>
            ))}
          </div>

          <motion.div
            key={active.bns}
            initial={{ opacity: 0.5, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3"
          >
            <div>
              <div className="font-mono text-xs font-semibold text-[var(--accent-ink)]">
                {active.query} -&gt; {active.bns}
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {active.title}
              </div>
            </div>
            <span className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[10px] text-[var(--text-muted)]">
              18,869+ indexed
            </span>
          </motion.div>
        </div>
      </div>
      </>
    );
  }

  if (project.id === "ansaroud") {
    const toggleVial = (id: string) => {
      playSfx("snap");
      setSelectedVials((prev) => {
        if (prev.includes(id)) {
          return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
        }
        return prev.length >= 3 ? [...prev.slice(1), id] : [...prev, id];
      });
    };

    const chosen = VIAL_OPTIONS.filter((v) => selectedVials.includes(v.id));

    return (
      <>
        {galleryStrip}
        <div className="mt-4 overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-primary)]">
            <Drop size={13} className="text-[var(--accent-ink)]" />
            <span>Discovery Coffret Builder · {chosen.length}/3 vials</span>
          </div>
          <span className="font-mono text-[10px] text-[var(--status-ok)]">
            18+ Hr Longevity
          </span>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap gap-2">
            {VIAL_OPTIONS.map((vial) => {
              const active = selectedVials.includes(vial.id);
              return (
                <button
                  key={vial.id}
                  type="button"
                  onClick={() => toggleVial(vial.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                    active
                      ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  {active && <Check size={11} weight="bold" />}
                  <span>{vial.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {chosen.map((vial, idx) => (
              <motion.div
                key={vial.id}
                layout
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                  <span>SLOT 0{idx + 1}</span>
                  <span className="text-[var(--accent-ink)]">10ml</span>
                </div>
                <div className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                  {vial.label}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {vial.notes}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      </>
    );
  }

  if (project.id === "story-editor") {
    return (
      <>
        {galleryStrip}
        <div className="mt-4 overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-primary)]">
            <ArrowsOutSimple size={13} className="text-[var(--accent-ink)]" />
            <span>Matrix4 Canvas Stage</span>
          </div>
          <div className="flex gap-1.5">
            {(["idle", "tilt", "zoom"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setEditorTransform(mode);
                  playSfx("snap");
                }}
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] capitalize ${
                  editorTransform === mode
                    ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex h-36 items-center justify-center p-4">
          <motion.div
            animate={
              editorTransform === "tilt"
                ? { rotate: -9, scale: 1.04, x: 14 }
                : editorTransform === "zoom"
                  ? { rotate: 4, scale: 1.18, x: -8 }
                  : { rotate: 0, scale: 1, x: 0 }
            }
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="rounded-[12px] border border-[var(--accent-ink)] bg-[var(--accent-primary)] px-5 py-3 font-mono text-xs font-semibold text-[var(--accent-on-primary)] shadow-lg"
          >
            StoryTextLayer.matrix4
          </motion.div>
        </div>
      </div>
      </>
    );
  }

  return (
    <>
      {galleryStrip}
      <div className="mt-4 overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5">
        <span className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-primary)]">
          <ShoppingBag size={13} className="text-[var(--accent-ink)]" />
          <span>{project.id === "wallzify" ? "Image Cache Pipeline" : "Storefront Flow"}</span>
        </span>
        {project.id === "wallzify" ? (
          <div className="flex gap-1.5">
            {(["network", "cached"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setCacheMode(m);
                  playSfx("click");
                }}
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] capitalize ${
                  cacheMode === m
                    ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex gap-1.5">
            {(["catalog", "bag", "checkout"] as const).map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => {
                  setCartStep(step);
                  playSfx("click");
                }}
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] capitalize ${
                  cartStep === step
                    ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                {step}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between px-4 py-4 font-mono text-xs">
        {project.id === "wallzify" ? (
          <>
            <span className="text-[var(--text-secondary)]">
              {cacheMode === "cached" ? "Disk LRU decode · 120Hz grid ready" : "Remote CDN fetch · Progressive fade"}
            </span>
            <span className="text-[var(--accent-ink)]">
              {cacheMode === "cached" ? "2.1 ms" : "84 ms"}
            </span>
          </>
        ) : (
          <>
            <span className="text-[var(--text-secondary)]">
              {cartStep === "catalog"
                ? "SKU variants & fragrance attributes"
                : cartStep === "bag"
                  ? "Optimistic quantity & REST sync"
                  : "Laravel order validation & receipt"}
            </span>
            <span className="text-[var(--status-ok)]">Active Stage</span>
          </>
        )}
      </div>
    </div>
    </>
  );
}
