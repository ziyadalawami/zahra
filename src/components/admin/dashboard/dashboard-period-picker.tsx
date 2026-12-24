import { getTranslations } from "next-intl/server";
import { FilterLinks } from "@/components/admin/filter-links";
import type { DashboardPeriod, DashboardRange, PeriodErrorKey } from "@/lib/admin/dashboard-period";
import { DashboardCustomRangeForm } from "./dashboard-custom-range-form";

/** The message key (`admin.dashboard.period.*`) that names each period. */
export const RANGE_LABEL_KEYS = {
  today: "today",
  "7d": "last7",
  "30d": "last30",
  custom: "custom",
} as const satisfies Record<DashboardRange, string>;

const RANGES = ["today", "7d", "30d", "custom"] as const satisfies readonly DashboardRange[];

type PeriodPickerProps = {
  period: DashboardPeriod;
  error?: PeriodErrorKey;
  typed?: { from: string; to: string };
  today: string;
};

/**
 * Today, Last 7 days, Last 30 days and Custom (specs/022-admin-dashboard FR-003–FR-005, research
 * R8, contracts/ui.md "DashboardPeriodPicker"). The presets are links and the custom range a GET
 * form, so the period lives in the address and works without JavaScript.
 */
export async function DashboardPeriodPicker({ period, error, typed, today }: PeriodPickerProps) {
  const t = await getTranslations("admin.dashboard.period");
  const fields = typed ?? { from: period.from, to: period.to };

  return (
    <div data-slot="dashboard-period-picker" className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
      <FilterLinks
        label={t("groupLabel")}
        linkSlot="dashboard-range"
        links={RANGES.map((range) => ({
          key: range,
          href: { pathname: "/admin", query: range === "custom" ? { range, from: period.from, to: period.to } : { range } },
          label: t(RANGE_LABEL_KEYS[range]),
          current: range === period.kind,
        }))}
      />
      {/* Keyed by the shown dates, so the fields follow a preset chosen after a soft navigation. */}
      <DashboardCustomRangeForm
        key={`${fields.from}/${fields.to}/${error ?? ""}`}
        from={fields.from}
        to={fields.to}
        today={today}
        error={error}
      />
    </div>
  );
}
