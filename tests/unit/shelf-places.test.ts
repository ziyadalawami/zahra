import { describe, expect, it } from "vitest";
import { SHELF_FLOWERS } from "@/lib/home/shelf-flowers";
import { shelfPlaces } from "@/lib/home/shelf-places";
import { PRODUCT_SEEDS } from "../../prisma/seed-data/products";

// specs/030-home-depth-motion FR-031, FR-033, FR-035, FR-036, data-model.md §1 and §2.
const PRODUCTS = PRODUCT_SEEDS.map(({ slug, position, featured }) => ({ slug, position, featured: featured ?? false, inStock: true }));

const slugs = (products: readonly (typeof PRODUCTS)[number][]) =>
  shelfPlaces(products).map(({ place, flowers }) => [place, flowers.map(({ product }) => product.slug)]);

describe("shelfPlaces", () => {
  it("fills the four places in order, featured products first and then the store's order", () => {
    const filled = shelfPlaces(PRODUCTS);
    expect(filled.map(({ place }) => place)).toEqual(["bud", "wide", "pot", "jar"]);
    for (const { flowers } of filled) {
      const order = flowers.map(({ product }) => (product.featured ? 0 : 1000) + product.position);
      expect(order).toEqual([...order].sort((a, b) => a - b));
    }
  });

  it("puts a product first in its place once staff feature it", () => {
    const last = shelfPlaces(PRODUCTS)[0].flowers.at(-1)!.product.slug;
    const featured = PRODUCTS.map((product) => ({ ...product, featured: product.slug === last }));
    expect(shelfPlaces(featured)[0].flowers[0].product.slug).toBe(last);
  });

  it("shows no product twice, and only products that have a cut-out", () => {
    const shown = shelfPlaces([...PRODUCTS, { slug: "new-product", position: 1, featured: true, inStock: true }]).flatMap(
      ({ flowers }) => flowers.map(({ product }) => product.slug),
    );
    expect(new Set(shown).size).toBe(shown.length);
    expect([...shown].sort()).toEqual(SHELF_FLOWERS.map(({ slug }) => slug).sort());
  });

  it("leaves out sold-out products, and a place with nothing left", () => {
    const wide = ["tulip-carnival", "sunset-tulips"];
    const products = PRODUCTS.map((product) => ({ ...product, inStock: !wide.includes(product.slug) }));
    expect(slugs(products).map(([place]) => place)).toEqual(["bud", "pot", "jar"]);
    expect(slugs(products).flat(2)).not.toContain("tulip-carnival");
  });

  it("is empty when there is nothing to show", () => {
    expect(shelfPlaces([])).toEqual([]);
    expect(shelfPlaces(PRODUCTS.map((product) => ({ ...product, inStock: false })))).toEqual([]);
  });

  it("only lists products of the store, once each", () => {
    const listed = SHELF_FLOWERS.map(({ slug }) => slug);
    expect(new Set(listed).size).toBe(listed.length);
    for (const slug of listed) expect(PRODUCTS.map((product) => product.slug)).toContain(slug);
  });
});
