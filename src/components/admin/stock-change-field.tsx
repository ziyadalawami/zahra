"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { parseStockChange, previewStockChange, STOCK_DIRECTIONS, type StockDirection } from "@/lib/admin/stock-change";
import { MAX_STOCK } from "@/lib/catalog/stock-rules";
import { cn } from "@/lib/utils";

type StockChangeFieldProps = {
  id: string;
  currentStock: number;
  defaultDirection: StockDirection;
  defaultValue: string;
  /** The server's answer, shown until the field changes. */
  error: string | null;
};

const STEP_CLASSES =
  "grid w-11 shrink-0 cursor-pointer place-items-center bg-secondary/60 text-ink transition-colors duration-150 hover:bg-secondary focus-visible:-outline-offset-2 disabled:cursor-default disabled:text-ink/40 disabled:hover:bg-secondary/60 noscript:hidden";

/**
 * An edit's stock change (specs/011-product-inventory FR-002): Add or Remove, then a plain number.
 * The two choices are native radios and the number a text field, so it works without JavaScript and
 * takes Arabic digits; the line under it then says what the stock will be after saving.
 */
export function StockChangeField({ id, currentStock, defaultDirection, defaultValue, error }: StockChangeFieldProps) {
  const t = useTranslations("admin.products.stock");
  const tErrors = useTranslations("admin.errors");
  const [direction, setDirection] = useState(defaultDirection);
  const [value, setValue] = useState(defaultValue);
  const [changed, setChanged] = useState(false);

  const preview = previewStockChange(currentStock, direction, value);
  const amount = Math.abs(parseStockChange(direction, value) ?? 0);
  const most = direction === "remove" ? currentStock : MAX_STOCK - currentStock;
  const serverError = changed ? null : error;
  const problem =
    serverError ??
    (preview.kind === "invalid"
      ? tErrors("stockChangeInvalid", { max: MAX_STOCK })
      : preview.kind === "tooLow"
        ? t("tooLow", { count: currentStock })
        : preview.kind === "tooHigh"
          ? t("tooHigh", { max: MAX_STOCK })
          : null);
  const messageId = `${id}-message`;

  function change(next: string) {
    setValue(next);
    setChanged(true);
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {t("changeLabel")}
        </label>
        <p className="label-text text-muted-foreground" data-slot="current-stock">
          {t("current", { count: currentStock })}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <div
          role="radiogroup"
          aria-label={t("directionLabel")}
          className="grid h-[52px] flex-[1.15_1_160px] grid-cols-2 overflow-hidden rounded-md border border-input bg-card has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
        >
          {STOCK_DIRECTIONS.map((option) => (
            <label
              key={option}
              className="relative flex cursor-pointer items-center justify-center px-2 text-[15px] font-medium text-ink transition-colors duration-150 not-has-checked:hover:bg-secondary has-checked:bg-primary has-checked:text-primary-foreground"
            >
              <input
                type="radio"
                name="stockDirection"
                value={option}
                checked={direction === option}
                onChange={() => {
                  setDirection(option);
                  setChanged(true);
                }}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
              <span>{t(option)}</span>
            </label>
          ))}
        </div>
        <div
          className={cn(
            "flex h-[52px] min-w-0 flex-[1_1_140px] overflow-hidden rounded-md border border-input bg-card transition-[border-color,box-shadow] has-[input:focus-visible]:border-primary has-[input:focus-visible]:shadow-[0_0_0_3px_rgb(162_74_91/0.18)]",
            problem && "border-destructive",
          )}
        >
          <button
            type="button"
            aria-label={t("oneLess")}
            disabled={amount === 0}
            onClick={() => change(String(amount - 1))}
            className={STEP_CLASSES}
          >
            <MinusIcon aria-hidden="true" strokeWidth={1.25} className="size-5" />
          </button>
          <input
            id={id}
            name="stockChange"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            dir="ltr"
            maxLength={8}
            value={value}
            onChange={(event) => change(event.target.value)}
            aria-invalid={problem ? true : undefined}
            aria-describedby={messageId}
            className="w-10 min-w-0 flex-1 bg-transparent text-center text-lg font-medium text-ink tabular-nums outline-none"
          />
          <button
            type="button"
            aria-label={t("oneMore")}
            disabled={amount >= most}
            onClick={() => change(String(amount + 1))}
            className={STEP_CLASSES}
          >
            <PlusIcon aria-hidden="true" strokeWidth={1.25} className="size-5" />
          </button>
        </div>
      </div>
      <p
        id={messageId}
        data-slot="stock-message"
        aria-live="polite"
        className={cn("text-[13px] leading-[1.45]", problem ? "font-medium text-destructive" : "text-muted-foreground")}
      >
        {problem ??
          (preview.kind === "after"
            ? t.rich("after", {
                count: preview.stock,
                strong: (chunks) => <strong className="text-[15px] font-semibold text-ink tabular-nums">{chunks}</strong>,
              })
            : t("changeHint"))}
      </p>
    </div>
  );
}
