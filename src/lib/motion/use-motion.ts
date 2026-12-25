"use client";

import { useSyncExternalStore } from "react";

/** Made once per question, so React doesn't listen again on every render. */
function mediaQuery(query: string) {
  return {
    listen: (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    matches: () => window.matchMedia(query).matches,
  };
}

/** Tailwind's `lg`, the site's one switch from phone to desktop (024 FR-002). */
const DESKTOP = mediaQuery("(width >= 64rem)");
const MOTION = mediaQuery("(prefers-reduced-motion: no-preference)");
const HOVER = mediaQuery("(hover: hover)");

function useMedia({ listen, matches }: ReturnType<typeof mediaQuery>): boolean {
  return useSyncExternalStore(listen, matches, () => false);
}

/**
 * Whether the visitor welcomes movement. False on the server and until the script starts, so what
 * the server draws is always the finished, resting state (specs/030-home-depth-motion FR-005).
 */
export function useMotionWelcome(): boolean {
  return useMedia(MOTION);
}

/** Whether the desktop layout shows. False on the server, like the phone-first CSS. */
export function useDesktop(): boolean {
  return useMedia(DESKTOP);
}

/** Whether the visitor has a pointer that can rest on things, such as a mouse. False on the server. */
export function useHover(): boolean {
  return useMedia(HOVER);
}
