import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type IconButtonProps = ComponentProps<"button"> & {
  /** Render the child element (e.g. a `Link`) as the icon button instead of a `<button>`. */
  asChild?: boolean;
  /**
   * Text of the gold count badge, already formatted for the page's language (for the basket:
   * `formatBadgeCount`). No badge when empty. The badge is decorative: the button's own label
   * says the count.
   */
  badge?: string | null;
};

/**
 * A round 44 px icon button (specs/024-brand-foundation contracts/pieces.md "Icon button and
 * badge", K `.ib`, `.badge`): no border, the colour of its ground, a faint tint on hover
 * (pomegranate 6% on light, paper 8% inside `data-ground="dark"`, 160 ms). Lucide icons at 22 px.
 * It needs an accessible name from the caller (`aria-label` or visually hidden text).
 */
function IconButton({ className, asChild = false, badge, children, ...props }: IconButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="icon-button"
      className={cn(
        "press-icon relative inline-grid size-11 shrink-0 place-items-center rounded-[50%] border-0 bg-transparent p-0 text-current [transition:background-color_150ms_ease] hover:bg-pomegranate/[.06] in-data-[ground=dark]:hover:bg-paper/[.08] disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-[22px]",
        className,
      )}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      {badge ? <CountBadge>{badge}</CountBadge> : null}
    </Comp>
  );
}

/**
 * The gold count badge (K `.badge`), placed on an `IconButton`. Decorative: the button's own label
 * says the count. The text sits in an inner span on a one-cell grid, so the basket's count roll
 * (globals.css, "Cart count") can slide the old number out over the new one.
 */
function CountBadge({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="count-badge"
      aria-hidden="true"
      className={cn(
        "absolute end-[3px] top-[5px] box-border inline-grid h-[18px] min-w-[18px] place-items-center overflow-hidden rounded-[9px] bg-gold px-[5px] font-sans text-[11px] leading-[18px] font-medium text-pomegranate",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
    </span>
  );
}

export { CountBadge, IconButton };
