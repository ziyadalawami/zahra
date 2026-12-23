"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Keeps a tall sticky block reachable (specs/027-cart-and-checkout research R3). It writes the
 * block's height to `--tag-h`, and globals.css ("Summary tag") works out where it stops: 24 px under
 * the header, or higher when the block is taller than the room there, so it scrolls with the page
 * until its foot shows. Without JavaScript the block simply stops under the header.
 */
export function useTallSticky<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const block = ref.current;
    if (!block) return;
    const observer = new ResizeObserver(([entry]) => {
      block.style.setProperty("--tag-h", `${entry.borderBoxSize[0].blockSize}px`);
    });
    observer.observe(block);
    return () => observer.disconnect();
  }, []);
  return ref;
}
