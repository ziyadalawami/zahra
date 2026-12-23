"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useTallSticky } from "./use-tall-sticky";

type SummaryTagProps = {
  /** "Summary", "Your order", "Products". */
  heading: string;
  headingId: string;
  /** `data-slot` of the tag (the cart keeps `cart-summary`). */
  slot?: string;
  className?: string;
  children: ReactNode;
};

/**
 * The kraft tag beside the cart, both checkout steps and the order (specs/027-cart-and-checkout
 * research R3, the boards' `.tagcard`): light kraft with a punched hole, a centred heading and
 * whatever the page puts in it. From `lg` it stays in view while the page scrolls, a tall one from
 * the moment its foot shows (`useTallSticky`; globals.css, "Summary tag").
 */
export function SummaryTag({ heading, headingId, slot = "summary-tag", className, children }: SummaryTagProps) {
  const ref = useTallSticky<HTMLElement>();
  return (
    <section
      ref={ref}
      data-slot={slot}
      aria-labelledby={headingId}
      className={cn("summary-tag relative rounded-md bg-kraft-light px-[22px] pt-10 pb-6 lg:sticky", className)}
    >
      <h2 id={headingId} className="text-center text-2xl leading-[1.2] text-foreground">
        {heading}
      </h2>
      {children}
    </section>
  );
}
