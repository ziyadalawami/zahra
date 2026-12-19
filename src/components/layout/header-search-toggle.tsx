"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type SyntheticEvent } from "react";
import { usePathname } from "@/i18n/navigation";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";
import { SearchBox } from "./search-box";

const INPUT_ID = "header-search-panel";
/** How long the row takes to roll back up (globals.css, "Phone search row"). */
const CLOSE_MS = 150;
/** How many frames to keep offering the field focus while the opened row settles. */
const FOCUS_TRIES = 20;

/**
 * Puts the cursor in the field. Chrome refuses focus while the row is still being revealed, for one
 * frame normally and for several on a busy first load, so it tries again each frame until it lands.
 */
function focusField(tries = FOCUS_TRIES) {
  const field = document.getElementById(INPUT_ID);
  if (!field || !field.closest("details")?.open) return;
  field.focus({ preventScroll: true });
  if (document.activeElement !== field && tries > 1) requestAnimationFrame(() => focusField(tries - 1));
}

/**
 * Search (specs/005-shop-discovery FR-010, research R8; at every width since 024 clarification 3):
 * a round search icon in the header that opens search in one tap: a full-width row under the
 * header on phones, a small card under the icon from 1024px. It is a native `<details>`, so it opens
 * without JavaScript; with JavaScript, opening it also focuses the field. From a pointer the row
 * unrolls from the header's edge and rolls back up before it closes (`data-closing`), so the way
 * out plays in every browser; from the keyboard it opens and closes at once.
 *
 * It closes at once when the page changes or a search's results arrive (the row belongs to the
 * page it was opened on), when the phone menu opens (mobile-menu.tsx does the same the other way),
 * and on Escape. Dragging the page puts the phone keyboard away, as native apps do: while the
 * keyboard is up the browser scrolls the visible area past the sticky header, so the header and
 * the row would slide off the screen (mobile-perf 2026-12-01).
 */
export function HeaderSearchToggle({ className }: { className?: string }) {
  const t = useTranslations("search");
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const pathname = usePathname();

  /** Closes the row with no roll-up: the page is changing, or the keyboard asked. */
  function closeAtOnce() {
    const details = detailsRef.current;
    if (!details?.open) return;
    window.clearTimeout(closeTimer.current);
    details.removeAttribute("data-closing");
    details.setAttribute("data-instant", "");
    details.open = false;
  }

  // A new page: the row closes (it stays open across pages otherwise, since the header stays).
  // Only on a real change: a row opened before the page's JavaScript loaded stays open.
  const shownPath = useRef(pathname);
  useEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    closeAtOnce();
  }, [pathname]);

  // Once the JavaScript is in: a row opened earlier gets its focus, and while the row is open,
  // dragging the page puts the keyboard away.
  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;
    // Opened by a tap before the page's JavaScript loaded: the field still gets the cursor.
    if (details.open && document.activeElement?.id !== INPUT_ID) focusField();
    function onTouchMove(event: TouchEvent) {
      const field = document.getElementById(INPUT_ID);
      if (!details?.open || document.activeElement !== field) return;
      if (event.target instanceof Node && details.contains(event.target)) return;
      field?.blur();
    }
    // Opening the phone menu takes the space under the header: the row goes at once.
    function onClick(event: Event) {
      if (event.target instanceof Element && event.target.closest('[data-slot="mobile-menu-button"]')) closeAtOnce();
    }
    document.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("click", onClick, { capture: true });
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDetailsElement>) {
    if (event.key !== "Escape" || !detailsRef.current?.open) return;
    closeAtOnce();
    detailsRef.current.querySelector("summary")?.focus({ preventScroll: true });
  }

  // Closing from a pointer: roll the row up first, then close the details.
  function handleSummaryClick(event: MouseEvent<HTMLElement>) {
    const details = detailsRef.current;
    if (!details?.open || details.hasAttribute("data-instant")) return;
    event.preventDefault();
    window.clearTimeout(closeTimer.current);
    if (details.hasAttribute("data-closing")) {
      // A second press while it rolls up opens it again.
      details.removeAttribute("data-closing");
      return;
    }
    details.setAttribute("data-closing", "");
    closeTimer.current = window.setTimeout(() => {
      details.removeAttribute("data-closing");
      details.open = false;
    }, CLOSE_MS);
  }

  function handleToggle(event: SyntheticEvent<HTMLDetailsElement>) {
    if (event.currentTarget.open) {
      // One frame later: while the row's closing transition is set up (globals.css, "Phone search
      // row"), Chrome refuses focus inside it during the toggle event itself.
      requestAnimationFrame(() => focusField());
    }
  }

  return (
    <details
      ref={detailsRef}
      data-slot="search-toggle"
      onToggle={handleToggle}
      onKeyDown={handleKeyDown}
      className={cn("group", className)}
    >
      <IconButton asChild>
      <summary
        aria-label={t("open")}
        // From the keyboard the row opens and closes at once, like every header menu; a pointer
        // gets the unroll (globals.css, "Phone search row").
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") detailsRef.current?.setAttribute("data-instant", "");
        }}
        onPointerDown={() => detailsRef.current?.removeAttribute("data-instant")}
        onClick={handleSummaryClick}
        className="press-icon cursor-pointer list-none [&::-webkit-details-marker]:hidden"
      >
        <span data-slot="icon-swap" aria-hidden="true" className="relative block size-[22px]">
          <SearchIcon strokeWidth={1.25} className="size-[22px]" />
          <XIcon strokeWidth={1.25} className="size-[22px]" />
        </span>
      </summary>
      </IconButton>
      {/* A light row under the dark header, so it takes the light-ground colours (globals.css). */}
      <div
        data-slot="search-panel"
        data-ground="light"
        // Phones: a full-width row under the header. From 1024px: a 560px card under the icons at
        // the header's end edge, styled like the account menu (owner check 2026-12-17: a bar
        // across the whole page did not look elegant).
        className="absolute inset-x-0 top-full border-b border-border bg-background px-4 py-3 shadow-sm lg:inset-x-auto lg:end-[52px] lg:mt-2 lg:w-[560px] lg:rounded-lg lg:border lg:bg-popover lg:p-2 lg:shadow-soft"
      >
        <SearchBox inputId={INPUT_ID} onSearched={closeAtOnce} />
      </div>
    </details>
  );
}
