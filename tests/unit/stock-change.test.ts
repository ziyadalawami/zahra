import { describe, expect, it } from "vitest";
import { previewStockChange } from "@/lib/admin/stock-change";

// What the product form says under the stock field before saving (specs/011-product-inventory FR-002).
describe("previewStockChange", () => {
  it("says the stock after saving", () => {
    expect(previewStockChange(20, "add", "12")).toEqual({ kind: "after", stock: 32 });
    expect(previewStockChange(20, "remove", "٢٠")).toEqual({ kind: "after", stock: 0 });
  });

  it("changes nothing while the field is empty or 0", () => {
    expect(previewStockChange(20, "remove", " ")).toEqual({ kind: "none" });
    expect(previewStockChange(20, "add", "0")).toEqual({ kind: "none" });
  });

  it("refuses what the server would refuse", () => {
    expect(previewStockChange(20, "remove", "21")).toEqual({ kind: "tooLow" });
    expect(previewStockChange(20, "add", "9980")).toEqual({ kind: "tooHigh" });
    expect(previewStockChange(20, "add", "-3")).toEqual({ kind: "invalid" });
  });
});
