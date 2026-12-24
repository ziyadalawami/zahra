import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * A native select in the boards' `select.inp` look (specs/029-admin-pages): the text field's size,
 * border and focus with a small chevron at the end. Native, so it works without JavaScript and
 * opens the phone's own picker. `sm` is 44 px, for the staff filters.
 */
export function Select({ className, size = "default", ...props }: Omit<ComponentProps<"select">, "size"> & { size?: "default" | "sm" }) {
  return (
    <select
      data-slot="select"
      className={cn(
        "select-chevron w-full min-w-0 appearance-none rounded-md border border-input bg-card ps-[14px] pe-10 text-base text-foreground transition-[border-color,box-shadow] focus-visible:border-primary focus-visible:shadow-[0_0_0_3px_rgb(162_74_91/0.18)] disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70 aria-invalid:border-destructive aria-invalid:shadow-[0_0_0_3px_rgb(155_47_63/0.12)]",
        size === "sm" ? "h-11" : "h-[52px]",
        className,
      )}
      {...props}
    />
  );
}
