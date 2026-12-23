"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState, useSyncExternalStore } from "react";
import { ar, enUS } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDirection } from "@/i18n/locale-config";
import type { AppLocale } from "@/i18n/routing";
import { isRealIsoDate, type IsoDate } from "@/lib/checkout/delivery-date";
import type { DayStatus } from "@/lib/checkout/delivery-slots";
import { formatDeliveryDate } from "@/lib/locale-format";
import { FieldError, type FieldState } from "./field-parts";

/**
 * The allowed dates, from `deliveryWindow` and the slot bookings on the server (007 research R2,
 * 012 research R2, R8).
 */
export type DeliveryDateOptions = {
  /** Today on the store's clock, `YYYY-MM-DD`, so the server and browser draw the same days. */
  today: string;
  /** First allowed date, `YYYY-MM-DD`. */
  min: string;
  /** Last allowed date, `YYYY-MM-DD`. */
  max: string;
  /** Each date in the window that has no slot to book: fully booked, or closed (FR-006). */
  unavailableDays: Partial<Record<IsoDate, Exclude<DayStatus, "available">>>;
  /** Today's last booking time per slot, or that same-day delivery has closed (FR-003b). */
  hint: string;
};

const subscribeNothing = () => () => {};

/** A calendar date as a local midnight `Date`, the form react-day-picker works with. */
function toLocalDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function fromLocalDate(date: Date): IsoDate {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` as IsoDate;
}

/**
 * The delivery date (specs/007-checkout FR-010–FR-012, FR-011a, research R3; specs/027-cart-and-
 * checkout research R10). The calendar stands open on the page, already in the server's HTML, so
 * nothing jumps when scripts load. Without JavaScript a native date input limited to the allowed
 * window shows in its place. It leaves once hydrated, when the hidden `deliveryDate` field takes
 * over, so the date is sent once. The server checks the date again either way.
 */
export function DeliveryDateField({
  field,
  options,
  onChange,
}: {
  field: FieldState;
  options: DeliveryDateOptions;
  /** Tells the slot field which date to show availability for (012 research R8). */
  onChange?: (date: string) => void;
}) {
  const t = useTranslations("checkout.date");
  const locale = useLocale() as AppLocale;
  const format = useFormatter();
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const [value, setValue] = useState(field.defaultValue);

  const labelId = `${field.id}-label`;
  const plainId = `${field.id}-plain`;
  const hintId = `${field.id}-hint`;
  const describedBy = [hintId, field.error ? field.errorId : undefined].filter(Boolean).join(" ");
  const chosen = isRealIsoDate(value) ? value : null;
  const dayStatus = (date: Date) => options.unavailableDays[fromLocalDate(date)];

  return (
    <div className="flex min-w-0 flex-col">
      {hydrated ? (
        <input type="hidden" name="deliveryDate" value={chosen ?? ""} />
      ) : (
        <div className="hidden flex-col gap-[6px] noscript:flex">
          <Label htmlFor={plainId}>{t("label")}</Label>
          <Input
            id={plainId}
            type="date"
            name="deliveryDate"
            min={options.min}
            max={options.max}
            defaultValue={field.defaultValue}
            aria-invalid={field.error ? true : undefined}
            aria-describedby={describedBy}
          />
        </div>
      )}
      <div className="noscript:hidden">
        <p id={labelId} className="mb-2 text-sm font-medium text-foreground">
          {t("label")}
        </p>
        {/* Focus after an error lands on the group, which reads its label and the reason. */}
        <div
          id={field.id}
          role="group"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          data-slot="delivery-calendar"
          data-invalid={field.error ? true : undefined}
          className="calendar-panel rounded-md border border-border bg-card data-invalid:border-destructive"
        >
          <Calendar
            mode="single"
            required
            locale={locale === "ar" ? ar : enUS}
            dir={getDirection(locale)}
            lang={locale}
            today={toLocalDate(options.today)}
            selected={chosen ? toLocalDate(chosen) : undefined}
            defaultMonth={toLocalDate(chosen ?? options.min)}
            startMonth={toLocalDate(options.min)}
            endMonth={toLocalDate(options.max)}
            disabled={[
              { before: toLocalDate(options.min) },
              { after: toLocalDate(options.max) },
              (date: Date) => dayStatus(date) !== undefined,
            ]}
            modifiers={{ full: (date: Date) => dayStatus(date) === "full" }}
            modifiersClassNames={{ full: "[&>button]:line-through" }}
            onSelect={(date) => {
              if (!date) return;
              const iso = fromLocalDate(date);
              setValue(iso);
              onChange?.(iso);
            }}
            labels={{
              grid: t("calendarLabel"),
              previousMonth: t("previousMonth"),
              nextMonth: t("nextMonth"),
              dayButton: (date) => {
                const label = formatDeliveryDate(format, fromLocalDate(date));
                return dayStatus(date) === "full" ? t("fullyBookedDay", { date: label }) : label;
              },
            }}
          />
        </div>
      </div>
      <p id={hintId} data-slot="delivery-date-hint" className="mt-[10px] text-[13px] text-muted-foreground">
        {options.hint}
      </p>
      <FieldError id={field.errorId} error={field.error} />
    </div>
  );
}
