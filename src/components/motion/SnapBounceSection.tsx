"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

interface SnapBounceSectionProps {
  id: string;
  children: ReactNode;
  /** True for the hero section so above-the-fold settles immediately on mount. */
  mountAnimate?: boolean;
  /** Optional full-bleed background layer pinned behind the navbar & content (never bounced). */
  backgroundSlot?: ReactNode;
  /** Optional footer bar anchored cleanly inside the final snapped viewport. */
  bottomSlot?: ReactNode;
  className?: string;
}

const BOUNCE_SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 17,
  mass: 0.72,
};

/**
 * Full-viewport snap slide with a GPU-composited spring-bounce settle on arrival.
 * Desktop uses fixed 100dvh snapped slides; mobile falls back to min-h-[100dvh] to prevent clipping.
 */
export function SnapBounceSection({
  id,
  children,
  mountAnimate = false,
  backgroundSlot,
  bottomSlot,
  className = "",
}: SnapBounceSectionProps) {
  const reduce = useReducedMotion();

  const innerClass = `relative z-10 flex w-full flex-1 flex-col justify-center ${bottomSlot ? "min-h-0" : ""}`;

  return (
    <div
      id={id}
      className={`relative flex min-h-[100dvh] w-full snap-start snap-always flex-col overflow-x-clip border-b border-[var(--border-subtle)]/70 pt-[58px] pb-3 lg:h-[100dvh] lg:overflow-y-clip ${className}`}
    >
      {backgroundSlot}
      {reduce ? (
        <div className={innerClass}>{children}</div>
      ) : mountAnimate ? (
        <motion.div
          initial={{ opacity: 0.9, y: 20, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={BOUNCE_SPRING}
          className={innerClass}
        >
          {children}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0.86, y: 26, scale: 0.968 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={BOUNCE_SPRING}
          className={innerClass}
        >
          {children}
        </motion.div>
      )}
      {bottomSlot}
    </div>
  );
}
