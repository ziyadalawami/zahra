import type { OrderStatusValue } from "@/lib/checkout/order-status";
import type { PaymentMethodValue } from "@/lib/payments/payment-rules";

export type OrderStatusChange = {
  id: string;
  fromStatus: OrderStatusValue;
  toStatus: OrderStatusValue;
  changedAt: Date;
  /** STAFF changes carry the admin's name; SYSTEM ones are unpaid orders cancelled in time. */
  actor: "STAFF" | "CUSTOMER" | "SYSTEM";
  changedBy: { name: string } | null;
};

export type OrderHistoryEntry =
  | { kind: "placed"; id: "placed"; at: Date }
  | { kind: "paid"; id: "paid"; at: Date }
  | ({ kind: "change"; at: Date; adminName: string | null } & Omit<OrderStatusChange, "changedAt" | "changedBy">);

const RANK = { placed: 0, paid: 1, change: 2 } as const;

/**
 * Everything that happened to an order, as one list, oldest first (specs/029-admin-pages FR-027,
 * data-model.md). "Paid by card" is for card orders only: a cash order's payment is its delivery,
 * which the changes already list. Entries at the same moment keep the order placed, paid, changed.
 */
export function orderHistory({
  placedAt,
  paidAt,
  paymentMethod,
  statusChanges,
}: {
  placedAt: Date;
  paidAt: Date | null;
  paymentMethod: PaymentMethodValue;
  statusChanges: readonly OrderStatusChange[];
}): OrderHistoryEntry[] {
  const entries: OrderHistoryEntry[] = [{ kind: "placed", id: "placed", at: placedAt }];
  if (paidAt && paymentMethod === "CARD") entries.push({ kind: "paid", id: "paid", at: paidAt });
  for (const { changedAt, changedBy, ...change } of statusChanges) {
    entries.push({ ...change, kind: "change", at: changedAt, adminName: changedBy?.name ?? null });
  }
  return entries.sort((a, b) => a.at.getTime() - b.at.getTime() || RANK[a.kind] - RANK[b.kind]);
}
