import { getTranslations } from "next-intl/server";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { TextLink } from "@/components/layout/text-link";
import type { IsoDate } from "@/lib/checkout/delivery-date";
import type { OrderSlotView } from "@/lib/checkout/localize-order";
import { cn } from "@/lib/utils";
import { DeliveryGift, DeliveryWhen, DeliveryWho } from "./delivery-parts";
import { PANEL } from "./panel";

export type OrderSummaryDetails = {
  recipientName: string;
  recipientPhone: string;
  addressStreet: string;
  addressArea: string;
  addressCity: string;
  addressNotes: string | null;
  deliveryDate: IsoDate;
  /** The chosen slot with its current times (specs/012-delivery-slots-fee FR-009). */
  slot: OrderSlotView | null;
  giftMessage: string | null;
};

const VALUE = "mt-[6px] text-[19px]";

/**
 * The delivery panel of the review step (specs/007-checkout FR-013–FR-016, contracts/ui-checkout.md
 * "OrderSummary"; specs/027-cart-and-checkout FR-024): who, where and when, and the gift message on
 * its card. The products and totals are in the kraft tag beside it.
 */
export async function OrderSummary({ details }: { details: OrderSummaryDetails }) {
  const t = await getTranslations("checkout.summary");
  return (
    <section
      aria-labelledby="summary-delivery"
      data-slot="order-summary"
      className={cn(PANEL, "p-6")}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="summary-delivery" className="text-[26px] leading-[1.15] text-foreground">
          {t("delivery")}
        </h2>
        <TextLink kind="single" href="/checkout" className="shrink-0 text-[15px]">
          {t("editDetails")}
          <PendingLinkIndicator />
        </TextLink>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <DeliveryWho
          recipientName={details.recipientName}
          recipientPhone={details.recipientPhone}
          street={details.addressStreet}
          area={details.addressArea}
          city={details.addressCity}
          notes={details.addressNotes}
          slot="summary-address"
          nameClassName={VALUE}
        />
        <DeliveryWhen date={details.deliveryDate} slotView={details.slot} slot="summary-date" nameClassName={VALUE} />
      </div>
      <DeliveryGift message={details.giftMessage} slot="summary-gift" />
    </section>
  );
}
