"use client";

import { useEffect } from "react";

/** How long after the last scroll event the page counts as still. */
const STILL_MS = 200;
const SWAYING = ".wall-leaf, .wall-light, .shelf-place";

/**
 * Lets the swaying pictures and flowers of the home page sway, once, while they are seen
 * (specs/030-home-depth-motion FR-037). They wait while the page scrolls, when nobody would notice
 * and a weak device would paint them again on every frame. Each place that sways gets `data-seen`,
 * which runs the CSS animation in it (globals.css, "Walls"). A shelf place is watched rather than
 * its flower, because a press puts a new flower there, which sways once too. Draws nothing.
 */
export function SwayOnce() {
  useEffect(() => {
    const onScreen = new Set<Element>();
    let still = 0;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) onScreen.add(target);
          else onScreen.delete(target);
          target.toggleAttribute("data-seen", isIntersecting && still === 0);
        }
      },
      // Well inside the screen, so the sway isn't over before it is looked at.
      { rootMargin: "-15% 0px" },
    );
    const elements = document.querySelectorAll(SWAYING);
    for (const element of elements) watch.observe(element);

    const rest = () => {
      if (still === 0) for (const element of onScreen) element.removeAttribute("data-seen");
      window.clearTimeout(still);
      still = window.setTimeout(() => {
        still = 0;
        for (const element of onScreen) element.setAttribute("data-seen", "");
      }, STILL_MS);
    };
    window.addEventListener("scroll", rest, { passive: true });
    return () => {
      watch.disconnect();
      window.removeEventListener("scroll", rest);
      window.clearTimeout(still);
      for (const element of elements) element.removeAttribute("data-seen");
    };
  }, []);
  return null;
}
