import type { ComponentType, ReactNode } from "react";
import { ButtonLink } from "@/components/layout/button-link";

type EmptyStateProps = {
  /** `data-slot` of the block, which tests and styles look for (for example `cart-empty`). */
  slot: string;
  /** A thin line icon (Lucide); its lines draw themselves in. */
  icon: ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: true }>;
  /** An `<em>` in it is the accent word. */
  title: ReactNode;
  body: string;
  /** The way on, a link to the shop. */
  actionLabel: string;
  actionHref: string;
  /** A second way on. */
  secondAction?: { label: string; href: string };
};

/**
 * A page with nothing to show yet: the empty cart, wishlist, orders and checkout (specs/027-cart-and-
 * checkout research R6, the boards' `.empty`). An icon in a ring, a large heading, a line and one or
 * two buttons, rising in one after another as the icon draws (`empty-enter` in globals.css,
 * design-motion 2026-11-29). The buttons lead to dynamic pages, so they show the loading bar.
 */
export function EmptyState({ slot, icon: Icon, title, body, actionLabel, actionHref, secondAction }: EmptyStateProps) {
  return (
    <div
      data-slot={slot}
      className="empty-enter flex flex-col items-center px-4 pt-[72px] pb-[120px] text-center lg:px-16 lg:pt-24 lg:pb-[140px]"
    >
      <span
        aria-hidden="true"
        className="grid size-[88px] place-items-center rounded-full border border-primary/35 bg-card text-primary"
      >
        <Icon aria-hidden={true} strokeWidth={1.25} className="size-[38px]" />
      </span>
      <h2 className="mt-6 text-[34px] leading-[1.15] text-foreground">{title}</h2>
      <p className="mt-[10px] max-w-[400px] text-muted-foreground">{body}</p>
      <div className="mt-7 flex w-full max-w-[358px] flex-col gap-[10px] lg:w-auto lg:max-w-none lg:flex-row">
        <ButtonLink href={actionHref}>{actionLabel}</ButtonLink>
        {secondAction ? (
          <ButtonLink href={secondAction.href} variant="outline" arrow={false}>
            {secondAction.label}
          </ButtonLink>
        ) : null}
      </div>
    </div>
  );
}
