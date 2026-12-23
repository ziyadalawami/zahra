import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { OrderTotals } from "@/lib/checkout/order-pricing";
import { formatStorePrice } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * Subtotal, delivery fee ("Free delivery" at 0) and total (specs/012-delivery-slots-fee FR-012,
 * contracts/ui-delivery.md "DeliveryCharges"), in the boards' `.sumrow` rows. The amounts come from
 * `orderTotals` before an order is placed, and from the stored order afterwards (FR-013), never
 * from the browser. A coupon adds a discount row between the subtotal and the fee
 * (specs/018-discount-coupons FR-008, FR-016, research R13).
 *
 * It uses hooks and takes the currency as a prop, so the first checkout step can show new totals
 * after a coupon answer (specs/027-cart-and-checkout research R3).
 */
export function DeliveryCharges({
  totals,
  currency,
  totalSlot,
  discount,
  className,
}: {
  totals: OrderTotals;
  /** The store currency, or a stored order's own. */
  currency: string;
  /** The applied coupon's code and discount; omitted or null: no discount row. */
  discount?: { code: string; amountMinor: number } | null;
  /** `data-slot` of the total, for example `cart-total`. */
  totalSlot: string;
  className?: string;
}) {
  const t = useTranslations("cart.summary");
  const format = useFormatter();
  const price = (amountMinor: number) => formatStorePrice(format, amountMinor, currency);
  return (
    <dl data-slot="delivery-charges" className={cn("flex flex-col text-[15px] text-foreground", className)}>
      <Row label={t("subtotal")} slot="charges-subtotal">
        {price(totals.subtotalMinor)}
      </Row>
      {discount ? (
        <Row
          label={t.rich("discount", { code: () => <bdi dir="ltr">{discount.code}</bdi> })}
          slot="charges-discount"
          rowSlot="charges-discount-row"
          className="text-success"
        >
          {t.rich("discountAmount", { amount: () => price(discount.amountMinor) })}
        </Row>
      ) : null}
      <Row label={t("deliveryFee")} slot="charges-delivery-fee">
        {totals.deliveryFeeMinor === 0 ? t("freeDelivery") : price(totals.deliveryFeeMinor)}
      </Row>
      <Row
        label={t("total")}
        slot={totalSlot}
        className="mt-2 border-t border-pomegranate/[.18] pt-4 text-lg font-medium"
      >
        {price(totals.totalMinor)}
      </Row>
    </dl>
  );
}

function Row({
  label,
  slot,
  rowSlot,
  className,
  children,
}: {
  label: ReactNode;
  slot: string;
  rowSlot?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-slot={rowSlot} className={cn("flex items-baseline justify-between gap-3 py-2", className)}>
      <dt className="min-w-0 break-words">{label}</dt>
      <dd data-slot={slot} className="shrink-0 tabular-nums">
        {children}
      </dd>
    </div>
  );
}
