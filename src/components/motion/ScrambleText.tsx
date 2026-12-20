"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#";

interface ScrambleTextProps {
  text: string;
  className?: string;
}

export function ScrambleText({ text, className = "" }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef<number>(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  const triggerScramble = () => {
    if (reduce) return;
    cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const duration = 360;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const revealedCount = Math.floor(progress * text.length);

      let next = "";
      for (let i = 0; i < text.length; i++) {
        if (text[i] === " ") {
          next += " ";
        } else if (i < revealedCount) {
          next += text[i];
        } else {
          const glyphIndex = Math.floor((now * 0.05 + i * 7) % GLYPHS.length);
          next += GLYPHS[glyphIndex];
        }
      }
      setDisplay(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return (
    <span onMouseEnter={triggerScramble} className={className}>
      {display}
    </span>
  );
}
