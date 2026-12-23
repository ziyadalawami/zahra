import "server-only";
import type { CouponRefusal } from "./action-state";
import { decideCouponAttempt, normalizeCouponCode, type CouponEvaluation } from "./coupon-rules";
import {
  evaluateCouponRecord,
  findCouponByCode,
  recentCouponFailures,
  recordCouponFailure,
  type CouponRecord,
} from "./coupon-store";
import { logCouponEvent } from "./log";

export type CouponAttempt =
  | { ok: true; coupon: CouponRecord; discountMinor: number }
  | { ok: false; refusal: CouponRefusal };

/**
 * One try of a typed code, the same on both checkout steps (specs/027-cart-and-checkout research
 * R8; rules from specs/018-discount-coupons FR-009, FR-010): the shape of the code, the attempt
 * limit, then the evaluation. Only a refusal by evaluation counts as a failure. Callers sweep
 * overdue payments first, and save the coupon themselves.
 */
export async function attemptCoupon({
  userId,
  deviceKey,
  typed,
  subtotalMinor,
  now,
}: {
  userId: string;
  deviceKey: string;
  typed: string;
  /** The cart's lines only, before the fee (the same subtotal `orderTotals` adds up). */
  subtotalMinor: number;
  now: Date;
}): Promise<CouponAttempt> {
  const code = normalizeCouponCode(typed);
  if (!code) return { ok: false, refusal: { code: typed, fieldError: "format" } };

  const attempt = decideCouponAttempt({ ...(await recentCouponFailures({ userId, deviceKey }, now)), now });
  if (!attempt.ok) {
    logCouponEvent("coupon attempts limited", { userId, reason: "throttle.coupon" });
    return { ok: false, refusal: { code: typed, formError: attempt.error, retryAfterSeconds: attempt.retryAfterSeconds } };
  }

  const coupon = await findCouponByCode(code);
  const { evaluation } = await evaluateCouponRecord({ coupon, userId, subtotalMinor, now });
  if (!coupon || !evaluation.ok) {
    // An unknown code is always refused; the first case is only for the types.
    const { reason, minimumMinor, shortfallMinor }: Extract<CouponEvaluation, { ok: false }> = evaluation.ok
      ? { ok: false, reason: "invalid" }
      : evaluation;
    await recordCouponFailure({ userId, deviceKey }, now);
    logCouponEvent("coupon refused", { userId, couponId: coupon?.id, code, reason });
    return {
      ok: false,
      refusal: { code: typed, fieldError: reason, minimumMinor, shortfallMinor },
    };
  }
  return { ok: true, coupon, discountMinor: evaluation.discountMinor };
}
