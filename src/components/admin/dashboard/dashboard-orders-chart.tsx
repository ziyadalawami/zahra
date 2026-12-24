import { ChevronDownIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { chartLabelIndexes, chartScale, peakIndex, type DayCount } from "@/lib/admin/dashboard-rules";
import { formatCalendarDay, formatChartDay, formatCount } from "@/lib/locale-format";
import { cn } from "@/lib/utils";
import { DashboardPanel } from "./dashboard-panel";

type OrdersChartProps = { days: DayCount[] };

/** The board's gap for a week; longer periods 2 px, and past a quarter year the bars simply abut. */
function barGap(dayCount: number): string {
  if (dayCount <= 7) return "gap-[10px] lg:gap-[18px]";
  if (dayCount <= 31) return "gap-0.5";
  if (dayCount <= 92) return "gap-px";
  return "gap-0";
}

/** Near the ends a popup is anchored to that edge, so it never runs off the card (logical, RTL-safe). */
function anchorClass(index: number, dayCount: number): string {
  if (dayCount <= 2) return "justify-center";
  if (index < dayCount / 3) return "justify-start";
  if (index >= (2 * dayCount) / 3) return "justify-end";
  return "justify-center";
}

/**
 * "Orders placed per day" (specs/022-admin-dashboard FR-012, FR-013, research R9, contracts/ui.md
 * "DashboardOrdersChart"): bars drawn on the server in HTML and CSS, no chart library and no
 * JavaScript. The bar row is a logical flex row, so in Arabic time runs right to left. The bars
 * are hidden from assistive technology; the same numbers are in the table below them.
 */
export async function DashboardOrdersChart({ days }: OrdersChartProps) {
  const t = await getTranslations("admin.dashboard.chart");
  const format = await getFormatter();
  const total = days.reduce((sum, day) => sum + day.orders, 0);
  const { top, ticks } = chartScale(Math.max(0, ...days.map((day) => day.orders)));
  const peak = peakIndex(days);
  const labelled = new Set(chartLabelIndexes(days.length));
  const rounded = days.length <= 92;
  const percent = (orders: number) => `${(orders / top) * 100}%`;

  return (
    <DashboardPanel
      slot="dashboard-chart"
      title={t("title")}
      note={t("hint")}
      aside={<p className="label-text text-muted-foreground">{t("summary", { count: total })}</p>}
    >
      <div className="mt-2 flex flex-col gap-[14px]">
        {total === 0 ? (
          <p data-slot="dashboard-chart-empty" className="text-muted-foreground">
            {t("empty")}
          </p>
        ) : null}

        {/* The top padding keeps the busiest day's number clear of the top gridline and the hint. */}
        <div aria-hidden="true" className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 pt-6">
          {/* The scale: tick values on the start edge, in the muted text ink. */}
          <div className="relative h-[180px] min-w-4 lg:h-[220px]">
            {ticks.map((tick) => (
              <span
                key={tick}
                className="absolute end-0 translate-y-1/2 text-xs leading-none text-muted-foreground tabular-nums"
                style={{ bottom: percent(tick) }}
              >
                {formatCount(format, tick)}
              </span>
            ))}
          </div>

          <div className="relative h-[180px] border-b border-pomegranate/[.14] lg:h-[220px]">
            {ticks
              .filter((tick) => tick > 0)
              .map((tick) => (
                <span key={tick} className="absolute inset-x-0 h-px bg-pomegranate/10" style={{ bottom: percent(tick) }} />
              ))}
            <ol className={cn("absolute inset-0 flex items-end", barGap(days.length))}>
              {days.map((day, index) => (
                <li
                  key={day.date}
                  data-slot="dashboard-chart-bar"
                  data-date={day.date}
                  data-orders={day.orders}
                  className="group relative flex h-full min-w-0 flex-1 items-end justify-center"
                >
                  {day.orders > 0 ? (
                    <span
                      className={cn(
                        "block w-full max-w-11 bg-primary transition-colors duration-150 group-hover:bg-pomegranate motion-reduce:duration-0",
                        rounded && (days.length <= 7 ? "rounded-t-[6px]" : "rounded-t-[4px]"),
                      )}
                      style={{ height: percent(day.orders) }}
                    />
                  ) : (
                    // A zero day keeps a thin mark on the baseline.
                    <span className="block h-0.5 w-full max-w-11 bg-border" />
                  )}
                  {index === peak || (days.length <= 7 && day.orders > 0) ? (
                    // A week has room for every number, as on the board; a longer period for its busiest day.
                    <span
                      data-slot={index === peak ? "dashboard-chart-peak" : undefined}
                      // A short number, centred over its bar (the popup's edge anchoring is for wide text).
                      className="absolute inset-x-0 flex justify-center"
                      style={{
                        bottom: `calc(${percent(day.orders)} + 0.25rem)`,
                      }}
                    >
                      <span className="text-xs font-medium whitespace-nowrap text-foreground tabular-nums">
                        {formatCount(format, day.orders)}
                      </span>
                    </span>
                  ) : null}
                  {/* Hover popup (dataviz: the bar's whole column is the hit target). */}
                  <span
                    className={cn(
                      "pointer-events-none absolute inset-x-0 top-0 z-10 hidden group-hover:flex",
                      anchorClass(index, days.length),
                    )}
                  >
                    <span className="flex flex-col rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs whitespace-nowrap text-popover-foreground shadow-soft">
                      <span className="text-muted-foreground">{formatCalendarDay(format, day.date)}</span>
                      <span className="font-medium tabular-nums">{formatCount(format, day.orders)}</span>
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <span />
          {days.length <= 7 ? (
            <ol className={cn("flex", barGap(days.length))}>
              {days.map((day) => (
                <li key={day.date} className="min-w-0 flex-1 text-center text-xs leading-snug text-muted-foreground">
                  {formatChartDay(format, day.date)}
                </li>
              ))}
            </ol>
          ) : (
            // Each label sits under its own bar: the first and last at the row's edges, the middle one
            // centred on its bar's centre (logical inset, mirrored in Arabic).
            <ol className="relative h-4 text-xs leading-snug whitespace-nowrap text-muted-foreground">
              {days.map((day, index) => {
                if (!labelled.has(index)) return null;
                const edge = index === 0 ? "start-0" : index === days.length - 1 ? "end-0" : null;
                return (
                  <li
                    key={day.date}
                    className={cn("absolute top-0", edge ?? "-translate-x-1/2 rtl:translate-x-1/2")}
                    style={
                      edge
                        ? undefined
                        : {
                            insetInlineStart: `${((index + 0.5) / days.length) * 100}%`,
                          }
                    }
                  >
                    {formatChartDay(format, day.date)}
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <details data-slot="dashboard-chart-numbers" className="group/numbers">
          <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-[6px] text-sm font-medium text-ink underline decoration-ink/35 decoration-1 underline-offset-[5px] hover:decoration-current [&::-webkit-details-marker]:hidden">
            {t("showNumbers")}
            <ChevronDownIcon
              aria-hidden="true"
              strokeWidth={1.25}
              className="size-4 transition-transform duration-200 group-open/numbers:rotate-180 motion-reduce:duration-0"
            />
          </summary>
          {/* A long period scrolls inside this box, which is focusable and named so keyboard users can
              scroll it (axe scrollable-region-focusable). */}
          <div
            role="region"
            aria-label={t("title")}
            tabIndex={0}
            className="mt-2 max-h-80 overflow-y-auto rounded-md border border-border"
          >
            <table data-slot="dashboard-chart-table" className="w-full text-sm">
              <caption className="sr-only">{t("title")}</caption>
              <thead className="sticky top-0 bg-muted text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-2 text-start font-medium">
                    {t("dayColumn")}
                  </th>
                  <th scope="col" className="px-4 py-2 text-end font-medium">
                    {t("ordersColumn")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {days.map((day) => (
                  <tr key={day.date} data-date={day.date} className="border-t border-border">
                    <th scope="row" className="px-4 py-2 text-start font-normal">
                      {formatCalendarDay(format, day.date)}
                    </th>
                    <td className="px-4 py-2 text-end tabular-nums">{formatCount(format, day.orders)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </DashboardPanel>
  );
}
