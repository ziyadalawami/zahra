"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/layout/button-link";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { slideFromScroll } from "@/lib/home/strip-position";

export type OccasionStripItem = {
  slug: string;
  name: string;
  description: string;
  /** The occasion's photo, rendered on the server. */
  photo: ReactNode;
};

type OccasionStripProps = {
  occasions: readonly OccasionStripItem[];
  /** Names the group of occasion buttons for screen readers. */
  namesLabel: string;
  shopLabel: string;
  /** Beside the main button: the link to every occasion. */
  children: ReactNode;
};

/** How long after its last scroll event a tapped scroll counts as finished. */
const SETTLE_MS = 160;

/** Scrolls `row` sideways until `item` sits at its start edge, in either reading direction. */
function scrollToStart(row: HTMLElement, item: Element) {
  const rowBox = row.getBoundingClientRect();
  const itemBox = item.getBoundingClientRect();
  const style = getComputedStyle(row);
  const distance =
    style.direction === "rtl"
      ? itemBox.right - (rowBox.right - parseFloat(style.paddingRight))
      : itemBox.left - (rowBox.left + parseFloat(style.paddingLeft));
  // The glide is scrolling the visitor asked for; with reduced motion the row jumps instead.
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  row.scrollBy({ left: distance, behavior: still ? "instant" : "smooth" });
}

/**
 * "Shop by occasion" on phones and tablets (specs/025-home-and-story research R4, board `Final`):
 * the names, the row of arched photos, the description, the dots and the "Shop these flowers" link
 * all follow one current occasion, which a tap on a name or a swipe of the photos changes. Without
 * JavaScript, CSS shows every description with its name instead (R5, globals.css "Occasion strip"),
 * and each photo links to its occasion either way.
 */
export function OccasionStrip({ occasions, namesLabel, shopLabel, children }: OccasionStripProps) {
  const [current, setCurrent] = useState(0);
  const namesRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  /** Set while a tapped scroll runs: its scroll events must not pick another occasion. */
  const settling = useRef<number | undefined>(undefined);
  const shownName = useRef(0);

  useEffect(() => () => window.clearTimeout(settling.current), []);

  // Keep the current name in view when a swipe moves on to one past the edge.
  useEffect(() => {
    // Nothing to measure at load: the first name is already in view.
    if (shownName.current === current) return;
    shownName.current = current;
    const names = namesRef.current;
    const name = names?.children[current];
    if (!names || !name) return;
    const row = names.getBoundingClientRect();
    const box = name.getBoundingClientRect();
    if (box.left < row.left || box.right > row.right) scrollToStart(names, name);
  }, [current]);

  function holdUntilSettled() {
    window.clearTimeout(settling.current);
    settling.current = window.setTimeout(() => {
      settling.current = undefined;
    }, SETTLE_MS);
  }

  function choose(index: number) {
    setCurrent(index);
    const strip = stripRef.current;
    const slide = strip?.children[index];
    if (!strip || !slide) return;
    holdUntilSettled();
    scrollToStart(strip, slide);
  }

  function followScroll() {
    const strip = stripRef.current;
    if (!strip) return;
    if (settling.current !== undefined) return holdUntilSettled();
    setCurrent(slideFromScroll(strip.scrollLeft, strip.scrollWidth - strip.clientWidth, occasions.length));
  }

  /** A finger on the row takes over from a scroll that is still running. */
  function releaseScroll() {
    window.clearTimeout(settling.current);
    settling.current = undefined;
  }

  const chosen = occasions[current] ?? occasions[0];
  if (!chosen) return null;

  return (
    <div data-slot="occasion-strip">
      <div className="page-wrap mt-6">
        <div
          ref={namesRef}
          role="group"
          aria-label={namesLabel}
          className="occasion-strip-names flex gap-7 overflow-x-auto border-b border-border scrollbar-none"
        >
          {occasions.map((occasion, index) => (
            <button
              key={occasion.slug}
              type="button"
              aria-pressed={index === current}
              onClick={() => choose(index)}
              className="relative min-h-11 shrink-0 py-3 font-display text-[19px] leading-[23px] font-light whitespace-nowrap -outline-offset-2 aria-pressed:text-primary aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:bottom-1 aria-pressed:after:h-px aria-pressed:after:bg-primary"
            >
              {occasion.name}
            </button>
          ))}
        </div>
      </div>
      <ul
        ref={stripRef}
        onScroll={followScroll}
        onPointerDown={releaseScroll}
        onWheel={releaseScroll}
        className="mt-5 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 scrollbar-none"
      >
        {occasions.map((occasion) => (
          <li key={occasion.slug} className="w-[300px] shrink-0 snap-start">
            <Link
              href={`/occasions/${occasion.slug}`}
              aria-label={occasion.name}
              className="relative block h-[370px] overflow-hidden rounded-t-[150px] rounded-b-lg bg-photo-ground -outline-offset-4"
            >
              {occasion.photo}
              <PendingLinkIndicator className="inset-x-6 bottom-3 text-paper" />
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" data-slot="occasion-dots" className="mt-[14px] flex justify-center gap-[6px]">
        {occasions.map((occasion, index) => (
          <span
            key={occasion.slug}
            data-current={index === current ? "" : undefined}
            className="h-1 w-[6px] rounded-full bg-ink opacity-30 data-current:w-[18px] data-current:bg-primary data-current:opacity-100"
          />
        ))}
      </div>
      <div className="page-wrap pt-4">
        <div className="min-h-[46px]">
          {occasions.map((occasion, index) => (
            <p
              key={occasion.slug}
              data-slot="occasion-text"
              data-current={index === current ? "" : undefined}
              className="occasion-strip-text text-[15px] leading-normal text-muted-foreground"
            >
              <span className="occasion-strip-name font-medium text-foreground">{occasion.name}</span>
              {occasion.description}
            </p>
          ))}
        </div>
        <div className="mt-[14px] flex flex-wrap items-center gap-x-6 gap-y-2">
          <ButtonLink href={`/occasions/${chosen.slug}`} className="occasion-strip-shop fit-button">
            {shopLabel}
          </ButtonLink>
          {children}
        </div>
      </div>
    </div>
  );
}
