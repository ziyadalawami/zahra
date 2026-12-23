"use client";

import { useEffect } from "react";

/** From here neither phone panel covers the page. */
export const DESKTOP_QUERY = "(min-width: 1024px)";
/** What sits behind an open full-screen panel: the page, the footer and the skip link. */
const BEHIND = '#main-content, body > footer, a[href="#main-content"]';

/**
 * Keeps the page behind the phone menu and the phone search out of reach while they are open
 * (specs/026-shop-and-product FR-036, research R18): it doesn't scroll, and nothing in it takes
 * focus. `more` adds elements the panel covers, such as the rest of the header row. Everything is
 * put back on closing and from 1024px, where neither panel covers the page.
 */
export function usePageBehind(open: boolean, more?: () => readonly HTMLElement[]) {
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    let held: HTMLElement[] = [];

    function release() {
      for (const element of held) element.inert = false;
      held = [];
      document.documentElement.removeAttribute("data-page-behind");
    }
    function update() {
      release();
      if (desktop.matches) return;
      held = [...document.querySelectorAll<HTMLElement>(BEHIND), ...(more?.() ?? [])].filter((element) => !element.inert);
      for (const element of held) element.inert = true;
      document.documentElement.setAttribute("data-page-behind", "");
    }

    update();
    desktop.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      release();
    };
  }, [open, more]);
}
