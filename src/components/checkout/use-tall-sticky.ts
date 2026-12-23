"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Room between the header and the tag, and between the tag's foot and the window's (px). */
const GAP = 24;

/**
 * Keeps a tall sticky block reachable (specs/027-cart-and-checkout research R3). Its resting place
 * is 24 px under the header (globals.css, "Summary tag"); when the block is taller than the room
 * there, `--tag-top` moves it up by what doesn't fit, so it scrolls with the page until its foot
 * shows and then stops. Measured again when the block, the header's notice or the window changes size.
 * Without JavaScript the block simply stops under the header.
 */
export function useTallSticky<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const block = ref.current;
    if (!block) return;
    const measure = () => {
      block.style.removeProperty("--tag-top");
      const rest = Number.parseFloat(getComputedStyle(block).top);
      const top = window.innerHeight - block.offsetHeight - GAP;
      if (Number.isFinite(rest) && top < rest) block.style.setProperty("--tag-top", `${top}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(block);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return ref;
}
