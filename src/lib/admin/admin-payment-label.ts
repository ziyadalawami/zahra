import type { PaymentMethodValue, PaymentStatusValue } from "@/lib/payments/payment-rules";

export type AdminPaymentLabelKey = "refundNeeded" | "refunded" | "paid" | "failed" | "cash" | "unpaid";

export type AdminPaymentInput = {
  paymentMethod: PaymentMethodValue;
  paymentStatus: PaymentStatusValue;
  refundState: "NONE" | "NEEDED" | "REFUNDED" | null;
};

/**
 * The one payment label staff see for an order (specs/029-admin-pages FR-022, data-model.md): the
 * first that applies. A refund comes before everything else, so a cancelled order that is still
 * marked paid never hides one.
 */
export function adminPaymentLabel({ paymentMethod, paymentStatus, refundState }: AdminPaymentInput): AdminPaymentLabelKey {
  if (refundState === "NEEDED") return "refundNeeded";
  if (refundState === "REFUNDED") return "refunded";
  if (paymentStatus === "PAID") return "paid";
  if (paymentStatus === "FAILED") return "failed";
  if (paymentMethod === "CASH_ON_DELIVERY") return "cash";
  return "unpaid";
}
