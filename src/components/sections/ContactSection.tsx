"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Copy, PaperPlaneTilt } from "@phosphor-icons/react";
import { RollingText } from "@/components/motion/RollingText";
import { PortalStage3D } from "@/components/motion/PortalStage3D";
import { ShadowText } from "@/components/kokonutui/shadow-text";
import { PROFILE } from "@/data/portfolio";

interface ContactSectionProps {
  theme?: "dark" | "light";
  prefillBrief?: { key: number; text: string } | null;
}

export function ContactSection({ theme = "dark", prefillBrief }: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [brief, setBrief] = useState("");

  useEffect(() => {
    if (!prefillBrief?.text) return;
    setBrief(prefillBrief.text);
    setStatus("idle");
    setErrors((prev) => ({ ...prev, brief: undefined }));
  }, [prefillBrief]);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    brief?: string;
  }>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      // Clipboard API may be blocked in restricted frames
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Please enter your name.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (brief.trim().length < 12) {
      nextErrors.brief = "Share at least 12 characters about the role or project.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setStatus("sending");
    setTimeout(() => {
      setStatus("sent");
    }, 550);
  };

  return (
    <section className="mx-auto w-full max-w-[1320px] px-4 pt-12 pb-2 sm:px-6 lg:px-12 lg:pt-20">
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
            Based in {PROFILE.location}. Reach out for software engineering roles, Flutter package builds, or API integrations.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex h-11 items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 font-mono text-xs font-medium text-[var(--accent-ink)] transition-colors hover:border-[var(--accent-ink)] active:scale-[0.98]"
            >
              <span>{PROFILE.email}</span>
              {copied ? (
                <Check size={14} className="text-[var(--status-ok)]" />
              ) : (
                <Copy size={14} />
              )}
            </button>
          </div>

          <div className="mt-8 flex gap-5 font-mono text-xs text-[var(--text-secondary)]">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-primary)]"
            >
              GitHub (@{PROFILE.githubUsername})
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="hover:text-[var(--text-primary)]"
            >
              Email Direct
            </a>
          </div>
        </div>

        <div className="relative rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 lg:col-span-7">
          {/* Stage 4/9: Seated voxel character waving with coffee & mini terminal perched cleanly below navbar */}
          <div className="pointer-events-none hidden sm:block sm:absolute sm:-top-[194px] sm:right-4 sm:z-20">
            <div aria-hidden="true" className="pointer-events-none absolute bottom-[8px] left-1/2 h-2 w-24 -translate-x-1/2 rounded-full bg-black/15 blur-[3px]" />
            <PortalStage3D mode="contact" theme={theme} className="pointer-events-none relative h-[208px] w-[236px]" />
          </div>
          {status === "sent" ? (
            <div className="flex min-h-[300px] flex-col items-start justify-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3.5 py-1 font-mono text-xs font-semibold text-[var(--accent-ink)]">
                <Check size={14} weight="bold" />
                <span>Message prepared</span>
              </span>
              <h3 className="mt-4 font-display text-2xl font-semibold text-[var(--text-primary)]">
                Thank you, {name}.
              </h3>
              <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                For direct follow-up, email {PROFILE.email} or open your mail client below.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(`Portfolio Inquiry from ${name}`)}&body=${encodeURIComponent(brief)}`}
                  className="rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-on-primary)]"
                >
                  Open in email client
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setName("");
                    setEmail("");
                    setBrief("");
                  }}
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  Send another note
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-name"
                    className="text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Hiring Lead or Founder"
                    aria-invalid={Boolean(errors.name)}
                    className="h-11 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                  {errors.name && (
                    <span className="text-xs text-[var(--status-err)]">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-email"
                    className="text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    aria-invalid={Boolean(errors.email)}
                    className="h-11 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                  {errors.email && (
                    <span className="text-xs text-[var(--status-err)]">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="contact-brief"
                  className="text-xs font-semibold text-[var(--text-primary)]"
                >
                  Role or Project Brief
                </label>
                <textarea
                  id="contact-brief"
                  rows={4}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Share role details, Flutter or Python stack, or product scope..."
                  aria-invalid={Boolean(errors.brief)}
                  className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
                <span className="text-xs text-[var(--text-muted)]">
                  Messages can also be sent directly to {PROFILE.email}.
                </span>
                {errors.brief && (
                  <span className="text-xs text-[var(--status-err)]">
                    {errors.brief}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 text-sm font-semibold text-[var(--accent-on-primary)] transition-transform duration-150 hover:brightness-95 active:scale-[0.98] disabled:opacity-60"
              >
                <PaperPlaneTilt size={16} weight="bold" />
                {status === "sending" ? (
                  <span>Preparing note...</span>
                ) : (
                  <RollingText text="Start a conversation" />
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
