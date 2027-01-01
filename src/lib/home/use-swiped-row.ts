"use client";

import { useEffect, type RefObject } from "react";
import { lapNear, wrap } from "./moments-flow";

/** Rows of room on each side of where it starts: nobody swipes that far before it leaves the screen. */
const LAPS = 24;
/** How much more slowly the flowers behind pass: `moments-drift` in globals.css. */
const FAR_DRIFT = 0.12;

type Piece = { element: HTMLElement; middle: number; lap: number };

/**
 * "Made for your moments" on a touch phone. The browser scrolls the row, as it does any other, so a
 * swipe is as smooth as the phone itself and never waits for the page's scripts. This only keeps it
 * without an end: every photo and canvas of flowers stands in the lap nearest to the screen, and so
 * changes its place where nobody sees it. `useEndlessRow` moves the row everywhere else.
 */
export function useSwipedRow(ref: RefObject<HTMLElement | null>, { active, isRtl }: { active: boolean; isRtl: boolean }) {
  useEffect(() => {
    const row = ref.current;
    const track = row?.querySelector<HTMLElement>(".moments-track");
    const far = track?.querySelector<HTMLElement>(".moments-far");
    const near = track?.querySelector<HTMLElement>(".moments-near");
    if (!row || !track || !far || !near || !active) return;

    const drift = CSS.supports("animation-timeline: scroll()") ? FAR_DRIFT : 0;
    let length = 0;
    let passing: Piece[] = [];
    let behind: Piece[] = [];
    /** Arabic rows scroll to offsets below zero. */
    const scrolled = () => Math.abs(row.scrollLeft);
    const scrollTo = (offset: number) => {
      row.scrollLeft = isRtl ? -offset : offset;
    };

    const stand = (piece: Piece, lap: number) => {
      if (piece.lap === lap) return;
      piece.lap = lap;
      const { style } = piece.element;
      // A photo takes a margin: a transform would shut its label in with it, behind the flowers in front.
      if (piece.element instanceof HTMLCanvasElement) style.translate = lap ? `calc(${isRtl ? -lap : lap} * var(--row)) 0` : "";
      else style.marginInlineStart = lap ? `calc(${lap} * var(--row))` : "";
    };
    const place = () => {
      const offset = scrolled();
      const centre = offset + row.clientWidth / 2 - LAPS * length;
      for (const piece of passing) stand(piece, lapNear(piece.middle, centre, length));
      for (const piece of behind) stand(piece, lapNear(piece.middle, centre - drift * offset, length));
    };
    const measure = (elements: Iterable<HTMLElement>): Piece[] =>
      Array.from(elements, (element) => {
        const middle = element.offsetLeft + element.offsetWidth / 2;
        return { element, middle: isRtl ? length - middle : middle, lap: 0 };
      });
    const measureAll = () => {
      const before = length;
      const at = before > 0 ? wrap(scrolled(), before) / before : 0;
      length = track.getBoundingClientRect().width;
      // Everything back in its first place, so it is measured there.
      for (const piece of [...passing, ...behind]) stand(piece, 0);
      passing = measure(track.querySelectorAll<HTMLElement>("li, .moments-near canvas"));
      behind = measure(far.querySelectorAll<HTMLElement>("canvas"));
      // Setting the offset stops a swipe, so only when the old one is no longer right.
      if (before > 0 && before !== length) scrollTo((LAPS + at) * length);
      place();
    };

    // Swiped before this started, it goes on from there.
    const from = scrolled();
    row.style.setProperty("--laps", String(LAPS));
    row.dataset.swipes = "";
    measureAll();
    scrollTo(LAPS * length + from);
    place();

    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting) {
          // They come in sideways, too fast to be fetched on the way.
          for (const photo of track.querySelectorAll("img")) photo.loading = "eager";
          return;
        }
        // Out of sight, back to the middle lap.
        scrollTo(LAPS * length + wrap(scrolled(), length));
      },
      { rootMargin: "15% 0px" },
    );
    const sizes = new ResizeObserver(measureAll);
    const drawings = new MutationObserver(measureAll);
    sizes.observe(track);
    for (const garden of track.querySelectorAll(".drawn-garden")) drawings.observe(garden, { childList: true });
    watch.observe(row);
    row.addEventListener("scroll", place, { passive: true });
    return () => {
      watch.disconnect();
      sizes.disconnect();
      drawings.disconnect();
      row.removeEventListener("scroll", place);
      const at = wrap(scrolled(), length);
      for (const piece of [...passing, ...behind]) stand(piece, 0);
      delete row.dataset.swipes;
      row.style.removeProperty("--laps");
      scrollTo(at);
    };
  }, [ref, active, isRtl]);
}
