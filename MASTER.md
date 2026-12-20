# MASTER.md - Developer Portfolio Design System

## Design Read & Dials
- **Design Read:** Developer & design-engineer portfolio for engineering leads, founders, and technical recruiters, with a kinetic obsidian-studio and interactive-telemetry language inspired by KokonutUI, Anime.js, Motion.dev, and Bklit, built with Next.js, Tailwind v4, Motion (`motion/react`), and Stageshow-framed product previews.
- **Dials:** `DESIGN_VARIANCE: 8` | `MOTION_INTENSITY: 8` | `VISUAL_DENSITY: 5`
- **Visual Thesis:** Obsidian studio canvas (`#0B0D10`) with stepped graphite surfaces (`#13161C` and `#1A1F28`) and crisp 1px borders (`#262D38`), paired with a single calibrated electric chartreuse accent (`#D4FF2A` on dark, `#3B5900` text/border and `#D4FF2A` action fill on light), `Space Grotesk` display type, `Plus Jakarta Sans` UI/body copy, `JetBrains Mono` strictly for code, shortcuts, and tabular telemetry, locked `12px`/`16px`/`9999px` radii, and full dual-mode parity.
- **Interaction Thesis:** Spring-driven interactive transitions (`stiffness: 260, damping: 24`) for WebGL 3D particle orb physics, rolling-text buttons, animated numbers, command palette navigation, and draggable stack tiles; snappy UI micro-transitions (`140ms cubic-bezier(0.2, 0, 0, 1)`), scroll-progress timeline scrubbing, and instant static degradation under `prefers-reduced-motion`; zero linear bouncing loops, zero decorative glowing halos, and zero layout-property CSS animations.
- **Allowed Patterns:** Hairline 1px structural borders, monospace labels strictly for code/shortcuts/tabular figures, subtle dot-matrix canvas background in Hero and GitHub telemetry stage, interactive WebGL 3D particle orb.

---

## Color Tokens & Contrast Verification

| Token | Dark Value | Light Value | Role | Verified Contrast |
|---|---|---|---|---|
| `--bg-canvas` | `#0B0D10` | `#F6F7F9` | Page ground | - |
| `--bg-surface` | `#13161C` | `#FCFDFF` | Primary card & stage surface | - |
| `--bg-elevated` | `#1A1F28` | `#ECEFF4` | Raised satellite, active pill, hover surface | - |
| `--border-subtle` | `#262D38` | `#DCE1E8` | Structural 1px borders | - |
| `--border-strong` | `#384252` | `#B8C2CF` | Interactive borders & active outlines | - |
| `--text-primary` | `#F3F5F8` | `#11141A` | Headlines & primary body | `17.8:1` (dark), `17.2:1` (light) |
| `--text-secondary` | `#9AA5B4` | `#4B5565` | Secondary copy & labels | `7.5:1` (dark), `7.3:1` (light) |
| `--text-muted` | `#8C97A8` | `#5B6576` | Captions & metadata | `6.2:1` (dark), `5.4:1` (light) |
| `--accent-primary` | `#D4FF2A` | `#D4FF2A` | Primary CTA fill & focal indicators | `#0B0D10` on `#D4FF2A` = `16.8:1` |
| `--accent-ink` | `#D4FF2A` | `#3B5900` | Accent text/icons on surface | `16.8:1` (dark), `7.6:1` (light) |
| `--accent-soft` | `#1D2610` | `#ECF5C8` | Active badge / selection fill | `13.1:1` (dark), `10.2:1` (light) |
| `--status-ok` | `#34D399` | `#047857` | Availability & passing checks | `10.6:1` (dark), `5.4:1` (light) |
| `--status-warn` | `#FBBF24` | `#B45309` | Caution states | `11.7:1` (dark), `5.0:1` (light) |
| `--status-err` | `#F87171` | `#B91C1C` | Form error & validation states | `6.9:1` (dark), `6.4:1` (light) |

---

## Typography Scale

- **Display (`Space Grotesk`, weights 500/600/700):**
  - `display-hero`: `56px` desktop / `38px` mobile, line-height `1.06`, tracking `-0.03em`
  - `display-h2`: `36px` desktop / `28px` mobile, line-height `1.12`, tracking `-0.025em`
  - `display-h3`: `22px`, line-height `1.25`, tracking `-0.015em`
- **Body (`Plus Jakarta Sans`, weights 400/500/600):**
  - `body-lg`: `18px`, line-height `1.6`
  - `body-base`: `16px`, line-height `1.65`
  - `body-sm`: `14px`, line-height `1.55`
- **Mono (`JetBrains Mono`, weights 400/500, strictly code / shortcuts / tabular numbers):**
  - `mono-sm`: `13px`, line-height `1.5`
  - `mono-xs`: `11px`, line-height `1.4`, tabular-nums

---

## Spacing, Radii & Motion

- **Base unit:** `4px` (`4, 8, 12, 16, 20, 24, 32, 48, 64, 96, 120`)
- **Container:** `max-w-[1320px]`, horizontal padding `24px` mobile / `48px` desktop
- **Radii (Locked Scale):**
  - `radius-sm`: `8px` (inputs, compact pills, inner tiles)
  - `radius-md`: `12px` (cards, bento items, stageshow satellites)
  - `radius-lg`: `16px` (hero windows, featured stages, section containers in reorder mode)
  - `radius-pill`: `9999px` (primary/secondary buttons, filter tabs, floating layout dock)
- **Motion Tokens:**
  - `--ease-snappy`: `cubic-bezier(0.2, 0, 0, 1)`
  - `--ease-out-expo`: `cubic-bezier(0.16, 1, 0.3, 1)`
  - `--dur-micro`: `140ms`
  - `--dur-ui`: `240ms`
  - `--dur-reveal`: `420ms`
  - Spring reorder/drag: `{ type: "spring", stiffness: 260, damping: 24, mass: 0.9 }`

---

## 10-Section Order & Layout Family Map

1. **01 Hero** (`Essential`) - Asymmetric Kinetic Split (50/50) + Interactive WebGL 3D Particle Orb (`Sphere / Helix / Torus / Lattice`)
2. **02 Featured Projects** (`Essential`) - Flagship Wide Window Stage + Asymmetric 2-Col Staggered Showcase + Shared-Layout Modal
3. **03 About Me** (`Essential`) - Editorial Split with Studio Photography & Focus Mode Switcher
4. **04 Tech Stack** (`Essential`) - Pointer-Reactive Spotlight & Draggable Bento Canvas
5. **05 Experience** (`Essential`) - Scroll-Synced Timeline Rail + Expandable Role Cards
6. **06 Services** (`High`) - Asymmetric 5-Tile Bento Grid (2+3 rhythm, varied surfaces)
7. **07 Development Process** (`Medium`) - 4-Beat Interactive Choreography Stage with SVG Path
8. **08 GitHub & Open Source** (`High`) - Bklit-Inspired Telemetry Dashboard (Animated Numbers + Heatmap + Scrubbable Chart)
9. **09 Achievements** (`Medium`) - Interactive Tilted Deck + Verified Milestone Ledger
10. **10 Contact** (`Essential`) - Split Availability Studio & 5-State Accessible Composer
