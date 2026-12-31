"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toLatinDigits } from "@/lib/catalog/price-input";
import { cn } from "@/lib/utils";

type NumberStepperProps = {
  id: string;
  name: string;
  defaultValue: string;
  /** Where the buttons stop. The server still checks what is typed. */
  min: number;
  max: number;
  onValueChange?: (value: string) => void;
  className?: string;
  required?: boolean;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

const STEP_CLASSES =
  "grid w-11 shrink-0 cursor-pointer place-items-center bg-secondary/60 text-ink transition-colors duration-150 hover:bg-secondary focus-visible:-outline-offset-2 disabled:cursor-default disabled:text-ink/40 disabled:hover:bg-secondary/60 noscript:hidden";

/**
 * A small whole number on the staff forms, with − and + beside it (field review 2026-12-31). A text
 * field, not `type="number"`, so Arabic digits work and the server's own message is shown. Without
 * JavaScript only the field shows. The cart has its own, `QuantityStepper`, which also saves.
 */
export function NumberStepper({ id, name, defaultValue, min, max, onValueChange, className, required, ...aria }: NumberStepperProps) {
  const t = useTranslations("admin.common");
  const [value, setValue] = useState(defaultValue);
  const text = toLatinDigits(value.trim());
  const amount = /^\d+$/.test(text) ? Number.parseInt(text, 10) : 0;

  function change(next: string) {
    setValue(next);
    onValueChange?.(next);
  }

  function step(delta: number) {
    change(String(Math.min(max, Math.max(min, amount + delta))));
  }

  return (
    <div
      data-slot="number-stepper"
      className={cn(
        "flex h-[52px] min-w-0 overflow-hidden rounded-md border border-input bg-card transition-[border-color,box-shadow] has-[input:focus-visible]:border-primary has-[input:focus-visible]:shadow-[0_0_0_3px_rgb(162_74_91/0.18)]",
        aria["aria-invalid"] && "border-destructive",
        className,
      )}
    >
      <button type="button" aria-label={t("oneLess")} disabled={amount <= min} onClick={() => step(-1)} className={STEP_CLASSES}>
        <MinusIcon aria-hidden="true" strokeWidth={1.25} className="size-5" />
      </button>
      <input
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        maxLength={8}
        required={required}
        value={value}
        onChange={(event) => change(event.target.value)}
        {...aria}
        className="w-10 min-w-0 flex-1 bg-transparent text-center text-lg font-medium text-ink tabular-nums outline-none"
      />
      <button type="button" aria-label={t("oneMore")} disabled={amount >= max} onClick={() => step(1)} className={STEP_CLASSES}>
        <PlusIcon aria-hidden="true" strokeWidth={1.25} className="size-5" />
      </button>
    </div>
  );
}
