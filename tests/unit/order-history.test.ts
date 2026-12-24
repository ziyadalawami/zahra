import { describe, expect, it } from "vitest";
import { orderHistory, type OrderStatusChange } from "@/lib/admin/order-history";

/** specs/029-admin-pages FR-027, data-model.md "Order history". */
const at = (hour: number) => new Date(Date.UTC(2026, 11, 17, hour));
const change = (id: string, hour: number): OrderStatusChange => ({
  id,
  fromStatus: "PENDING",
  toStatus: "PREPARING",
  changedAt: at(hour),
  actor: "STAFF",
  changedBy: { name: "Layla" },
});
const ids = (entries: ReturnType<typeof orderHistory>) => entries.map((entry) => entry.id);

describe("orderHistory", () => {
  it("lists every entry oldest first, whatever order the changes come in", () => {
    const entries = orderHistory({ placedAt: at(9), paidAt: at(10), paymentMethod: "CARD", statusChanges: [change("late", 14), change("early", 12)] });
    expect(ids(entries)).toEqual(["placed", "paid", "early", "late"]);
  });

  it("starts with Placed for an order nobody has changed", () => {
    expect(ids(orderHistory({ placedAt: at(9), paidAt: null, paymentMethod: "CARD", statusChanges: [] }))).toEqual(["placed"]);
  });

  it("leaves the payment out for a cash order, whose payment is its delivery", () => {
    const entries = orderHistory({ placedAt: at(9), paidAt: at(12), paymentMethod: "CASH_ON_DELIVERY", statusChanges: [change("delivered", 12)] });
    expect(ids(entries)).toEqual(["placed", "delivered"]);
  });

  it("puts a payment before a change made at the same moment", () => {
    const entries = orderHistory({ placedAt: at(9), paidAt: at(12), paymentMethod: "CARD", statusChanges: [change("change", 12)] });
    expect(ids(entries)).toEqual(["placed", "paid", "change"]);
  });
});
