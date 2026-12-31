import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { blankPlaceholder } from "./input";

/** shadcn/ui Textarea in the same look as `Input` (specs/027-cart-and-checkout research R2). */
function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      placeholder={blankPlaceholder(props.dir)}
      data-slot="textarea"
      className={cn(
        "min-h-24 w-full min-w-0 rounded-md border border-input bg-card px-[14px] py-3 text-base text-foreground transition-[border-color,box-shadow] placeholder:text-muted-foreground focus-visible:border-primary focus-visible:shadow-[0_0_0_3px_rgb(162_74_91/0.18)] disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70 aria-invalid:border-destructive aria-invalid:shadow-[0_0_0_3px_rgb(155_47_63/0.12)]",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
