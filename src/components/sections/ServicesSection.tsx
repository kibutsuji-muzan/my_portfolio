"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Browsers,
  Cpu,
  DeviceMobile,
  Package,
  PlugsConnected,
} from "@phosphor-icons/react";
import { SERVICES, type ServiceItem } from "@/data/portfolio";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { SectionCompanion3D } from "@/components/motion/SectionCompanion3D";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import { playSfx } from "@/lib/sfx";

const SERVICE_ICONS: Record<string, typeof DeviceMobile> = {
  "flutter-apps": DeviceMobile,
  "flutter-packages": Package,
  "python-apis": PlugsConnected,
  "ai-workflows": Cpu,
  "fullstack-web": Browsers,
};

interface ServicesSectionProps {
  theme?: "dark" | "light";
  onRequestService?: (service: ServiceItem) => void;
}

export function ServicesSection({ theme = "dark", onRequestService }: ServicesSectionProps) {
  const [hoveredIdx, setHoveredIdx] = useState(1);
  const [svcPulse, setSvcPulse] = useState(0);
  const reduce = useReducedMotion();

  return (
    <section className="relative flex w-full flex-col justify-center overflow-x-clip lg:h-full">
      <div className="relative mx-auto flex w-full max-w-[1320px] flex-col justify-center lg:h-full">
      <div className="relative z-20 w-full px-4 py-2 sm:px-6 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end lg:pr-[420px]">
          <div className="max-w-[54ch] lg:py-16">
            <ShadowText
              as="h2"
              reach={0.48}
              className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl lg:text-4xl"
            >
              Services
            </ShadowText>
            <p className="mt-1 text-sm text-[var(--text-secondary)] sm:text-base">
              Engineering capabilities across mobile, backend APIs, and AI-enabled products. Click any scope to pre-fill a project inquiry.
            </p>
          </div>

          <div className="flex w-full justify-center lg:hidden">
            <SectionCompanion3D
              mode="services"
              theme={theme}
              seated
              actionTrigger={svcPulse}
              stageIndex={hoveredIdx}
              ariaLabel={`Package Architect 3D character showcasing ${SERVICES[hoveredIdx]?.title ?? "services"}`}
              className="h-[260px] w-[320px]"
            />
          </div>
        </div>

      {/* Asymmetric 5-tile Bento Grid */}
      <div className="relative mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-12">
        {SERVICES.map((svc, idx) => {
          const Icon = SERVICE_ICONS[svc.id] ?? DeviceMobile;
          const spanClass =
            idx === 0
              ? "md:col-span-7"
              : idx === 1
                ? "md:col-span-5"
                : "md:col-span-4";

          const surfaceClass = svc.highlight
            ? "border-transparent bg-[var(--accent-primary)] text-[var(--accent-on-primary)]"
            : idx === 3
              ? "border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
              : idx === 2
                ? "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]";

          return (
            <motion.article
              key={svc.id}
              onMouseEnter={() => setHoveredIdx(idx)}
              initial={reduce ? false : { opacity: 0.9, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.24,
                delay: idx * 0.03,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`${spanClass} flex flex-col`}
            >
              <SpotlightCard
                backdrop={
                  idx === 0 ? (
                    <>
                      <Image
                        src="/images/sections/services-mobile.webp"
                        alt="Matte-black frameless smartphones on dark slate stone"
                        fill
                        sizes="(max-width: 1024px) 92vw, 680px"
                        className="pointer-events-none object-cover object-right opacity-[0.34]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1B1613]/95 via-[#1B1613]/72 to-[#1B1613]/25"
                      />
                    </>
                  ) : idx === 2 ? (
                    <>
                      <Image
                        src="/images/sections/services-api.webp"
                        alt="Precision dark anodized aluminum heatsink fins and braided cables"
                        fill
                        sizes="(max-width: 1024px) 92vw, 400px"
                        className="pointer-events-none object-cover object-center opacity-[0.3]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#251E1A]/94 via-[#251E1A]/75 to-[#251E1A]/45"
                      />
                    </>
                  ) : undefined
                }
                className={`${surfaceClass} h-full rounded-[16px] border p-4 sm:p-5`}
              >
                <div className="flex h-full flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-medium ${
                          svc.highlight
                            ? "text-[var(--accent-on-primary)]/85"
                            : "text-[var(--accent-ink)]"
                        }`}
                      >
                        <Icon size={13} weight="bold" />
                        <span>{svc.deliverable}</span>
                      </span>
                      <span
                        className={`font-mono text-[10px] ${
                          svc.highlight
                            ? "text-[var(--accent-on-primary)]/75"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {svc.focus}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-display text-lg font-semibold sm:text-xl">
                      {svc.title}
                    </h3>

                    <p
                      className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${
                        svc.highlight
                          ? "text-[var(--accent-on-primary)]/90"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {svc.description}
                    </p>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx("snap");
                        setHoveredIdx(idx);
                        setSvcPulse((p) => p + 1);
                        onRequestService?.(svc);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition-transform active:scale-[0.97] ${
                        svc.highlight
                          ? "bg-[var(--accent-on-primary)] text-[var(--accent-primary)]"
                          : "border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                      }`}
                    >
                      <span>Request scope</span>
                      <ArrowUpRight size={12} weight="bold" />
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </motion.article>
          );
        })}
      </div>
      </div>

      {/* Desktop full-bleed Package Architect 3D companion anchored inside max-w container */}
      <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-12 lg:z-10 lg:h-full lg:w-[460px]">
        <SectionCompanion3D
          mode="services"
          theme={theme}
          seated
          screenYFrac={0.22}
          actionTrigger={svcPulse}
          stageIndex={hoveredIdx}
          ariaLabel={`Package Architect 3D character showcasing ${SERVICES[hoveredIdx]?.title ?? "services"}`}
          className="h-full w-full"
        />
      </div>
      </div>
    </section>
  );
}
