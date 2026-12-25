"use client";

import { useEffect, useRef, useState } from "react";
import { durationFor } from "@/lib/brand/arch-mark-geometry";
import { easeOutCubic } from "@/lib/motion/easing";
import { ArchMark } from "./arch-mark";

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * The header logo's mark (logo board, contracts/board-css/logo.js): buds at rest that open while
 * the pointer is on the logo link, lowest blossom first, and close when it leaves (900 ms open,
 * 700 ms close, ease-out cubic). The blossoms are redrawn each frame, so it is a small script
 * rather than CSS; a new hover picks up from wherever the mark is. Only with a fine pointer that
 * can hover; with reduced motion the buds stay still.
 */
export function AnimatedArchMark({ height, className }: { height: number; className?: string }) {
  const [open, setOpen] = useState(0);
  const holder = useRef<HTMLSpanElement>(null);
  const current = useRef(0);

  useEffect(() => {
    const link = holder.current?.closest("a");
    if (!link) return;
    const hover = window.matchMedia(HOVER_QUERY);
    const reduced = window.matchMedia(REDUCED_QUERY);
    let frame = 0;

    const moveTo = (target: number) => {
      cancelAnimationFrame(frame);
      if (!hover.matches || reduced.matches) return;
      const from = current.current;
      const duration = durationFor(from, target);
      const start = performance.now();
      const step = (now: number) => {
        const amount = easeOutCubic((now - start) / duration);
        current.current = from + (target - from) * amount;
        setOpen(current.current);
        if (amount < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    const openMark = () => moveTo(1);
    const closeMark = () => moveTo(0);

    link.addEventListener("pointerenter", openMark);
    link.addEventListener("pointerleave", closeMark);
    return () => {
      cancelAnimationFrame(frame);
      link.removeEventListener("pointerenter", openMark);
      link.removeEventListener("pointerleave", closeMark);
    };
  }, []);

  return (
    <span ref={holder} data-slot="logo-mark" className="inline-flex">
      <ArchMark open={open} height={height} className={className} />
    </span>
  );
}
