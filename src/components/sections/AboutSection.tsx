"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { PROFILE } from "@/data/portfolio";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import {
  PortalStage3D,
  type StackInteractionSignal,
} from "@/components/motion/PortalStage3D";
import { playSfx } from "@/lib/sfx";

interface AboutSectionProps {
  theme: "dark" | "light";
  stackSignal: StackInteractionSignal;
}

export function AboutSection({ theme, stackSignal }: AboutSectionProps) {
  const [photoMode, setPhotoMode] = useState<"portrait" | "desk">("portrait");
  const reduce = useReducedMotion();

  return (
    <section className="relative flex w-full flex-col justify-center overflow-x-clip lg:h-full">
      <div className="relative z-20 mx-auto w-full max-w-[1320px] px-4 py-2 sm:px-6 lg:px-12 lg:pr-[430px]">
        <div className="relative z-20 grid grid-cols-1 items-center gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6">
          <div>
            <div className="overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="relative h-[300px] w-full overflow-hidden sm:h-[340px] lg:h-[390px]">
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

              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-3.5 py-2.5">
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  {photoMode === "portrait" ? PROFILE.name : "Workstation"}
                </span>
                <div className="flex gap-1.5">
                  {(["portrait", "desk"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPhotoMode(mode)}
                      className={`rounded-full px-3 py-0.5 font-mono text-[11px] transition-colors ${
                        photoMode === mode
                          ? "bg-[var(--accent-primary)] font-semibold text-[var(--accent-on-primary)]"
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
            initial={reduce ? false : { opacity: 0.9, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="min-w-0"
          >
            <ShadowText
              as="h2"
              reach={0.48}
              className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl"
            >
              About Me
            </ShadowText>

            <p className="mt-3 font-display text-lg font-semibold leading-snug text-[var(--accent-ink)] sm:text-xl">
              Cross-platform engineer building scalable Flutter apps, reusable packages, and backend APIs.
            </p>

            <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {PROFILE.summary} Based in {PROFILE.location}, seeking impactful roles across Flutter, Python, Backend, AI, and Software Engineering.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href="/KaifiAnsari_Resume.pdf"
                download="KaifiAnsari_Resume.pdf"
                onClick={() => playSfx("snap")}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 font-mono text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.98]"
              >
                <span>Download Resume PDF</span>
                <ArrowUpRight size={14} weight="bold" />
              </a>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Package Architecture
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Clean state management, plugin hooks, and modular Flutter packages for real teams.
                </p>
              </div>

              <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Full-Stack &amp; APIs
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Bridging mobile apps and Next.js with Python, Laravel, and authenticated REST APIs.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Mobile Portal Arrival 3D stage */}
          <div className="relative flex h-[340px] items-center justify-center overflow-visible sm:h-[380px] lg:hidden">
            <PortalStage3D
              mode="arrival"
              theme={theme}
              stackSignal={stackSignal}
              className="pointer-events-none relative h-full w-full"
            />
          </div>
        </div>

        {/* Desktop full-bleed Portal Arrival 3D stage anchored inside max-w container right beside About copy */}
        <div className="pointer-events-none hidden lg:block lg:absolute lg:top-1/2 lg:right-4 lg:z-10 lg:h-[100dvh] lg:w-[540px] lg:-translate-y-1/2">
          <PortalStage3D
            mode="arrival"
            theme={theme}
            stackSignal={stackSignal}
            screenYFrac={0.52}
            className="pointer-events-none relative h-full w-full"
          />
        </div>
      </div>
    </section>
  );
}
