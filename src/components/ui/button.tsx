import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * shadcn/ui Button, rebuilt to the boards' kit (specs/024-brand-foundation contracts/pieces.md
 * "Buttons", K `.btn`): 52 px (small 44 px), 8 px corners, the text face at 16 px medium. It lifts
 * a pixel on hover and presses to 98% (180 ms, strong ease-out); colours change over 180 ms. An
 * arrow marked `data-arrow` moves 3 px toward the end on hover. Inside a `data-ground="dark"`
 * section the outline and ghost kinds turn to paper. Focus uses the global ring from globals.css.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-[10px] rounded-md border border-transparent font-sans text-base font-medium whitespace-nowrap select-none [transition:color_200ms_ease,background-color_200ms_ease,border-color_200ms_ease,translate_200ms_var(--ease-out),scale_160ms_var(--ease-out)] hover:-translate-y-px active:translate-y-0 active:scale-[0.97] motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-55 aria-disabled:pointer-events-none aria-disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: "bg-pomegranate text-paper hover:bg-pomegranate-hover",
        paper: "bg-paper text-pomegranate",
        outline:
          "border-pomegranate/[.22] bg-transparent text-ink hover:border-ink in-data-[ground=dark]:border-paper/40 in-data-[ground=dark]:text-paper in-data-[ground=dark]:hover:border-paper",
        ghost: "text-current hover:bg-pomegranate/[.06] in-data-[ground=dark]:hover:bg-paper/[.08]",
        destructive: "bg-destructive text-paper",
      },
      size: {
        default: "h-[52px] px-[26px]",
        sm: "h-11 px-[18px] text-[15px]",
        icon: "size-11 rounded-full px-0",
      },
      full: {
        true: "w-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (e.g. a `Link`) with button styles instead of a `<button>`. */
    asChild?: boolean;
  };

function Button({ className, variant, size, full, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      className={cn(buttonVariants({ variant, size, full, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
