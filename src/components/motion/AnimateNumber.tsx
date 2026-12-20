"use client";

import { useEffect, useState } from "react";
import { useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";

interface AnimateNumberProps {
  value: number;
  decimals?: number;
  formatLocale?: boolean;
  className?: string;
}

export function AnimateNumber({
  value,
  decimals = 0,
  formatLocale = true,
  className = "",
}: AnimateNumberProps) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 180, damping: 24 });
  const [rendered, setRendered] = useState(value);

  useEffect(() => {
    if (reduce) {
      setRendered(value);
      return;
    }
    mv.set(value);
  }, [value, reduce, mv]);

  useMotionValueEvent(spring, "change", (latest) => {
    if (!reduce) {
      setRendered(latest);
    }
  });

  const formatted =
    decimals > 0
      ? rendered.toFixed(decimals)
      : formatLocale
        ? Math.round(rendered).toLocaleString()
        : String(Math.round(rendered));

  return <span className={`tabular-nums ${className}`}>{formatted}</span>;
}
