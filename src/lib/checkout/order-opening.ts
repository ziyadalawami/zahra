import type { PaymentStatusValue } from "@/lib/payments/payment-rules";
import type { OrderStatusValue } from "./order-status";

/**
 * How the order page opens (specs/027-cart-and-checkout research R13, FR-029). `placed` thanks the
 * customer; `later` names the order and its status. Pure.
 */
export type OrderOpening = "placed" | "later";

/**
 * Thanks only while the order is Pending, and only just after placing it (`?placed=1`) or paying
 * for it (`?payment=returned`, once the payment is confirmed). So an old link never thanks anyone
 * for a cancelled order, and an unconfirmed payment isn't called placed.
 */
export function orderOpening({
  status,
  placed,
  returned,
  paymentStatus,
}: {
  status: OrderStatusValue;
  placed: boolean;
  returned: boolean;
  paymentStatus: PaymentStatusValue;
}): OrderOpening {
  if (status !== "PENDING") return "later";
  return placed || (returned && paymentStatus === "PAID") ? "placed" : "later";
}
