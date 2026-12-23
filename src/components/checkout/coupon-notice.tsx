import { useFormatter, useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { RefusedCoupon } from "@/lib/coupons/action-state";
import { formatStorePrice } from "@/lib/money";

/**
 * Shown on both checkout steps when the draft's coupon no longer applies (specs/018-discount-coupons
 * FR-012, contracts/ui-coupons.md "CouponNotice"): the summary already leaves the discount out,
 * and the coupon part below offers "Remove". The reason wording matches the apply errors.
 */
export function CouponNotice({ refused, currency }: { refused: RefusedCoupon; currency: string }) {
  const { code, reason, minimumMinor, shortfallMinor } = refused;
  const t = useTranslations("checkout.coupon");
  const format = useFormatter();
  const reasonText =
    reason === "belowMinimum"
      ? t("reasons.belowMinimum", {
          minimum: formatStorePrice(format, minimumMinor ?? 0, currency),
          shortfall: formatStorePrice(format, shortfallMinor ?? 0, currency),
        })
      : t(`reasons.${reason}`);
  return (
    <Alert role="status" variant="destructive" data-slot="coupon-no-longer-applies">
      <AlertDescription>
        {t.rich("noLongerApplies", {
          code: () => <bdi dir="ltr">{code}</bdi>,
          reason: reasonText,
        })}
      </AlertDescription>
    </Alert>
  );
}
