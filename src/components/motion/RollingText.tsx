"use client";

import { motion, useReducedMotion } from "motion/react";

interface RollingTextProps {
  text: string;
  className?: string;
}

export function RollingText({ text, className = "" }: RollingTextProps) {
  const reduce = useReducedMotion();
  const chars = Array.from(text);

  if (reduce) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      initial="rest"
      whileHover="hover"
      className={`relative inline-flex leading-[1.15] ${className}`}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex select-none overflow-hidden">
        {chars.map((char, idx) => (
          <span key={idx} className="relative inline-block overflow-hidden">
            <motion.span
              variants={{
                rest: { y: "0%" },
                hover: { y: "-100%" },
              }}
              transition={{
                duration: 0.28,
                delay: idx * 0.015,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block"
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
            <motion.span
              variants={{
                rest: { y: "100%" },
                hover: { y: "0%" },
              }}
              transition={{
                duration: 0.28,
                delay: idx * 0.015,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute inset-0 inline-block"
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          </span>
        ))}
      </span>
    </motion.span>
  );
}
