import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** specs/028-account-auth-errors research R3: one ground and text colour per kind. */
const KINDS = {
  pending: "bg-kraft-light text-warning",
  preparing: "bg-secondary text-secondary-foreground",
  out: "bg-sky text-sky-foreground",
  done: "bg-sage text-success",
  neutral: "bg-stone text-muted-foreground",
  failed: "bg-secondary text-destructive",
} as const;

export type StatusKind = keyof typeof KINDS;

/**
 * A status as a small label (the boards' `.st`): a soft ground, a dot and the word, which says what
 * the colour does. The order, payment and review badges draw it, and so does "Default" on an address.
 */
export function StatusPill({ kind, className, children, ...props }: ComponentProps<"span"> & { kind: StatusKind }) {
  return (
    <span
      data-slot="status-pill"
      {...props}
      className={cn(
        "inline-flex h-[26px] w-fit shrink-0 items-center gap-[6px] rounded-[6px] px-[10px] text-[13px] leading-none font-medium whitespace-nowrap before:size-[6px] before:rounded-full before:bg-current before:content-['']",
        KINDS[kind],
        className,
      )}
    >
      {children}
    </span>
  );
}
