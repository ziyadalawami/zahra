"use client";

import type { MouseEventHandler, ReactNode } from "react";
import { LinkStem } from "@/components/brand/link-stem";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { isNavItemActive, type NavHref } from "@/lib/nav-items";
import { useMenuPrefetch } from "./menu-prefetch";
import { PendingLinkIndicator } from "./pending-link-indicator";

type NavLinkProps = {
  href: NavHref;
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  /** `nav`: the header (17 px). `footer`: the footer (16 px). `menu`: the phone menu. */
  tone?: "nav" | "footer" | "menu";
};

/**
 * The header's, footer's and menu's links in the decided Z3 style (specs/024-brand-foundation
 * research R8, FR-012): Alexandria light, 44 px tall, a stem with a leaf and a blossom under the
 * current page and on hover (`.link-z3` in globals.css).
 */
export function NavLink({ href, children, className, onClick, tone = "nav" }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = isNavItemActive(href, pathname);
  const prefetch = useMenuPrefetch();

  return (
    <Link
      href={href}
      prefetch={prefetch}
      aria-current={isActive ? "page" : undefined}
      data-tone={tone}
      className={cn("link-z3", className)}
      onClick={onClick}
    >
      {children}
      <LinkStem />
      {/* Shows while a dynamic page such as the shop loads (005 research R18). */}
      <PendingLinkIndicator className="text-primary" />
    </Link>
  );
}
