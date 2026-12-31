"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { SegmentedGroup, SegmentedRadio } from "@/components/ui/segmented-radio";
import { previewStockChange, STOCK_DIRECTIONS, type StockDirection } from "@/lib/admin/stock-change";
import { MAX_STOCK } from "@/lib/catalog/stock-rules";
import { cn } from "@/lib/utils";
import { NumberStepper } from "./number-stepper";

type StockChangeFieldProps = {
  id: string;
  currentStock: number;
  defaultDirection: StockDirection;
  defaultValue: string;
  /** The server's answer, shown until the field changes. */
  error: string | null;
};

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
        <SegmentedGroup role="radiogroup" aria-label={t("directionLabel")} className="flex-[1.15_1_160px]">
          {STOCK_DIRECTIONS.map((option) => (
            <SegmentedRadio
              key={option}
              name="stockDirection"
              value={option}
              checked={direction === option}
              onChange={() => {
                setDirection(option);
                setChanged(true);
              }}
            >
              {t(option)}
            </SegmentedRadio>
          ))}
        </SegmentedGroup>
        <NumberStepper
          id={id}
          name="stockChange"
          defaultValue={defaultValue}
          min={0}
          max={direction === "remove" ? currentStock : MAX_STOCK - currentStock}
          onValueChange={(next) => {
            setValue(next);
            setChanged(true);
          }}
          className="flex-[1_1_140px]"
          aria-invalid={problem ? true : undefined}
          aria-describedby={messageId}
        />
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
