import { describe, expect, it } from "vitest";
import { couponPreview } from "@/lib/coupons/coupon-preview";

const VALUES = {
  code: " eid15 ",
  kind: "PERCENTAGE",
  percent: "15",
  amount: "20",
  maxDiscount: "100",
  minOrder: "80.5",
  expiresOn: "2027-01-30",
  usageLimit: "100",
  perCustomerLimit: "1",
};

describe("couponPreview", () => {
  it("reads the chosen kind's fields as they will be saved", () => {
    expect(couponPreview(VALUES, 2)).toEqual({
      code: "EID15",
      discount: { percent: 15, maxMinor: 10000 },
      minOrderMinor: 8050,
      expiresOn: "2027-01-30",
      usageLimit: 100,
      perCustomerLimit: 1,
    });
    expect(couponPreview({ ...VALUES, kind: "FIXED_AMOUNT" }, 2).discount).toEqual({ amountMinor: 2000 });
  });

  it("takes Arabic digits", () => {
    expect(couponPreview({ ...VALUES, percent: "\u0661\u0665" }, 2).discount).toEqual({ percent: 15, maxMinor: 10000 });
  });

  it("leaves out what is empty or can't be saved", () => {
    const empty = { code: "", kind: "PERCENTAGE", percent: "120", amount: "", maxDiscount: "x", minOrder: "0", expiresOn: "2027-02-30", usageLimit: "0", perCustomerLimit: "" };
    expect(couponPreview(empty, 2)).toEqual({
      code: "",
      discount: null,
      minOrderMinor: null,
      expiresOn: null,
      usageLimit: null,
      perCustomerLimit: null,
    });
  });
});
