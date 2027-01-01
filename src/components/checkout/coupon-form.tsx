"use client";

import { useLocale } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { applyCouponAction } from "@/app/[locale]/checkout/actions";
import { INITIAL_COUPON_STATE, type AppliedCoupon, type CouponActionState, type CouponPageNotice } from "@/lib/coupons/action-state";
import { CouponFields } from "./coupon-fields";

type CouponFormProps = {
  checkoutKey: string;
  currency: string;
  /** The coupon that applies now, with the discount it gives on this cart. */
  applied: AppliedCoupon | null;
  /** The code of a draft coupon that no longer applies, so it can still be removed (FR-012). */
  removable?: string | null;
  /** From `?coupon=` after a redirect (contracts/routes.md "Review page"). */
  notice: CouponPageNotice | null;
};

/**
 * The coupon on the review step, in its own form (specs/018-discount-coupons FR-007–FR-011,
 * contracts/ui-coupons.md "CouponForm"). The action is passed straight to `useActionState`, so it
 * works without JavaScript; a refusal remounts the form with the typed code and the reason. The review page
 * puts one `UnfoldScope` round it and the totals.
 */
export function CouponForm({ checkoutKey, currency, applied, removable = null, notice }: CouponFormProps) {
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<CouponActionState, FormData>(applyCouponAction, INITIAL_COUPON_STATE);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.status === "error") inputRef.current?.focus();
  }, [state]);

  const refusal = state.status === "error" ? state : null;
  return (
    <form key={state.nonce ?? "idle"} action={formAction} inert={pending} data-slot="coupon-form">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="checkoutKey" value={checkoutKey} />
      <CouponFields
        currency={currency}
        applied={applied}
        removable={removable}
        notice={notice}
        refusal={refusal}
        fieldOnlyWithoutCode
        typed={refusal?.code}
        inputRef={inputRef}
      />
    </form>
  );
}
