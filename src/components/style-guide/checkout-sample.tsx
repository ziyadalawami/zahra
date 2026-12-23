"use client";

import { BanknoteIcon } from "lucide-react";
import { useState } from "react";
import { DeliveryDateField, type DeliveryDateOptions } from "@/components/checkout/delivery-date-field";
import { DeliverySlotField, type SlotOption } from "@/components/checkout/delivery-slot-field";
import { GiftMessageField } from "@/components/checkout/gift-message-field";
import { ChoiceCard } from "@/components/ui/choice-card";
import type { AvailabilityMap } from "@/lib/checkout/delivery-slots";

/** One fixed month, so the prerendered page never depends on today: a full day, and one day chosen. */
const SAMPLE_DATE = "2026-12-24";
const SAMPLE_SLOTS: SlotOption[] = [
  { key: "MORNING", startMinute: 540, endMinute: 720, enabled: true },
  { key: "AFTERNOON", startMinute: 720, endMinute: 960, enabled: true },
  { key: "EVENING", startMinute: 960, endMinute: 1200, enabled: false },
];
const SAMPLE_AVAILABILITY: AvailabilityMap = {
  [SAMPLE_DATE]: { MORNING: "available", AFTERNOON: "full", EVENING: "off" },
};

type CheckoutSampleProps = {
  dateHint: string;
  choice: { name: string; note: string };
  giftMessage: string;
};

/**
 * The checkout's client pieces on the style guide (specs/007-checkout T053; specs/027-cart-and-
 * checkout FR-034): the open calendar beside the times, a choice card and the gift card with its
 * counter. Nothing here submits a form.
 */
export function CheckoutSample({ dateHint, choice, giftMessage }: CheckoutSampleProps) {
  const [date, setDate] = useState<string>(SAMPLE_DATE);
  const options: DeliveryDateOptions = {
    today: "2026-12-21",
    min: "2026-12-21",
    max: "2027-01-20",
    unavailableDays: { "2026-12-26": "full" },
    hint: dateHint,
  };
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div className="delivery-when">
        <DeliveryDateField
          field={{ id: "style-guide-date", errorId: "style-guide-date-error", error: null, defaultValue: SAMPLE_DATE }}
          options={options}
          onChange={setDate}
        />
        <DeliverySlotField
          field={{ id: "style-guide-slot", errorId: "style-guide-slot-error", error: null, defaultValue: "morning" }}
          slots={SAMPLE_SLOTS}
          availability={SAMPLE_AVAILABILITY}
          date={date}
        />
      </div>
      <ChoiceCard name="style-guide-choice" value="cash" defaultChecked>
        <span className="flex items-center gap-[10px] font-display text-[19px] leading-snug font-light">
          <BanknoteIcon strokeWidth={1.25} className="size-[22px] shrink-0" aria-hidden="true" />
          {choice.name}
        </span>
        <span className="mt-1 text-[15px] text-muted-foreground">{choice.note}</span>
      </ChoiceCard>
      <GiftMessageField
        field={{ id: "style-guide-gift", errorId: "style-guide-gift-error", error: null, defaultValue: giftMessage }}
      />
    </div>
  );
}
