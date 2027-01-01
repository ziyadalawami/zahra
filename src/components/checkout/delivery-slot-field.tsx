"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { ChoiceCard } from "@/components/ui/choice-card";
import { isRealIsoDate, type IsoDate } from "@/lib/checkout/delivery-date";
import {
  slotParam,
  type AvailabilityMap,
  type DeliverySlotKeyValue,
  type SlotStatus,
} from "@/lib/checkout/delivery-slots";
import { formatDeliveryDate, formatSlotRange } from "@/lib/locale-format";
import { FieldError, type FieldState } from "./field-parts";

/** A slot as the form shows it: key, times and whether it is offered at all. */
export type SlotOption = { key: DeliverySlotKeyValue; startMinute: number; endMinute: number; enabled: boolean };

/**
 * The delivery time (specs/012-delivery-slots-fee FR-005, FR-010, research R8,
 * contracts/ui-delivery.md "DeliverySlotField"): three native radios, so it works before
 * hydration and without JavaScript, each showing its name, its times and, when it can't be
 * booked, why, with the chosen day in words under them (specs/027-cart-and-checkout FR-020). Statuses come from the availability map for the chosen date; after hydration they
 * follow the date picker at once, and a checked slot that becomes unavailable is unchecked and
 * announced. The server checks the date and slot again either way.
 */
export function DeliverySlotField({
  field,
  slots,
  availability,
  date,
}: {
  field: FieldState;
  slots: readonly SlotOption[];
  availability: AvailabilityMap;
  /** The chosen delivery date, or "" before one is chosen. */
  date: string;
}) {
  const t = useTranslations("checkout.slot");
  const tDelivery = useTranslations("delivery");
  const format = useFormatter();
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  const [announcement, setAnnouncement] = useState("");

  function statusOf(slot: SlotOption): SlotStatus {
    const statuses = availability[date as IsoDate];
    if (statuses) return statuses[slot.key];
    return slot.enabled ? "available" : "off";
  }

  // A checked slot that the new date can't take is unchecked and announced (US1 scenario 6).
  const statusKey = slots.map((slot) => statusOf(slot)).join(",");
  useEffect(() => {
    const checked = fieldsetRef.current?.querySelector<HTMLInputElement>('input[name="deliverySlot"]:checked');
    if (checked?.disabled) {
      checked.checked = false;
      setAnnouncement(t("cleared"));
    }
  }, [statusKey, t]);

  return (
    <fieldset
      ref={fieldsetRef}
      id={field.id}
      tabIndex={-1}
      aria-describedby={field.error ? field.errorId : undefined}
      aria-invalid={field.error ? true : undefined}
      data-slot="delivery-slot-field"
      className="flex min-w-0 flex-col outline-none"
    >
      <legend className="mb-2 text-sm font-medium text-foreground">{t("legend")}</legend>
      <div className="grid gap-[10px]">
        {slots.map((slot) => {
          const status = statusOf(slot);
          const reason = status === "available" ? null : status;
          const unavailable = reason !== null;
          const value = slotParam(slot.key);
          return (
            <ChoiceCard
              key={slot.key}
              slot="delivery-slot-option"
              data-status={status}
              align="center"
              name="deliverySlot"
              value={value}
              defaultChecked={field.defaultValue === value && !unavailable}
              disabled={unavailable}
              className="py-[14px]"
            >
              <span className="font-display text-lg leading-snug font-light">{tDelivery(`slots.${value}`)}</span>
              <span className="text-[13px] text-muted-foreground tabular-nums">
                {tDelivery("timeRange", formatSlotRange(format, slot.startMinute, slot.endMinute))}
                {reason ? (
                  <>
                    {" "}
                    <span data-slot="delivery-slot-reason" className="before:me-1 before:content-['·']">
                      {t(`reason.${reason}`)}
                    </span>
                  </>
                ) : null}
              </span>
            </ChoiceCard>
          );
        })}
      </div>
      <p data-slot="delivery-chosen-day" aria-live="polite" className="text-[13px] text-muted-foreground not-empty:mt-[10px]">
        {isRealIsoDate(date) ? formatDeliveryDate(format, date) : null}
      </p>
      <p data-slot="delivery-slot-hint" className="mt-[10px] hidden text-[13px] text-muted-foreground noscript:block">
        {t("checkedOnSend")}
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <FieldError id={field.errorId} error={field.error} flush />
    </fieldset>
  );
}
