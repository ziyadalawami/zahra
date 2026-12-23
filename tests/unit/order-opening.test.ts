import { describe, expect, it } from "vitest";
import { orderOpening } from "@/lib/checkout/order-opening";
import { ORDER_STATUSES } from "@/lib/checkout/order-status";

// specs/027-cart-and-checkout research R13.
const base = { status: "PENDING", placed: false, returned: false, paymentStatus: "UNPAID" } as const;

describe("orderOpening", () => {
  it("thanks the customer right after placing", () => {
    expect(orderOpening({ ...base, placed: true })).toBe("placed");
  });

  it("thanks the customer back from the payment page only once the payment is confirmed", () => {
    expect(orderOpening({ ...base, returned: true, paymentStatus: "PAID" })).toBe("placed");
    expect(orderOpening({ ...base, returned: true })).toBe("later");
    expect(orderOpening({ ...base, returned: true, paymentStatus: "FAILED" })).toBe("later");
  });

  it("names the order on every later visit, paid or not", () => {
    expect(orderOpening(base)).toBe("later");
    expect(orderOpening({ ...base, paymentStatus: "PAID" })).toBe("later");
  });

  it.each(ORDER_STATUSES.filter((status) => status !== "PENDING"))("never thanks on an old link once %s", (status) => {
    expect(orderOpening({ status, placed: true, returned: true, paymentStatus: "PAID" })).toBe("later");
  });
});
