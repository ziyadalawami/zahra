import { describe, expect, it } from "vitest";
import type { OccasionSlug } from "@/lib/catalog/occasions";
import { relatedProducts } from "@/lib/catalog/related-products";

// specs/026-shop-and-product FR-026, research R15.

function item(slug: string, categorySlug: string, occasionSlugs: OccasionSlug[] = [], stock = 5) {
  return { slug, categorySlug, occasionSlugs, stock };
}

const PRODUCT = item("tulips", "bouquets", ["graduation"]);
const slugs = (items: { slug: string }[]) => items.map(({ slug }) => slug);

describe("relatedProducts", () => {
  it("leaves out the product itself", () => {
    expect(slugs(relatedProducts(PRODUCT, [PRODUCT, item("posy", "bouquets")]))).toEqual(["posy"]);
  });

  it("puts the same category first, then a shared occasion, then the rest, each in shop order", () => {
    const catalog = [
      item("fern", "plants"),
      item("cactus", "plants", ["graduation"]),
      item("posy", "bouquets"),
      item("rose", "single-flowers", ["graduation", "wedding"]),
      item("basket", "bouquets", ["graduation"]),
    ];
    expect(slugs(relatedProducts(PRODUCT, catalog, 5))).toEqual(["posy", "basket", "cactus", "rose", "fern"]);
  });

  it("puts everything in stock before anything sold out", () => {
    const catalog = [item("posy", "bouquets", [], 0), item("fern", "plants"), item("cactus", "plants", ["graduation"], 0)];
    expect(slugs(relatedProducts(PRODUCT, catalog))).toEqual(["fern", "posy", "cactus"]);
  });

  it("stops at four, and is empty for a store with one product", () => {
    const catalog = ["a", "b", "c", "d", "e"].map((slug) => item(slug, "bouquets"));
    expect(slugs(relatedProducts(PRODUCT, catalog))).toEqual(["a", "b", "c", "d"]);
    expect(relatedProducts(PRODUCT, [PRODUCT])).toEqual([]);
  });
});
