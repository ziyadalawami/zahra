"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { usePathname } from "@/i18n/navigation";
import { IconButton } from "@/components/ui/icon-button";
import { saveRecentSearch } from "@/lib/search/recent-searches";
import { cn } from "@/lib/utils";
import { RecentSearches } from "./recent-searches";
import { SearchBox } from "./search-box";
import { SearchResults } from "./search-results";
import { usePageBehind } from "./use-page-behind";

const INPUT_ID = "header-search-panel";
/** How long the panel takes to roll back up (globals.css, "Search panel"). */
const CLOSE_MS = 150;
/** How many frames to keep offering the field focus while the opened panel settles. */
const FOCUS_TRIES = 20;

/**
 * Puts the cursor in the field. Chrome refuses focus while the panel is still being revealed, for one
 * frame normally and for several on a busy first load, so it tries again each frame until it lands.
 */
function focusField(tries = FOCUS_TRIES) {
  const field = document.getElementById(INPUT_ID);
  if (!field || !field.closest("details")?.open) return;
  field.focus({ preventScroll: true });
  if (document.activeElement !== field && tries > 1) requestAnimationFrame(() => focusField(tries - 1));
}

/** The rest of the header row, which the phone panel covers: every neighbour up to the row itself. */
function coveredHeader(details: HTMLElement | null): HTMLElement[] {
  const covered: HTMLElement[] = [];
  const row = details?.closest('[data-slot="header-row"]');
  for (let element = details; element && row && element !== row; element = element.parentElement) {
    for (const neighbour of element.parentElement?.children ?? []) {
      if (neighbour !== element && neighbour instanceof HTMLElement) covered.push(neighbour);
    }
  }
  return covered;
}

/** Hears the address's search part change; in its own Suspense, so pages stay static. */
function QueryWatch({ onChange }: { onChange: () => void }) {
  const search = useSearchParams().toString();
  const shown = useRef(search);
  useEffect(() => {
    if (shown.current === search) return;
    shown.current = search;
    onChange();
  }, [search, onChange]);
  return null;
}

type HeaderSearchToggleProps = {
  /** "Shop by occasion", rendered on the server so it works without JavaScript. */
  children?: ReactNode;
  className?: string;
};

/**
 * Search (specs/005-shop-discovery FR-010, research R8; rebuilt by specs/026-shop-and-product
 * research R10): a round search icon in the header that opens the search panel in one tap. On phones
 * the panel fills the screen under the offline notice, with the field in a pomegranate bar and this
 * same icon, now a cross, at the bar's end; from 1024px it is a card under the icon. It holds the
 * products for what is typed, the recent searches and the occasions. It is a native `<details>`, so
 * it opens without JavaScript; with JavaScript, opening it also focuses the field. From a pointer
 * the panel unrolls and rolls back up before it closes (`data-closing`), so the way out plays in
 * every browser; from the keyboard it opens and closes at once.
 *
 * It closes at once when the address changes (the panel belongs to the page it was opened on), when
 * the phone menu opens (mobile-menu.tsx does the same the other way), on Escape, and, on desktops,
 * when something outside it is pressed or focused. Dragging the panel puts the phone keyboard away,
 * as native apps do.
 */
