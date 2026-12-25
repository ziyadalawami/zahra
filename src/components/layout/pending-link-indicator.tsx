"use client";

import { useLinkStatus } from "next/link";
import { cn } from "@/lib/utils";

type PendingLinkIndicatorProps = {
  /** For a link that ends with its own words, with no room under them: the bar runs under the text. */
  under?: boolean;
  className?: string;
};

/**
 * A thin animated bar under a link while the page it opens is loading (specs/005-shop-discovery
 * research R18, constitution III). Must be rendered inside a `Link`. The bar fades in after a
 * 100 ms delay, so fast navigations don't flicker; it moves along the inline axis, so it runs
 * right to left in Arabic.
 *
 * It sits just inside the link's foot, or just below it with `under`.
 */
export function PendingLinkIndicator({ under = false, className }: PendingLinkIndicatorProps) {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      data-slot="pending-link-indicator"
      data-pending={pending || undefined}
      className={cn(
        "pointer-events-none absolute inset-x-1 h-0.5 overflow-hidden rounded-full opacity-0 transition-opacity duration-150",
        under ? "-bottom-1" : "bottom-1",
        pending && "opacity-100 delay-100",
        className,
      )}
    >
      {/* Moves only while it shows: an unseen endless animation in every link kept the page busy. */}
      <span
        className={cn(
          "block h-full w-1/3 rounded-full bg-current motion-reduce:w-full motion-reduce:animate-none",
          pending && "animate-[shop-progress_1.1s_ease-in-out_infinite]",
        )}
      />
    </span>
  );
}
