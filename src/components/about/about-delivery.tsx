import { getFormatter, getTranslations } from "next-intl/server";
import { SectionHeading } from "@/components/home/section-heading";
import { MAX_DELIVERY_DAYS_AHEAD } from "@/lib/checkout/delivery-date";
import { SAME_DAY_LEAD_MINUTES, slotLastOrderMinute, slotParam } from "@/lib/checkout/delivery-slots";
import { readDeliveryConfig } from "@/lib/checkout/delivery-store";
import { formatSlotRange, formatSlotTime } from "@/lib/locale-format";

const HEAD_CELL = "label-text border-b border-border pt-3 pb-[18px] text-start text-muted-foreground";
/** A time: on phones its column's name sits above it, on desktop it is a plain table cell. */
const TIME_CELL = "tabular-nums lg:border-b lg:border-border lg:py-[18px] lg:align-baseline";
const TIME_LABEL = "label-text mb-[2px] block text-muted-foreground lg:hidden";

/**
 * The About page's delivery times (2026-12-04; specs/025-home-and-story FR-022, research R12, board
 * `StoryAbout`): each enabled slot, when it arrives and the last time to order it for today, with
 * the booking rules beside it. Everything comes from the staff's slot settings and the delivery
 * rules, so it matches checkout. On phones each row becomes a small block with its labels; the
 * table roles are written out because `display: grid` can drop them for screen readers. With every
 * slot off the section is left out, as its sentence would invite people to book.
 */
export async function AboutDelivery() {
  const { slots } = await readDeliveryConfig();
  const enabled = slots.filter((slot) => slot.enabled);
  if (enabled.length === 0) return null;
  const t = await getTranslations("about.delivery");
  const tDelivery = await getTranslations("delivery");
  const format = await getFormatter();

  return (
    // The shop's same-day tile leads to this id (026).
    <section id="delivery-times" data-slot="about-delivery" aria-labelledby="about-delivery-title" className="bg-accent">
      <div className="page-wrap grid gap-7 pt-[72px] pb-[88px] lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-[72px]">
        <SectionHeading
          id="about-delivery-title"
          size="story"
          title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
          body={t("body", { days: MAX_DELIVERY_DAYS_AHEAD, hours: SAME_DAY_LEAD_MINUTES / 60 })}
        />
        <div className="panel px-6 pt-2 pb-1">
          <table role="table" className="block w-full border-collapse lg:table">
            <caption className="sr-only">{t("caption")}</caption>
            <thead role="rowgroup" className="sr-only lg:not-sr-only lg:table-header-group">
              <tr role="row">
                <th role="columnheader" scope="col" className={HEAD_CELL}>
                  {t("columns.slot")}
                </th>
                <th role="columnheader" scope="col" className={HEAD_CELL}>
                  {t("columns.arrives")}
                </th>
                <th role="columnheader" scope="col" className={HEAD_CELL}>
                  {t("columns.orderBy")}
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="block lg:table-row-group">
              {enabled.map((slot) => (
                <tr
                  key={slot.key}
                  role="row"
                  className="grid grid-cols-[3fr_2fr] gap-x-4 gap-y-[6px] border-b border-border py-[18px] last:border-b-0 lg:table-row lg:border-0 lg:[&:last-child>*]:border-b-0 lg:[&:last-child>*]:pb-5"
                >
                  <th
                    role="rowheader"
                    scope="row"
                    className="col-span-full mb-1 text-start font-display text-[22px] leading-[1.55] font-light [&:lang(en)]:tracking-[-0.025em] lg:border-b lg:border-border lg:py-[18px] lg:align-baseline"
                  >
                    {tDelivery(`slots.${slotParam(slot.key)}`)}
                  </th>
                  <td role="cell" className={TIME_CELL}>
                    {/* The column's name, already read out with the cell. */}
                    <span aria-hidden="true" className={TIME_LABEL}>
                      {t("columns.arrives")}
                    </span>
                    {tDelivery("timeRange", formatSlotRange(format, slot.startMinute, slot.endMinute))}
                  </td>
                  <td role="cell" className={TIME_CELL}>
                    <span aria-hidden="true" className={TIME_LABEL}>
                      {t("columns.orderBy")}
                    </span>
                    {formatSlotTime(format, slotLastOrderMinute(slot))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
