import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type UnitInputProps = Omit<ComponentProps<"input">, "type" | "dir" | "className" | "size"> & {
  id: string;
  /** "%" or the currency's code, shown at the field's end and read out with it. */
  unit: string;
  /** `lg` for the number a page is about. */
  size?: "default" | "lg";
};

/** A number field with its unit inside it, on the staff forms. */
export function UnitInput({ unit, size = "default", "aria-describedby": describedBy, ...input }: UnitInputProps) {
  const unitId = `${input.id}-unit`;
  return (
    <div
      className={cn(
        "flex min-w-0 overflow-hidden rounded-md border border-input bg-card transition-[border-color,box-shadow] has-[input:focus-visible]:border-primary has-[input:focus-visible]:shadow-[0_0_0_3px_rgb(162_74_91/0.18)]",
        size === "lg" ? "h-16" : "h-[52px]",
        input["aria-invalid"] && "border-destructive",
      )}
    >
      <input
        type="text"
        dir="ltr"
        autoComplete="off"
        aria-describedby={[unitId, describedBy].filter(Boolean).join(" ")}
        {...input}
        className={cn(
          "w-10 min-w-0 flex-1 bg-transparent px-[14px] text-start text-ink tabular-nums outline-none",
          size === "lg" ? "text-[28px] font-light" : "text-base",
        )}
      />
      <span
        id={unitId}
        className={cn("grid shrink-0 place-items-center bg-secondary/60 px-3 font-medium text-ink", size === "lg" ? "min-w-16 text-lg" : "min-w-[52px] text-[15px]")}
      >
        {unit}
      </span>
    </div>
  );
}
