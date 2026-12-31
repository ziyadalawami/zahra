"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { SummaryTag } from "@/components/checkout/summary-tag";
import { couponPreview } from "@/lib/coupons/coupon-preview";
import type { CouponInputField } from "@/lib/coupons/coupon-schemas";
import { formatCalendarDay } from "@/lib/locale-format";
import { currencyFractionDigits, formatStorePrice } from "@/lib/money";

type CouponPreviewTagProps = {
  /** The form's values as typed so far. */
  values: Record<CouponInputField, string>;
  currency: string;
  /** The form's buttons. */
  children: ReactNode;
};

/** The coupon as customers will get it, on the kraft tag beside its form. */
export function CouponPreviewTag({ values, currency, children }: CouponPreviewTagProps) {
  const t = useTranslations("admin.coupons");
  const format = useFormatter();
  const coupon = couponPreview(values, currencyFractionDigits(currency));
  const { discount } = coupon;
  const price = (minor: number) => formatStorePrice(format, minor, currency);
  const rules = [
    coupon.minOrderMinor === null ? t("preview.anyOrder") : t("preview.ordersFrom", { amount: price(coupon.minOrderMinor) }),
    coupon.expiresOn && t("preview.until", { date: formatCalendarDay(format, coupon.expiresOn) }),
    coupon.usageLimit && t("preview.uses", { count: coupon.usageLimit }),
    coupon.perCustomerLimit && t("preview.perCustomer", { count: coupon.perCustomerLimit }),
  ].filter((rule) => rule !== null);

  return (
    <SummaryTag heading={t("preview.title")} headingId="coupon-preview-heading" slot="coupon-preview">
      <div className="mt-4 text-center">
        <p
          dir="ltr"
          className="inline-block max-w-full rounded-md border-[1.5px] border-dashed border-pomegranate/40 px-4 py-2 text-lg font-medium tracking-[0.06em] break-all text-ink"
        >
          {coupon.code || t("preview.codePlaceholder")}
        </p>
        <p
          data-slot="coupon-preview-discount"
          className={discount ? "mt-4 font-display text-[36px] leading-[1.2] font-light break-words text-ink" : "mt-4 py-[10px] text-[15px] text-muted-foreground"}
        >
          {discount === null
            ? t("preview.noDiscount")
            : "percent" in discount
              ? t("value.percentage", { percent: discount.percent })
              : t.rich("value.fixed", { amount: () => price(discount.amountMinor) })}
        </p>
        {discount && "percent" in discount && discount.maxMinor !== null ? (
          <p className="text-[15px] text-ink">{t("preview.upTo", { amount: price(discount.maxMinor) })}</p>
        ) : null}
      </div>
      <ul className="mt-4 flex flex-col gap-2 border-t border-pomegranate/[.18] pt-[14px] text-[15px] text-ink">
        {rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <div className="mt-5 flex flex-col gap-[10px]">{children}</div>
    </SummaryTag>
  );
}
