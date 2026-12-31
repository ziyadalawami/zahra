import { toLatinDigits } from "@/lib/catalog/price-input";
import { isRealIsoDate, type IsoDate } from "@/lib/checkout/delivery-date";
import { parseMoneyInput } from "@/lib/money";
import { COUPON_USAGE_LIMIT_MAX, wholeNumber, type CouponInputField } from "./coupon-schemas";

export type CouponPreview = {
  /** In capitals, as it will be saved; empty while nothing is typed. */
  code: string;
  discount: { percent: number; maxMinor: number | null } | { amountMinor: number } | null;
  minOrderMinor: number | null;
  expiresOn: IsoDate | null;
  usageLimit: number | null;
  perCustomerLimit: number | null;
};

function inRange(raw: string, max: number): number | null {
  const number = wholeNumber(raw);
  return number !== null && number >= 1 && number <= max ? number : null;
}

/**
 * What the coupon tag shows while staff type: each value by itself, read by the same rules as the
 * save (`parseCouponInput`). A value that can't be saved is left out; the form's own errors explain it.
 */
export function couponPreview(values: Record<CouponInputField, string>, fractionDigits: number): CouponPreview {
  const money = (raw: string) => {
    const result = parseMoneyInput(raw, fractionDigits);
    return "minor" in result ? result.minor : null;
  };
  const percent = inRange(values.percent, 100);
  const amountMinor = money(values.amount);
  const expiresOn = toLatinDigits(values.expiresOn.trim());
  return {
    code: toLatinDigits(values.code.trim()).toUpperCase(),
    discount:
      values.kind === "FIXED_AMOUNT"
        ? amountMinor === null
          ? null
          : { amountMinor }
        : percent === null
          ? null
          : { percent, maxMinor: money(values.maxDiscount) },
    minOrderMinor: money(values.minOrder),
    expiresOn: isRealIsoDate(expiresOn) ? expiresOn : null,
    usageLimit: inRange(values.usageLimit, COUPON_USAGE_LIMIT_MAX),
    perCustomerLimit: inRange(values.perCustomerLimit, COUPON_USAGE_LIMIT_MAX),
  };
}
