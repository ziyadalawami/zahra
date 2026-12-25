"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionWelcome } from "@/lib/motion/use-motion";

/**
 * The shop window and the wall that rises in front of it (specs/030-home-depth-motion FR-010,
 * research R4, mock `.rise`, `.dim`). The window holds still under the header while the moments
 * slide over it. CSS decides that by the screen's size (globals.css "Window cover"), so it is so
 * from the first paint: switched on by a script, it jumped back for anyone already scrolling. It
 * needs the whole hero, down to the end of its button, on the screen, or the button would be covered
 * before anyone could reach it. That is measured here too, for larger text or the offline notice
 * (`data-too-tall` lets it go). The photo's drift and the shade are CSS too. Without JavaScript and with motion off the page scrolls as usual.
 */
export function WindowCover({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const moves = useMotionWelcome();
  const [holds, setHolds] = useState(false);

  useEffect(() => {
    const hero = ref.current?.querySelector<HTMLElement>('[data-slot="home-hero"]');
    const button = hero?.querySelector("a");
    if (!hero || !button) return;
    const measure = () => {
      // Where the header (and the offline notice) end: CSS writes it as the hero's scroll margin.
      let end = parseFloat(getComputedStyle(hero).scrollMarginTop) + button.offsetHeight;
      // Not from its box on the screen, which the entrance animation is still moving.
      for (let at: Element | null = button; at instanceof HTMLElement && at !== hero; at = at.offsetParent) {
        end += at.offsetTop;
      }
      // The root's height stays the same while a phone's address bar slides away.
      ref.current?.toggleAttribute("data-too-tall", end > document.documentElement.clientHeight);
      setHolds(getComputedStyle(hero).position === "sticky");
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(hero);
    window.addEventListener("resize", measure);
    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [moves]);

  // The keyboard can come back to the button while the wall covers it: show the window again.
  useEffect(() => {
    const hero = ref.current?.querySelector<HTMLElement>('[data-slot="home-hero"]');
    if (!hero || !holds) return;
    const uncover = (event: FocusEvent) => {
      const isKeyboard = event.target instanceof Element && event.target.matches(":focus-visible");
      if (isKeyboard && window.scrollY > 60) window.scrollTo({ top: 0, behavior: "instant" });
    };
    hero.addEventListener("focusin", uncover);
    return () => hero.removeEventListener("focusin", uncover);
  }, [holds]);

  return (
    <div ref={ref} data-slot="window-cover" className="window-cover">
      {children}
    </div>
  );
}
