"use client";

import { useState } from "react";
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
    <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
      <div className="max-w-[54ch]">
        <ShadowText
          as="h2"
          reach={0.48}
          className="font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Services
        </ShadowText>
        <p className="mt-2.5 text-base text-[var(--text-secondary)]">
          Engineering capabilities across mobile, backend APIs, and AI-enabled products. Click any scope to pre-fill a project inquiry.
        </p>
      </div>

      {/* Mobile inline companion (compact, zero void) */}
      <div className="mt-4 flex flex-col items-center lg:hidden">
        <SectionCompanion3D
          mode="services"
          theme={theme}
          seated
          actionTrigger={svcPulse}
          stageIndex={hoveredIdx}
          ariaLabel={`Package Architect 3D character showcasing ${SERVICES[hoveredIdx]?.title ?? "services"}`}
          className="h-[220px] w-[280px]"
        />
      </div>

      {/* Asymmetric 5-tile Bento Grid with seated 3D character perched on top of the right lime card */}
      <div className="relative mt-8 grid grid-cols-1 gap-4 md:grid-cols-12 lg:mt-10">
        <div className="pointer-events-none hidden lg:block lg:absolute lg:-top-[218px] lg:right-2 lg:z-20">
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[72px] left-1/2 h-2 w-24 -translate-x-1/2 rounded-full bg-black/15 blur-[3px]" />
          <SectionCompanion3D
            mode="services"
            theme={theme}
            seated
            actionTrigger={svcPulse}
            stageIndex={hoveredIdx}
            ariaLabel={`Package Architect 3D character seated on Services card showcasing ${SERVICES[hoveredIdx]?.title ?? "services"}`}
            className="h-[295px] w-[390px]"
          />
        </div>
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
              initial={reduce ? false : { opacity: 0.01, y: 10 }}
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
                className={`${surfaceClass} h-full rounded-[16px] border p-6 sm:p-7`}
              >
                <div className="flex h-full flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium ${
                          svc.highlight
                            ? "text-[var(--accent-on-primary)]/85"
                            : "text-[var(--accent-ink)]"
                        }`}
                      >
                        <Icon size={14} weight="bold" />
                        <span>{svc.deliverable}</span>
                      </span>
                      <span
                        className={`font-mono text-[11px] ${
                          svc.highlight
                            ? "text-[var(--accent-on-primary)]/75"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {svc.focus}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-semibold sm:text-2xl">
                      {svc.title}
                    </h3>

                    <p
                      className={`mt-2.5 text-sm leading-relaxed ${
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
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-transform active:scale-[0.97] ${
                        svc.highlight
                          ? "bg-[var(--accent-on-primary)] text-[var(--accent-primary)]"
                          : "border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-ink)]"
                      }`}
                    >
                      <span>Request scope</span>
                      <ArrowUpRight size={13} weight="bold" />
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
