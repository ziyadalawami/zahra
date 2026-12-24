"use client";

import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon } from "lucide-react";
import { DayPicker, type ChevronProps, type DayPickerProps, type Modifiers } from "react-day-picker";
import { cn } from "@/lib/utils";

export type CalendarLabels = {
  /** The grid's accessible name. */
  grid: string;
  previousMonth: string;
  nextMonth: string;
  /**
   * A day button's accessible name, for days that need more than the date (a fully booked day,
   * specs/012-delivery-slots-fee). Omitted: react-day-picker's formatted date.
   */
  dayButton?: (date: Date, modifiers: Modifiers) => string;
};

/** `Omit` for each member of a union (DayPicker's props differ by `mode`). */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type CalendarProps = DistributiveOmit<DayPickerProps, "labels" | "classNames" | "components" | "numerals"> & {
  labels: CalendarLabels;
};

const CHEVRONS = { left: ChevronLeftIcon, right: ChevronRightIcon, up: ChevronUpIcon, down: ChevronDownIcon };

/**
 * react-day-picker chooses the chevron orientation from `dir` itself (left/right swap in RTL), so
 * the icon is drawn as given, without `rtl:-scale-x-100`.
 */
function CalendarChevron({ orientation = "left", className }: ChevronProps) {
  const Icon = CHEVRONS[orientation];
  return <Icon strokeWidth={1.25} className={cn("size-5", className)} aria-hidden="true" />;
}

/**
 * shadcn-style Calendar over react-day-picker 10.0.2 (specs/007-checkout research R3), styled
 * with theme tokens instead of the package stylesheet. It implements the WAI-ARIA date grid:
 * arrow, Page Up/Down and Home/End keys, and unavailable days announced as disabled. Western
 * digits in both languages. The look is the boards' `.cal` (specs/027-cart-and-checkout research
 * R10): it fills its panel, and every day is at least 44 px; labels come in as props (literal text is a lint error).
 */
function Calendar({ labels, className, ...props }: CalendarProps) {
  return (
    <div data-slot="calendar">
      <DayPicker
        numerals="latn"
        labels={{
          labelGrid: () => labels.grid,
          labelPrevious: () => labels.previousMonth,
          labelNext: () => labels.nextMonth,
          ...(labels.dayButton ? { labelDayButton: labels.dayButton } : {}),
        }}
        className={cn("relative", className)}
        classNames={{
          root: "w-full",
          months: "relative flex flex-col",
          month: "flex flex-col gap-[6px]",
          nav: "absolute inset-x-0 top-0 flex items-center justify-between",
          button_previous:
            "inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors duration-150 hover:bg-pomegranate/[.06] aria-disabled:pointer-events-none aria-disabled:opacity-35",
          button_next:
            "inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors duration-150 hover:bg-pomegranate/[.06] aria-disabled:pointer-events-none aria-disabled:opacity-35",
          month_caption: "flex h-11 items-center justify-center",
          caption_label: "font-display text-lg font-light text-foreground",
          month_grid: "w-full table-fixed border-collapse",
          weekdays: "",
          weekday: "py-[6px] text-center text-xs font-medium text-muted-foreground",
          weeks: "",
          week: "",
          day: "p-0 text-center",
          day_button:
            "mx-auto my-[2px] flex size-11 items-center justify-center rounded-md text-[15px] tabular-nums text-foreground transition-colors duration-150 hover:bg-pomegranate/[.06] focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none",
          selected: "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary",
          today: "[&>button]:shadow-[inset_0_0_0_1px_rgb(58_30_36/0.3)]",
          outside: "[&>button]:text-muted-foreground [&>button]:opacity-60",
          disabled: "[&>button]:text-muted-foreground [&>button]:opacity-50",
          hidden: "invisible",
          chevron: "",
        }}
        components={{ Chevron: CalendarChevron }}
        {...(props as DayPickerProps)}
      />
    </div>
  );
}

export { Calendar };
