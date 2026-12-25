"use client";

import { useEffect } from "react";

/** How long after the last scroll event the page counts as still. */
const STILL_MS = 200;
const SWAYING = ".wall-leaf, .wall-light, .shelf-place";

/**
 * Rests the swaying pictures and flowers of the home page while they are off the screen
 * (specs/030-home-depth-motion FR-037) and while the page scrolls, when nobody can see them sway but
 * a weak device would paint them again on every frame. Each place that sways gets `data-away`, which
 * pauses the CSS animation in it (globals.css, "Walls"). A shelf place is watched rather than its
 * flower, because a press puts a new flower there. Draws nothing.
 */
export function SwayRest() {
  useEffect(() => {
    const onScreen = new Set<Element>();
    let still = 0;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) onScreen.add(target);
          else onScreen.delete(target);
          target.toggleAttribute("data-away", !isIntersecting || still !== 0);
        }
      },
      { rootMargin: "10% 0px" },
    );
    for (const element of document.querySelectorAll(SWAYING)) watch.observe(element);

    const rest = () => {
      if (still === 0) for (const element of onScreen) element.setAttribute("data-away", "");
      window.clearTimeout(still);
      still = window.setTimeout(() => {
        still = 0;
        for (const element of onScreen) element.removeAttribute("data-away");
      }, STILL_MS);
    };
    window.addEventListener("scroll", rest, { passive: true });
    return () => {
      watch.disconnect();
      window.removeEventListener("scroll", rest);
      window.clearTimeout(still);
    };
  }, []);
  return null;
}
