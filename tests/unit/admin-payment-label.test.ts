import { describe, expect, it } from "vitest";
import { adminPaymentLabel, type AdminPaymentInput } from "@/lib/admin/admin-payment-label";

/** specs/029-admin-pages FR-022, data-model.md "Payment label": the first that applies wins. */
const order = (over: Partial<AdminPaymentInput> = {}): AdminPaymentInput => ({
  paymentMethod: "CARD",
  paymentStatus: "UNPAID",
  refundState: null,
  ...over,
});

describe("adminPaymentLabel", () => {
  it.each([
    ["a refund still owed, even though it is paid", order({ paymentStatus: "PAID", refundState: "NEEDED" }), "refundNeeded"],
    ["a refund that was made, even though it is paid", order({ paymentStatus: "PAID", refundState: "REFUNDED" }), "refunded"],
    ["a paid card order", order({ paymentStatus: "PAID" }), "paid"],
    ["a delivered cash order", order({ paymentMethod: "CASH_ON_DELIVERY", paymentStatus: "PAID" }), "paid"],
    ["a declined card", order({ paymentStatus: "FAILED" }), "failed"],
    ["a cash order that isn't delivered", order({ paymentMethod: "CASH_ON_DELIVERY" }), "cash"],
    ["a card order waiting for payment", order(), "unpaid"],
  ] as const)("%s", (_name, input, expected) => {
    expect(adminPaymentLabel(input)).toBe(expected);
  });
});
