import { getFormatter, getTranslations } from "next-intl/server";
import { StatusPill } from "@/components/ui/status-pill";
import type { DeliveryBookingsDay } from "@/lib/admin/delivery-settings-store";
import { slotParam, type SlotConfig } from "@/lib/checkout/delivery-slots";
import { formatShortDay } from "@/lib/locale-format";
import { AdminPanel } from "./admin-panel";
import { AdminTable } from "./admin-table";

/**
 * Orders per slot for the next seven days (specs/012-delivery-slots-fee FR-019, 029 FR-034, board
 * `AdminDelivery`): "{booked} / {capacity}", with "Full" when a slot has no place left and "Off" for
 * a slot that isn't offered. A table at every width; where it doesn't fit it scrolls inside its frame,
 * which the keyboard can reach (UX audit 2026-11-30, axe "scrollable-region-focusable").
 */
export async function DeliveryBookingsTable({ days, slots }: { days: DeliveryBookingsDay[]; slots: SlotConfig[] }) {
  const t = await getTranslations("admin.delivery.bookings");
  const tSlots = await getTranslations("delivery.slots");
  const format = await getFormatter();
  return (
    <AdminPanel id="delivery-bookings-title" slot="delivery-bookings" title={t("caption")} className="gap-3 pb-2 lg:pb-2">
      <AdminTable label={t("caption")} bare everyWidth>
        <thead>
          <tr>
            <th scope="col">{t("date")}</th>
            {slots.map((slot) => (
              <th key={slot.key} scope="col">
                {tSlots(slotParam(slot.key))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date} data-date={day.date}>
              <th scope="row">{formatShortDay(format, day.date)}</th>
              {slots.map((slot) => {
                const booked = day.booked[slot.key];
                const full = slot.enabled && booked >= slot.capacity;
                return (
                  <td key={slot.key} data-slot="delivery-bookings-cell" data-key={slot.key}>
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="whitespace-nowrap tabular-nums">{t("count", { booked, capacity: slot.capacity })}</span>
                      {!slot.enabled ? (
                        <span className="text-[13px] text-muted-foreground">{t("off")}</span>
                      ) : full ? (
                        <StatusPill kind="preparing">{t("full")}</StatusPill>
                      ) : null}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </AdminTable>
    </AdminPanel>
  );
}
