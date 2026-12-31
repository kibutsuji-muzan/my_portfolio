"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowCounterClockwise, DotsSixVertical } from "@phosphor-icons/react";
import { STACK_TILES } from "@/data/portfolio";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import { playSfx } from "@/lib/sfx";

const LAYERS = ["All", "Mobile & UI", "Backend & APIs", "Tools & Concepts"] as const;
type LayerFilter = (typeof LAYERS)[number];

interface StackSectionProps {
  onInteract?: (layer: string, kind: "filter" | "drag" | "snap") => void;
}

export function StackSection({ onInteract }: StackSectionProps) {
  const [filter, setFilter] = useState<LayerFilter>("All");
  const [resetKey, setResetKey] = useState(0);
  const canvasRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const visibleTiles =
    filter === "All"
      ? STACK_TILES
      : STACK_TILES.filter((tile) => tile.layer === filter);

  return (
    <section className="mx-auto w-full max-w-[1320px] px-4 py-2 sm:px-6 lg:px-12">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <ShadowText
            as="h2"
            reach={0.48}
            className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl"
          >
            Technical Skills
          </ShadowText>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Filter by engineering layer or throw any skill card inside the physics canvas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {LAYERS.map((layer) => {
            const active = filter === layer;
            return (
              <button
                key={layer}
                type="button"
                onClick={() => {
                  setFilter(layer);
                  playSfx("click");
                  onInteract?.(layer, "filter");
                }}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "text-[var(--accent-on-primary)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="stack-filter-pill"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[var(--accent-primary)]"
                  />
                )}
                <span className="relative z-10">{layer}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setResetKey((k) => k + 1);
              playSfx("snap");
              onInteract?.(filter, "snap");
            }}
            aria-label="Reset dragged stack tiles"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
          >
            <ArrowCounterClockwise size={13} />
            <span>Snap back</span>
          </button>
        </div>
      </div>

      <div
        ref={canvasRef}
        key={resetKey}
        className="relative mt-4 grid grid-cols-1 gap-3 overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 md:grid-cols-6"
      >
        <Image
          src="/images/sections/stack-desk.webp"
          alt="Dark walnut desk with matte mechanical keyboard and smartphone"
          fill
          sizes="(max-width: 1280px) 100vw, 1224px"
          className="pointer-events-none object-cover object-center opacity-[0.18]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#120F0D]/60 via-[#120F0D]/45 to-[#120F0D]/75"
        />
        {visibleTiles.map((tile) => {
          const colSpan =
            tile.span === "wide" ? "md:col-span-3" : "md:col-span-2";
          return (
            <motion.div
              key={tile.id}
              layout={!reduce}
              drag={!reduce}
              dragConstraints={canvasRef}
              dragElastic={0.14}
              whileDrag={{ scale: 1.03, zIndex: 25 }}
              onDragEnd={() => {
                playSfx("snap");
                onInteract?.(tile.layer, "drag");
              }}
              whileHover={reduce ? undefined : { y: -2 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className={`${colSpan} relative z-10 ${
                reduce ? "" : "cursor-grab active:cursor-grabbing"
              }`}
            >
              <SpotlightCard
                className={`h-full rounded-[12px] border p-4 ${
                  tile.accent
                    ? "border-[var(--accent-ink)]/60 bg-[var(--bg-elevated)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                }`}
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-ink)]">
                        {tile.layer}
                      </span>
                      <DotsSixVertical
                        size={15}
                        className="text-[var(--text-muted)]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-2.5 font-display text-lg font-semibold text-[var(--text-primary)]">
                      {tile.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                      {tile.detail}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tile.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
