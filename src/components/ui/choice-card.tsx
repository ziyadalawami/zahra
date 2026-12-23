import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ChoiceCardProps = Omit<ComponentProps<"input">, "type" | "children" | "className"> & {
  /** The card's words: a name, then any lines under it. */
  children: ReactNode;
  /** Where the radio stands beside the words: a one-line card centres it (delivery times). */
  align?: "start" | "center";
  className?: string;
  /** `data-slot` of the card, for tests; the radio itself keeps its native semantics. */
  slot?: string;
  "data-status"?: string;
};

/**
 * A choice drawn as a card (specs/027-cart-and-checkout research R9, the boards' `.radcard` and
 * `.slot`): a native radio, with the whole card as its label, so it works before hydration and
 * without JavaScript. Chosen, it has a rose border with a 1 px ring and a light rose ground, and
 * the radio itself is filled, so the state never depends on colour alone. A choice that can't be
 * made keeps readable text on a plain ground with a dashed border.
 */
export function ChoiceCard({
  children,
  align = "start",
  className,
  slot = "choice-card",
  "data-status": status,
  ...input
}: ChoiceCardProps) {
  return (
    <label
      data-slot={slot}
      data-status={status}
      className={cn(
        "group/choice relative flex cursor-pointer gap-[14px] rounded-md border border-input bg-card p-4 text-foreground transition-[border-color,background-color,box-shadow] duration-150",
        "hover:border-primary has-checked:border-primary has-checked:bg-blush-soft/60 has-checked:shadow-[0_0_0_1px_var(--primary)]",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        "has-disabled:cursor-not-allowed has-disabled:border-dashed has-disabled:bg-transparent has-disabled:hover:border-input",
        align === "center" ? "items-center" : "items-start",
        className,
      )}
    >
      <input
        type="radio"
        className={cn("size-5 shrink-0 accent-primary outline-none", align === "start" && "mt-0.5")}
        {...input}
      />
      <span className="flex min-w-0 flex-1 flex-col">{children}</span>
    </label>
  );
}
