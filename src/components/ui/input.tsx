import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type InputProps = Omit<ComponentProps<"input">, "size"> & {
  /** `sm` is 44 px, for a field in a row beside a small button (the coupon, staff filters). */
  size?: "default" | "sm";
};

/**
 * An empty `dir="auto"` field counts as English, so on an Arabic page its cursor would wait on the
 * wrong side. The blank placeholder lets globals.css ("Empty fields") see that it is empty.
 */
export function blankPlaceholder(dir: string | undefined): string | undefined {
  return dir === "auto" ? " " : undefined;
}

/**
 * shadcn/ui Input in the boards' `.inp` look (specs/027-cart-and-checkout research R2): 52 px tall,
 * 8 px corners, the `input` border (3:1 contrast, 024 D-08), a rose border with a soft halo in
 * focus on top of the global ring, and the error colour when `aria-invalid`. On kraft the caller
 * adds `border-muted-foreground`, which keeps 3:1 there.
 */
function Input({ className, type, size = "default", ...props }: InputProps) {
  return (
    <input
      type={type}
      placeholder={blankPlaceholder(props.dir)}
      data-slot="input"
      className={cn(
        "w-full min-w-0 rounded-md border border-input bg-card px-[14px] text-base text-foreground transition-[border-color,box-shadow] placeholder:text-muted-foreground focus-visible:border-primary focus-visible:shadow-[0_0_0_3px_rgb(162_74_91/0.18)] disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70 aria-invalid:border-destructive aria-invalid:shadow-[0_0_0_3px_rgb(155_47_63/0.12)]",
        size === "sm" ? "h-11" : "h-[52px]",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
