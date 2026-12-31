import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One wide switch between two choices, drawn over native radios, so it works without JavaScript:
 * Add or Remove on the stock field, percent or amount on a coupon.
 */
export function SegmentedGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grid h-[52px] grid-cols-2 overflow-hidden rounded-md border border-input bg-card has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        className,
      )}
      {...props}
    />
  );
}

export function SegmentedRadio({ children, ...input }: Omit<ComponentProps<"input">, "type" | "className" | "children"> & { children: ReactNode }) {
  return (
    <label className="relative flex cursor-pointer items-center justify-center px-2 text-center text-[15px] font-medium text-ink transition-colors duration-150 not-has-checked:hover:bg-secondary has-checked:bg-primary has-checked:text-primary-foreground has-disabled:cursor-default has-disabled:not-has-checked:bg-muted has-disabled:not-has-checked:text-muted-foreground">
      <input type="radio" {...input} className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default" />
      <span>{children}</span>
    </label>
  );
}
