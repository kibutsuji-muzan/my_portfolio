"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { PROFILE } from "@/data/portfolio";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import { playSfx } from "@/lib/sfx";

export function AboutSection() {
  const [photoMode, setPhotoMode] = useState<"portrait" | "desk">("portrait");
  const reduce = useReducedMotion();

  return (
    <section className="mx-auto max-w-[1320px] px-4 pt-16 pb-4 sm:px-6 lg:px-12 lg:pt-24 lg:pb-6">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <Image
                src={
                  photoMode === "portrait"
                    ? "/images/studio-portrait.jpg"
                    : "/images/workspace-hardware.jpg"
                }
                alt={
                  photoMode === "portrait"
                    ? "Kaifi Ansari developer studio portrait"
                    : "Developer workstation hardware setup"
                }
                fill
                className="object-cover transition-transform duration-500"
                priority={false}
              />
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-3">
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {photoMode === "portrait" ? PROFILE.name : "Workstation"}
              </span>
              <div className="flex gap-1.5">
                {(["portrait", "desk"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPhotoMode(mode)}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
                      photoMode === mode
                        ? "bg-[var(--accent-primary)] text-[var(--accent-on-primary)] font-semibold"
                        : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {mode === "portrait" ? "Portrait" : "Desk"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <ShadowText
            as="h2"
            reach={0.48}
            className="font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          >
            About Me
          </ShadowText>

          <p className="mt-5 font-display text-xl font-semibold leading-snug text-[var(--accent-ink)] sm:text-2xl">
            Cross-platform engineer building scalable Flutter apps, reusable packages, and backend APIs.
          </p>

          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--text-secondary)]">
            {PROFILE.summary} Based in {PROFILE.location}, seeking impactful roles across Flutter, Python, Backend, AI, and Software Engineering.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="/KaifiAnsari_Resume.pdf"
              download="KaifiAnsari_Resume.pdf"
              onClick={() => playSfx("snap")}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 font-mono text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.98]"
            >
              <span>Download Resume PDF</span>
              <ArrowUpRight size={14} weight="bold" />
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Reusable Package Architecture
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Focused on clean state management, plugin hooks, and modular Flutter packages built for real product teams.
              </p>
            </div>

            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Full-Stack &amp; API Delivery
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Bridging mobile apps and Next.js interfaces with Python, Laravel, and authenticated REST APIs in startup cycles.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
