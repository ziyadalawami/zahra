import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { DeliverySlotText } from "@/components/orders/delivery-slot-text";
import type { IsoDate } from "@/lib/checkout/delivery-date";
import type { OrderSlotView } from "@/lib/checkout/localize-order";
import { formatDeliveryDate } from "@/lib/locale-format";
import { cn } from "@/lib/utils";
import { GiftEnvelope } from "./gift-envelope";

/**
 * What the review step and the order page both say about a delivery, with a small label over each
 * part (specs/027-cart-and-checkout contracts/sections.md). Text the customer typed keeps its own
 * direction (`<bdi>`, or `dir="auto"` for the message) while lines stay aligned with the page.
 */
function Part({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0", className)}>
      <h3 className="font-sans text-[13px] leading-normal font-normal text-muted-foreground">{label}</h3>
      {children}
    </div>
  );
}

const LARGE = "font-display leading-snug font-light break-words text-foreground";

export async function DeliveryWho({
  recipientName,
  recipientPhone,
  street,
  area,
  city,
  notes,
  slot,
  nameClassName,
}: {
  recipientName: string;
  recipientPhone: string;
  street: string;
  area: string;
  city: string;
  notes: string | null;
  slot?: string;
  nameClassName: string;
}) {
  const t = await getTranslations("checkout.summary");
  return (
    <Part label={t("deliverTo")}>
      <address data-slot={slot} className="flex flex-col text-[15px] break-words text-muted-foreground not-italic">
        <span className={cn(LARGE, nameClassName)}>
          <bdi>{recipientName}</bdi>
        </span>
        <span className="tabular-nums">
          <bdi dir="ltr">{recipientPhone}</bdi>
        </span>
        <span>
          <bdi>{street}</bdi>
        </span>
        <span>
          <bdi>{area}</bdi>
        </span>
        <span>
          <bdi>{city}</bdi>
        </span>
        {notes ? (
          <span className="mt-1 whitespace-pre-line">
            <bdi>{notes}</bdi>
          </span>
        ) : null}
      </address>
    </Part>
  );
}

export async function DeliveryWhen({
  date,
  slotView,
  slot,
  nameClassName,
}: {
  date: IsoDate;
  slotView: OrderSlotView | null;
  slot?: string;
  nameClassName: string;
}) {
  const t = await getTranslations("checkout.summary");
  const format = await getFormatter();
  return (
    <Part label={t("deliveryDate")}>
      <p data-slot={slot} className="flex flex-col text-[15px] text-muted-foreground">
        <span className={cn(LARGE, nameClassName)}>{formatDeliveryDate(format, date)}</span>
        <DeliverySlotText slot={slotView} />
      </p>
    </Part>
  );
}

/** The message on its card, or that there is none. */
export async function DeliveryGift({ message, slot }: { message: string | null; slot?: string }) {
  const t = await getTranslations("checkout.summary");
  return (
    <Part label={t("giftMessage")} className="mt-5">
      {message ? (
        <GiftEnvelope className="mt-2">
          <p
            data-slot={slot}
            dir="auto"
            className="mt-[10px] font-display text-[19px] leading-[1.45] font-light break-words whitespace-pre-line text-foreground"
          >
            {message}
          </p>
        </GiftEnvelope>
      ) : (
        <p data-slot={slot} className="mt-1 text-[15px] text-muted-foreground">
          {t("noGiftMessage")}
        </p>
      )}
    </Part>
  );
}
