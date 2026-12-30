"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { Navbar } from "./Navbar";
import { CommandPalette } from "./motion/CommandPalette";
import { SectionRail } from "./motion/SectionRail";
import { SnapBounceSection } from "./motion/SnapBounceSection";
import { WatercolourBackdrop } from "./motion/WatercolourBackdrop";
import type { CharacterViewMode } from "./motion/VoxelCharacter3D";
import type { StackInteractionSignal } from "./motion/PortalStage3D";
import { setSfxEnabled, STORAGE_SFX_KEY } from "@/lib/sfx";
import type { ServiceItem } from "@/data/portfolio";
import { HeroSection } from "./sections/HeroSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { AboutSection } from "./sections/AboutSection";
import { StackSection } from "./sections/StackSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { ServicesSection } from "./sections/ServicesSection";
import { ProcessSection } from "./sections/ProcessSection";
import { GithubSection } from "./sections/GithubSection";
import { AchievementsSection } from "./sections/AchievementsSection";
import { ContactSection } from "./sections/ContactSection";

const STORAGE_THEME_KEY = "kairo-portfolio-theme-v1";

export function PortfolioWorkspace() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [sfxEnabled, setSfxState] = useState(false);
  const [characterView, setCharacterView] = useState<CharacterViewMode>("hero");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [prefillBrief, setPrefillBrief] = useState<{ key: number; text: string } | null>(null);
  const [stackSignal, setStackSignal] = useState<StackInteractionSignal>({
    count: 0,
    layer: "All",
    kind: "filter",
  });

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
        setTheme("light");
        document.documentElement.setAttribute("data-theme", "light");
      }
      const savedSfx = localStorage.getItem(STORAGE_SFX_KEY);
      if (savedSfx === "true") {
        setSfxState(true);
        setSfxEnabled(true);
      }
    } catch {
      // Ignore storage errors
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const setThemeMode = (next: "dark" | "light") => {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleTheme = () => {
    setThemeMode(theme === "dark" ? "light" : "dark");
  };

  const toggleSfx = () => {
    const next = !sfxEnabled;
    setSfxState(next);
    setSfxEnabled(next);
    try {
      localStorage.setItem(STORAGE_SFX_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleStackInteract = (
    layer: string,
    kind: "filter" | "drag" | "snap"
  ) => {
    setStackSignal((prev) => ({ count: prev.count + 1, layer, kind }));
  };

  const handleRequestService = (svc: ServiceItem) => {
    setPrefillBrief({
      key: Date.now(),
      text: `Hi Kaifi — interested in "${svc.title}" (${svc.deliverable}). Let's discuss architecture, timeline, and scope.`,
    });
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <Navbar
          sfxEnabled={sfxEnabled}
          onToggleSfx={toggleSfx}
          onOpenPalette={() => setPaletteOpen(true)}
        />

        <main className="w-full overflow-x-clip">
          <SnapBounceSection
            id="hero"
            mountAnimate
            backgroundSlot={<WatercolourBackdrop theme={theme} />}
          >
            <HeroSection
              theme={theme}
              onSetTheme={setThemeMode}
              viewMode={characterView}
              onChangeViewMode={setCharacterView}
              onOpenPalette={() => setPaletteOpen(true)}
            />
          </SnapBounceSection>

          <SnapBounceSection id="projects">
            <ProjectsSection theme={theme} />
          </SnapBounceSection>

          <SnapBounceSection id="about">
            <AboutSection theme={theme} stackSignal={stackSignal} />
          </SnapBounceSection>

          <SnapBounceSection id="stack">
            <StackSection onInteract={handleStackInteract} />
          </SnapBounceSection>

          <SnapBounceSection id="experience">
            <ExperienceSection theme={theme} />
          </SnapBounceSection>

          <SnapBounceSection id="services">
            <ServicesSection theme={theme} onRequestService={handleRequestService} />
          </SnapBounceSection>

          <SnapBounceSection id="process">
            <ProcessSection theme={theme} />
          </SnapBounceSection>

          <SnapBounceSection id="github">
            <GithubSection theme={theme} />
          </SnapBounceSection>

          <SnapBounceSection id="achievements">
            <AchievementsSection theme={theme} />
          </SnapBounceSection>

          <SnapBounceSection
            id="contact"
            className="border-b-0"
            bottomSlot={
              <footer className="mx-auto w-full max-w-[1320px] shrink-0 border-t border-[var(--border-subtle)] px-4 pt-3 pb-1 sm:px-6 lg:px-12">
                <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
                  <p className="text-xs text-[var(--text-muted)]">
                    Kaifi Ansari. Built with Next.js, Three.js, Motion, and live GitHub telemetry.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPaletteOpen(true)}
                    className="font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent-ink)]"
                  >
                    Press Cmd+K for quick navigation
                  </button>
                </div>
              </footer>
            }
          >
            <ContactSection theme={theme} prefillBrief={prefillBrief} />
          </SnapBounceSection>
        </main>

        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          theme={theme}
          onToggleTheme={toggleTheme}
          sfxEnabled={sfxEnabled}
          onToggleSfx={toggleSfx}
          onSelectViewMode={setCharacterView}
        />
        <SectionRail />
      </div>
    </MotionConfig>
  );
}
