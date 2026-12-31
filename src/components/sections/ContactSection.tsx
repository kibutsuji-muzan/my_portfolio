"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Check,
  Copy,
  EnvelopeSimple,
  InstagramLogo,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { RollingText } from "@/components/motion/RollingText";
import { PortalStage3D } from "@/components/motion/PortalStage3D";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import { PROFILE } from "@/data/portfolio";

interface ContactSectionProps {
  theme?: "dark" | "light";
  prefillBrief?: { key: number; text: string } | null;
}

export function ContactSection({ theme = "dark", prefillBrief }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);

  const whatsappHref = prefillBrief?.text
    ? `${PROFILE.whatsappUrl}?text=${encodeURIComponent(prefillBrief.text)}`
    : PROFILE.whatsappUrl;

  const emailHref = prefillBrief?.text
    ? `mailto:${PROFILE.email}?subject=${encodeURIComponent("Project Inquiry")}&body=${encodeURIComponent(prefillBrief.text)}`
    : `mailto:${PROFILE.email}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      // Clipboard API may be blocked in restricted frames
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="relative flex w-full flex-col justify-center overflow-x-clip lg:h-full">
      {/* Subtle dusk studio photograph blended seamlessly behind left copy */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/images/sections/contact-desk.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-bottom -scale-x-100 opacity-[0.42]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#120F0D]/55 via-[#120F0D]/80 to-[#120F0D]/95" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#120F0D] via-transparent to-[#120F0D]/90" />
      </div>
      <div className="relative mx-auto flex w-full max-w-[1320px] flex-col justify-center lg:h-full">
      <div className="relative z-20 w-full px-4 pt-12 pb-2 sm:px-6 lg:px-12 lg:pt-36">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[var(--status-ok)]">
            <span className="h-2 w-2 rounded-full bg-[var(--status-ok)]" />
            <span>Open to Flutter, Python, AI &amp; SWE Roles</span>
          </div>

          <ShadowText
            as="h2"
            reach={0.55}
            className="mt-4 font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl"
          >
            Start a conversation.
          </ShadowText>

          <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-[var(--text-secondary)]">
            Based in {PROFILE.location}. Reach out directly for software engineering roles, Flutter package builds, or API integrations.
          </p>

          <div className="mt-6 flex items-center gap-5 font-mono text-xs text-[var(--text-secondary)]">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              GitHub (@{PROFILE.githubUsername})
            </a>
          </div>
        </div>

        <div className="relative rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:col-span-7">
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Direct Channels
          </div>

          {prefillBrief?.text && (
            <p className="mt-3 rounded-[10px] border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs leading-relaxed text-[var(--text-primary)]">
              Prefilled scope ready in WhatsApp and Email: &ldquo;{prefillBrief.text}&rdquo;
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full bg-[var(--accent-primary)] px-6 text-sm font-semibold text-[var(--accent-on-primary)] transition-transform duration-150 hover:brightness-95 active:scale-[0.98]"
            >
              <WhatsappLogo size={20} weight="fill" />
              <RollingText text={`WhatsApp · ${PROFILE.whatsapp}`} />
            </a>

            <a
              href={emailHref}
              className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 text-sm font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-ink)] active:scale-[0.98]"
            >
              <EnvelopeSimple size={19} weight="bold" className="text-[var(--accent-ink)]" />
              <span>Email</span>
            </a>

            <a
              href={PROFILE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram (@${PROFILE.instagramHandle})`}
              title={`@${PROFILE.instagramHandle}`}
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.98]"
            >
              <InstagramLogo size={21} weight="regular" />
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              {PROFILE.email}
            </span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 font-mono text-[11px] font-medium text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-ink)] active:scale-[0.98]"
            >
              {copied ? (
                <>
                  <Check size={13} className="text-[var(--status-ok)]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span>Copy email</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      </div>

      {/* Desktop full-bleed seated waving character anchored inside max-w container */}
      <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-8 lg:z-30 lg:h-full lg:w-[380px]">
        <PortalStage3D
          mode="contact"
          theme={theme}
          screenYFrac={0.28}
          className="pointer-events-none relative h-full w-full"
        />
      </div>
      </div>
    </section>
  );
}
