import { LockIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { DeliveryCharges } from "@/components/checkout/delivery-charges";
import { SummaryTag } from "@/components/checkout/summary-tag";
import { ButtonLink } from "@/components/layout/button-link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { OrderTotals } from "@/lib/checkout/order-pricing";
import { env } from "@/lib/env";

/**
 * The cart's subtotal, delivery fee and total on the kraft tag (specs/006-shopping-cart FR-008,
 * contracts/ui-cart.md "CartSummary"; specs/012-delivery-slots-fee FR-012;
 * specs/027-cart-and-checkout FR-014). The amounts come from `orderTotals` on the server in minor
 * units, with the current fee. While a line needs attention, checkout waits and the tag says why.
 */
export async function CartSummary({
  totals,
  needsAttention = false,
}: {
  totals: OrderTotals;
  /** A line is short or out of stock: checkout waits (specs/011-product-inventory FR-012). */
  needsAttention?: boolean;
}) {
  const t = await getTranslations("cart.summary");
  return (
    <SummaryTag slot="cart-summary" heading={t("title")} headingId="cart-summary-title">
      <DeliveryCharges totals={totals} currency={env.STORE_CURRENCY} totalSlot="cart-total" className="mt-[14px]" />
      {needsAttention ? (
        <div className="mt-5 flex flex-col gap-3">
          <Alert variant="warning" data-slot="cart-needs-attention">
            <AlertDescription id="cart-needs-attention">{t("needsAttention")}</AlertDescription>
          </Alert>
          {/* Not a link: there is nowhere to go until the lines are fixed. */}
          <Button
            type="button"
            full
            disabled
            aria-disabled="true"
            aria-describedby="cart-needs-attention"
            data-slot="cart-checkout-unavailable"
          >
            {t("checkoutUnavailable")}
          </Button>
        </div>
      ) : (
        <ButtonLink href="/checkout" slot="cart-checkout" className="mt-5 w-full">
          {t("checkout")}
        </ButtonLink>
      )}
      <p className="mt-3 flex items-center justify-center gap-[6px] text-[13px] text-muted-foreground">
        <LockIcon strokeWidth={1.25} className="size-[15px] shrink-0" aria-hidden="true" />
        {t("waysToPay")}
      </p>
    </SummaryTag>
  );
}
