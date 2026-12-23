"use client";

import { useTranslations } from "next-intl";
import { IconButton } from "@/components/ui/icon-button";
import { useEffect, useRef, useState, type FocusEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { CloseIcon } from "@/components/icons/close-icon";
import { MenuIcon } from "@/components/icons/menu-icon";
import { usePathname } from "@/i18n/navigation";
import { NAV_ITEMS } from "@/lib/nav-items";
import { MenuPrefetchContext } from "./menu-prefetch";
import { NavLink } from "./nav-link";
import { usePageBehind } from "./use-page-behind";

const PANEL_ID = "mobile-menu-panel";
const DESKTOP_QUERY = "(min-width: 1024px)";
/** How long the panel takes to slide out (globals.css, "Phone menu"). */
const CLOSE_MS = 200;
/** How long the panel takes to slide in (globals.css, "Phone menu"). */
const OPEN_MS = 300;

type MobileMenuProps = {
  /** Under the main pages: the account links, then the foot. */
  children: ReactNode;
  className?: string;
};

/**
 * Disclosure menu for screens narrower than 1024px (FR-018, contracts/ui-shell.md; rebuilt from
 * the board `ShopMenu`, specs/026-shop-and-product FR-034, research R18). The panel fills the screen
 * under the header bar, which keeps the basket and this button, now a cross; it scrolls when it is
 * taller than the screen. It slides in from the inline-end side, so it mirrors in RTL, and back out
 * the same way; from the keyboard it opens and closes at once (globals.css, "Phone menu";
 * design-motion 2026-11-29). On closing, the panel stays shown (`data-state="closed"`) while it
 * slides out, then becomes `hidden`, so the way out plays in every browser, not only where
 * `display` can be animated.
 */
export function MobileMenu({ children, className }: MobileMenuProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  // Shown while open and while sliding out.
  const [isShown, setIsShown] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  // Open and done sliding in: only then may the links prefetch (menu-prefetch.tsx).
  const [isSettled, setIsSettled] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on route change (adjusting state during render, not in an effect).
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsOpen(false);
  }
  if (isOpen && !isShown) setIsShown(true);
  if (!isOpen && isSettled) setIsSettled(false);

  // Let the links prefetch once the panel has slid in.
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => setIsSettled(true), OPEN_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Hide the panel once it has slid out (at once when closed from the keyboard).
  useEffect(() => {
    if (isOpen || !isShown) return;
    const instant = buttonRef.current?.hasAttribute("data-instant") ?? false;
    const timer = window.setTimeout(() => setIsShown(false), instant ? 0 : CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen, isShown]);

  // While open the page behind stays put and out of reach.
  usePageBehind(isOpen);

  // Move focus into the panel when it opens.
  useEffect(() => {
    if (isOpen) {
      panelRef.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  // Escape closes and returns focus; reaching desktop width closes.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        buttonRef.current?.setAttribute("data-instant", "");
        setIsOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
      }
    }
    const desktop = window.matchMedia(DESKTOP_QUERY);
    function handleViewportChange(event: MediaQueryListEvent) {
      if (event.matches) setIsOpen(false);
    }

    // The phone search covers the whole screen, this menu included: the menu goes at once.
    function handleClick(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest('[data-slot="search-toggle"] > summary')) {
        buttonRef.current?.setAttribute("data-instant", "");
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("click", handleClick, { capture: true });
    desktop.addEventListener("change", handleViewportChange);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("click", handleClick, { capture: true });
      desktop.removeEventListener("change", handleViewportChange);
    };
  }, [isOpen]);

  function close() {
    setIsOpen(false);
  }

  // Choosing anything in the panel closes it.
  function handlePanelClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.target instanceof Element && event.target.closest("a, button")) close();
  }

  // Shift+Tab before the button closes the menu at once, like the account menu (UX audit
  // 2026-11-30). A click on a blank part of the panel moves focus nowhere (`relatedTarget` is null)
  // and keeps it open.
  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (!isOpen || !(next instanceof Node) || event.currentTarget.contains(next)) return;
    buttonRef.current?.setAttribute("data-instant", "");
    setIsOpen(false);
  }

  return (
    <div className={className} onBlur={handleBlur}>
      <IconButton
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={PANEL_ID}
        aria-label={isOpen ? t("closeMenu") : t("openMenu")}
        onClick={() => setIsOpen((open) => !open)}
        // From the keyboard the icon and the panel change at once, like every header menu
        // (globals.css, "Icon swap" and "Phone menu").
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") event.currentTarget.setAttribute("data-instant", "");
        }}
        onPointerDown={(event) => event.currentTarget.removeAttribute("data-instant")}
        data-slot="mobile-menu-button"
        className="press-icon"
      >
        <span data-slot="icon-swap" aria-hidden="true" className="relative block size-[22px]">
          <MenuIcon className="size-[22px]" />
          <CloseIcon className="size-[22px]" />
        </span>
      </IconButton>

      <div
        ref={panelRef}
        id={PANEL_ID}
        hidden={!isShown}
        data-state={isOpen ? "open" : "closed"}
        // Closed but still sliding out: out of reach for keyboard and screen readers.
        inert={!isOpen}
        data-slot="mobile-menu-panel"
        className="fixed inset-x-0 top-[calc(var(--header-h)+var(--offline-notice-height,0px))] bottom-0 z-40 overflow-y-auto overscroll-contain bg-pomegranate"
      >
        <MenuPrefetchContext value={isSettled ? undefined : false}>
          <div className="flex min-h-full flex-col" onClick={handlePanelClick}>
            <nav aria-label={t("mainNavigation")} className="px-4 pt-6">
              <ul>
                {/* The logo above leads home, as on desktop. */}
                {NAV_ITEMS.filter((item) => item.href !== "/").map((item) => (
                  <li key={item.href}>
                    <NavLink href={item.href} tone="menu">
                      {t(item.labelKey)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            {children}
          </div>
        </MenuPrefetchContext>
      </div>
    </div>
  );
}
