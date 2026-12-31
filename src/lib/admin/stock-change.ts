/**
 * A stock change as plain functions, shared by the product form and the server
 * (specs/011-product-inventory FR-002): staff choose Add or Remove and type a plain number.
 */
import { toLatinDigits } from "@/lib/catalog/price-input";
import { MAX_STOCK } from "@/lib/catalog/stock-rules";

export const STOCK_DIRECTIONS = ["add", "remove"] as const;
export type StockDirection = (typeof STOCK_DIRECTIONS)[number];

/** The signed change: 0 when nothing is typed, `null` when it isn't a whole number of 1 to 4 digits. */
export function parseStockChange(direction: StockDirection, raw: string): number | null {
  const text = toLatinDigits(raw.trim());
  if (text === "") return 0;
  if (!/^\d{1,4}$/.test(text)) return null;
  const amount = Number.parseInt(text, 10);
  return direction === "remove" && amount > 0 ? -amount : amount;
}

/** What the form says about a change before it is saved. */
export type StockChangePreview =
  | { kind: "none" }
  | { kind: "after"; stock: number }
  | { kind: "invalid" }
  | { kind: "tooLow" }
  | { kind: "tooHigh" };

export function previewStockChange(current: number, direction: StockDirection, raw: string): StockChangePreview {
  const change = parseStockChange(direction, raw);
  if (change === null) return { kind: "invalid" };
  if (change === 0) return { kind: "none" };
  const stock = current + change;
  if (stock < 0) return { kind: "tooLow" };
  if (stock > MAX_STOCK) return { kind: "tooHigh" };
  return { kind: "after", stock };
}
