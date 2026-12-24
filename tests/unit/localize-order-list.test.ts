import { describe, expect, it } from "vitest";
import { localizeOrderListItem } from "@/lib/checkout/localize-order";

// specs/028-account-auth-errors data-model.md "Order in the list": up to three photo paths, in the
// order's own sequence, with null where the product or its photo is gone.

type Row = Parameters<typeof localizeOrderListItem>[0];

const photo = (path: string): Row["items"][number] => ({ product: { images: [{ path }] } });

function row(items: Row["items"]): Row {
  return {
    orderNumber: "K7MQ4T9D",
    status: "PENDING",
    currency: "USD",
    totalMinor: 14130,
    placedAt: new Date("2026-12-16T09:00:00Z"),
    deliveryDate: new Date("2026-12-17T00:00:00Z"),
    paymentMethod: "CARD",
    paymentStatus: "UNPAID",
    paymentDeadline: null,
    items,
  };
}

describe("localizeOrderListItem", () => {
  it("gives each item's photo in the order's sequence", () => {
    expect(localizeOrderListItem(row([photo("/b.jpg"), photo("/a.jpg")])).photos).toEqual(["/b.jpg", "/a.jpg"]);
  });

  it("shows three photos at most", () => {
    const items = ["/1.jpg", "/2.jpg", "/3.jpg", "/4.jpg"].map(photo);
    expect(localizeOrderListItem(row(items)).photos).toEqual(["/1.jpg", "/2.jpg", "/3.jpg"]);
  });

  it("keeps the place of a deleted product and of a product without a photo", () => {
    expect(localizeOrderListItem(row([{ product: null }, photo("/a.jpg"), { product: { images: [] } }])).photos).toEqual([
      null,
      "/a.jpg",
      null,
    ]);
  });

  it("carries the number, total, dates and payment, but no time or coupon", () => {
    const item = localizeOrderListItem(row([photo("/a.jpg")]));
    expect(item).toMatchObject({
      displayNumber: "K7MQ-4T9D",
      totalMinor: 14130,
      deliveryDate: "2026-12-17",
      payment: { method: "CARD", status: "UNPAID", deadline: null },
    });
    expect(item).not.toHaveProperty("slot");
    expect(item).not.toHaveProperty("discount");
  });
});
