import type { CheckoutErrorKey, CheckoutField } from "./checkout-schema";
import type { AppliedCoupon, CouponPageNotice, CouponRefusal, RefusedCoupon } from "@/lib/coupons/action-state";
import type { OrderTotals } from "./order-pricing";
import type { CouponChange } from "./order-rules";

/** Form values echoed on every answer: the details, "Save to my addresses", the typed coupon code. */
export type CheckoutFormValueKey = CheckoutField | "saveAddress" | "code";

/** What the first step's tag shows about the coupon (specs/027-cart-and-checkout data-model.md). */
export type CheckoutCouponState = {
  /** The coupon that applies, with the discount it gives on this cart. */
  applied: AppliedCoupon | null;
  /** No draft exists yet, so the applied code travels in the form (research R8). */
  carried: boolean;
  /** A draft coupon that no longer applies: the tag says why, and it can still be removed. */
  refused: RefusedCoupon | null;
  totals: OrderTotals;
  notice: CouponPageNotice | null;
  refusal: CouponRefusal | null;
  /** "Continue" saved the details, but the carried code was refused and dropped. */
  detailsSaved?: boolean;
};

/** The coupon state with its defaults; the totals always include exactly the applied discount. */
export function checkoutCouponState(
  totals: (discountMinor: number) => OrderTotals,
  applied: AppliedCoupon | null,
  rest: Partial<Pick<CheckoutCouponState, "carried" | "refused" | "notice" | "refusal">> = {},
): CheckoutCouponState {
  return {
    carried: false,
    refused: null,
    notice: null,
    refusal: null,
    ...rest,
    applied,
    totals: totals(applied?.amountMinor ?? 0),
  };
}

/** Form-level errors, translation keys under `checkout.errors` (contracts/routes.md). */
export type CheckoutFormError =
  | "cartEmpty"
  | "confirmationRequired"
  | "cartChanged"
  | "deliveryDateUnavailable"
  | "pendingLimit"
  | "dailyLimit"
  /** Card payment can't take this total (specs/018-discount-coupons FR-017). */
  | "cardNotAllowed"
  | "unexpected";

/** Product names in the page's language, per kind of change (FR-018). */
export type CheckoutChanges = {
  removed: string[];
  added: string[];
  quantityChanged: string[];
  priceChanged: string[];
  /** The delivery fee or the slot's times changed since review (specs/012-delivery-slots-fee R7). */
  feeChanged?: boolean;
  slotTimesChanged?: boolean;
  /** The coupon no longer gives the reviewed discount (specs/018-discount-coupons FR-012). */
  couponChanged?: CouponChange;
};

/** `/checkout?notice=`: why "Place order" sent the customer back (012 research R5). */
export const SLOT_NOTICES = ["slotFull", "slotOff", "slotTooLate"] as const;

export type SlotNotice = (typeof SLOT_NOTICES)[number];

export function parseSlotNotice(value: unknown): SlotNotice | null {
  return typeof value === "string" && (SLOT_NOTICES as readonly string[]).includes(value) ? (value as SlotNotice) : null;
}

/**
 * Result of the checkout Server Actions (specs/007-checkout contracts/routes.md). Success is a
 * redirect; errors and the first step's coupon answers (specs/027-cart-and-checkout R7) come back
 * as state. Serializable; never contains a price the server trusts.
 */
export type CheckoutActionState =
  | { status: "idle"; nonce?: undefined }
  | {
      status: "error";
      /** Unique per answer, so the form can react to a repeated identical error. */
      nonce: string;
      formError?: CheckoutFormError;
      fieldErrors?: Partial<Record<CheckoutField, CheckoutErrorKey>>;
      /**
       * Everything typed, echoed back so nothing is lost (FR-009), including "Save to my
       * addresses" (specs/009-user-profile research R6).
       */
      values?: Partial<Record<CheckoutFormValueKey, string>>;
      changes?: CheckoutChanges;
      /** Absent: the tag stays as the page loaded it. */
      coupon?: CheckoutCouponState;
    }
  | {
      /** A coupon button was answered, or "Continue" couldn't add the carried code. */
      status: "coupon";
      nonce: string;
      values: Partial<Record<CheckoutFormValueKey, string>>;
      coupon: CheckoutCouponState;
    };

export const INITIAL_CHECKOUT_ACTION_STATE: CheckoutActionState = { status: "idle" };