export function HeaderSearchToggle({ children, className }: HeaderSearchToggleProps) {
  const t = useTranslations("search");
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  // What is in the field, for the live results.
  const [text, setText] = useState("");
  const covered = useCallback(() => coveredHeader(detailsRef.current), []);
  usePageBehind(isOpen, covered);

  /** Closes the panel with no roll-up: the page is changing, or the keyboard asked. */
  const closeAtOnce = useCallback(() => {
    const details = detailsRef.current;
    if (!details?.open) return;
    window.clearTimeout(closeTimer.current);
    details.removeAttribute("data-closing");
    details.setAttribute("data-instant", "");
    details.open = false;
  }, []);

  /** The open panel takes over what is already in the field: a search on the shop, or early typing. */
  function readField() {
    const field = document.getElementById(INPUT_ID);
    if (field instanceof HTMLInputElement) setText(field.value);
  }

  // A new page: the panel closes (it stays open across pages otherwise, since the header stays).
  // Only on a real change: a panel opened before the page's JavaScript loaded stays open.
  const shownPath = useRef(pathname);
  useEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    closeAtOnce();
  }, [pathname, closeAtOnce]);

  // Once the JavaScript is in: a panel opened earlier gets its focus, and while the panel is open,
  // dragging it puts the keyboard away.
  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;
    // Opened by a tap before the page's JavaScript loaded: the field still gets the cursor.
    if (details.open && document.activeElement?.id !== INPUT_ID) focusField();
    function onTouchMove(event: TouchEvent) {
      const field = document.getElementById(INPUT_ID);
      if (!details?.open || document.activeElement !== field) return;
      if (event.target instanceof Node && field?.contains(event.target)) return;
      field?.blur();
    }
    // The desktop card closes when something outside it is pressed.
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !details?.contains(event.target)) closeAtOnce();
    }
    // Opening the phone menu takes the space under the header: the panel goes at once.
    function onClick(event: Event) {
      if (event.target instanceof Element && event.target.closest('[data-slot="mobile-menu-button"]')) closeAtOnce();
    }
    document.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("click", onClick, { capture: true });
    };
  }, [closeAtOnce]);

  function handleKeyDown(event: KeyboardEvent<HTMLDetailsElement>) {
    if (event.key !== "Escape" || !detailsRef.current?.open) return;
    closeAtOnce();
    detailsRef.current.querySelector("summary")?.focus({ preventScroll: true });
  }

  // Tab past the card's last link closes it, so it never hides what has the focus. Nothing outside
  // takes focus while the phone panel is open.
  function handleBlur(event: FocusEvent<HTMLDetailsElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && !event.currentTarget.contains(next)) closeAtOnce();
  }

  // A link to the page already shown changes nothing, so the panel closes by itself.
  function handlePanelClick(event: MouseEvent<HTMLDivElement>) {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (link?.href === window.location.href) closeAtOnce();
  }

  // Closing from a pointer: roll the panel up first, then close the details.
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
    setIsOpen(event.currentTarget.open);
    if (event.currentTarget.open) {
      readField();
      // One frame later: while the panel's closing transition is set up (globals.css, "Search
      // panel"), Chrome refuses focus inside it during the toggle event itself.
      requestAnimationFrame(() => focusField());
    }
  }

  return (
    <details
      ref={detailsRef}
      data-slot="search-toggle"
      onToggle={handleToggle}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      // Keeps its place in the header while its control sits at the end of the phone panel's bar.
      className={cn("group size-11 shrink-0", className)}
    >
      <Suspense fallback={null}>
        <QueryWatch onChange={closeAtOnce} />
      </Suspense>
      <IconButton asChild>
      <summary
        aria-label={isOpen ? t("close") : t("open")}
        // From the keyboard the panel opens and closes at once, like every header menu; a pointer
        // gets the unroll (globals.css, "Search panel").
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") detailsRef.current?.setAttribute("data-instant", "");
        }}
        onPointerDown={() => detailsRef.current?.removeAttribute("data-instant")}
        onClick={handleSummaryClick}
        className="cursor-pointer list-none [&::-webkit-details-marker]:hidden"
      >
        <span data-slot="icon-swap" aria-hidden="true" className="relative block size-[22px]">
          <SearchIcon strokeWidth={1.25} className="size-[22px]" />
          <XIcon strokeWidth={1.25} className="size-[22px]" />
        </span>
      </summary>
      </IconButton>
      {/* A light panel in the dark header, so it takes the light-ground colours (globals.css). */}
      <div
        data-slot="search-panel"
        data-ground="light"
        onClick={handlePanelClick}
        // Phones: the whole screen under the offline notice (board ShopSearch). From 1024px: a
        // 560px card under the icons at the header's end edge, styled like the account menu.
        className="fixed inset-x-0 z-10 top-[var(--offline-notice-height,0px)] bottom-0 flex flex-col bg-background lg:absolute lg:inset-x-auto lg:end-[52px] lg:top-full lg:bottom-auto lg:mt-2 lg:max-h-[calc(100dvh-var(--header-h)-24px-var(--offline-notice-height,0px))] lg:w-[560px] lg:rounded-lg lg:border lg:border-border lg:bg-popover lg:shadow-soft"
      >
        {/* The bar leaves room at its end for the cross (globals.css, "Search panel"). */}
        <div data-slot="search-bar" className="shrink-0 bg-pomegranate py-2 ps-4 pe-[54px] lg:bg-transparent lg:p-2">
          <SearchBox
            inputId={INPUT_ID}
            onTextChange={setText}
            onSubmitted={saveRecentSearch}
            onSearched={closeAtOnce}
          />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 lg:pt-3">
          <SearchResults text={isOpen ? text : ""} onChoose={saveRecentSearch} />
          <RecentSearches onCleared={focusField} />
          {children}
        </div>
      </div>
    </details>
  );
}
