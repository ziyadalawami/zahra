import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type SwitchProps = Omit<ComponentProps<"input">, "type" | "className" | "children"> & {
  /** The words beside the switch. */
  children: ReactNode;
  className?: string;
};

/**
 * The boards' on/off switch (specs/029-admin-pages research R10, `.sw`): a native checkbox drawn as
 * a 40 by 24 px track with a knob, so it works without JavaScript and is still a checkbox to screen
 * readers. The track is the field border colour while off, which stands out 3 to 1. The whole row,
 * 44 px high, is the tap area.
 */
export function Switch({ children, className, ...input }: SwitchProps) {
  return (
    <label data-slot="switch" className={cn("relative inline-flex min-h-11 w-fit cursor-pointer items-center gap-[10px] text-[15px] text-ink", className)}>
      <input type="checkbox" {...input} className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
      <span
        aria-hidden="true"
        className="relative h-6 w-10 shrink-0 rounded-full bg-input transition-colors duration-150 after:absolute after:start-[3px] after:top-[3px] after:size-[18px] after:rounded-full after:bg-card after:transition-transform after:duration-150 after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring rtl:peer-checked:after:-translate-x-4"
      />
      <span>{children}</span>
    </label>
  );
}
