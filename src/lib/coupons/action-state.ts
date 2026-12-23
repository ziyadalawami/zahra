import type { CouponRefusalReason } from "./coupon-rules";

/**
 * Result of `applyCouponAction` (specs/018-discount-coupons contracts/routes.md). Success is a
 * redirect, so only errors come back. Keys are translations under `checkout.coupon.errors`.
 */
export type CouponFieldError = "format" | CouponRefusalReason;
export type CouponFormError = "tooManyAttempts" | "unexpected";

/** Why a code wasn't added, on either checkout step (specs/027-cart-and-checkout research R8). */
export type CouponRefusal = {
  /** The code as typed, echoed back so it stays in the field (FR-009). */
  code: string;
  fieldError?: CouponFieldError;
  formError?: CouponFormError;
  /** For `belowMinimum` (FR-009). */
  minimumMinor?: number;
  shortfallMinor?: number;
  /** For `tooManyAttempts`: when the next code may be tried (specs/020 FR-019). */
  retryAfterSeconds?: number;
};

/** A coupon that applies, with the discount it gives on this cart. */
export type AppliedCoupon = { code: string; amountMinor: number };

/** A coupon saved on the draft that no longer applies, and why (018 FR-012). */
export type RefusedCoupon = {
  code: string;
  reason: CouponRefusalReason;
  minimumMinor?: number;
  shortfallMinor?: number;
};

/** What the coupon buttons did, in words under the field. */
export type CouponPageNotice = "applied" | "replaced" | "removed";

export type CouponActionState =
  | { status: "idle"; nonce?: undefined }
  | ({
      status: "error";
      /** Unique per answer, so the form remounts with the typed code. */
      nonce: string;
    } & CouponRefusal);

export const INITIAL_COUPON_STATE: CouponActionState = { status: "idle" };
