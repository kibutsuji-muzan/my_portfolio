"use client";

import type { ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";

interface SpotlightCardProps {
  children: ReactNode;
  backdrop?: ReactNode;
  className?: string;
}

export function SpotlightCard({ children, backdrop, className = "" }: SpotlightCardProps) {
  const mouseX = useMotionValue(-999);
  const mouseY = useMotionValue(-999);
  const reduce = useReducedMotion();

  const background = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, color-mix(in srgb, var(--accent-primary) 13%, transparent), transparent 72%)`;

  return (
    <motion.div
      onPointerMove={(e) => {
        if (reduce) return;
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
      }}
      onPointerLeave={() => {
        mouseX.set(-999);
        mouseY.set(-999);
      }}
      className={`group relative overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.32)] transition-shadow duration-200 hover:shadow-[0_20px_42px_rgba(0,0,0,0.44)] ${className}`}
    >
      {backdrop}
      {!reduce && (
        <motion.div
          aria-hidden="true"
          style={{ background }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
