import { describe, expect, it } from "vitest";
import {
  countActive,
  countByCategory,
  countByOccasion,
  EMPTY_QUERY,
  filterFacets,
  hasFewMatches,
  isActive,
  isIndexableView,
  matchesShopQuery,
  parseShopQuery,
  showSameDayTile,
  toFacets,
  toSearchParams,
  withoutColor,
  type ProductFacets,
} from "@/lib/catalog/shop-query";

// specs/005-shop-discovery FR-011 to FR-028, research R2–R5.

const ROSE = toFacets({
  id: "1",
  slug: "blush-rose-posy",
  categorySlug: "bouquets",
  nameEn: "Blush Rose Posy",
  nameAr: "باقة الورد الخجول",
  priceMinor: 4500,
  colors: ["pink"],
  occasionSlugs: ["new-home", "sympathy"],
});

const TULIP = toFacets({
  id: "2",
  slug: "sunset-tulips",
  categorySlug: "bouquets",
  nameEn: "Sunset Tulips",
  nameAr: "توليب الغروب",
  priceMinor: 6000,
  colors: ["orange", "purple"],
  occasionSlugs: ["just-because"],
});

const PLANT = toFacets({
  id: "3",
  slug: "evergreen-desk-plant",
  categorySlug: "plants",
  nameEn: "Evergreen Desk Plant",
  nameAr: "نبتة المكتب الدائمة الخضرة",
  priceMinor: 10000,
  colors: ["green"],
  occasionSlugs: ["graduation"],
});

const ALL: ProductFacets[] = [ROSE, TULIP, PLANT];

function slugsFor(search: string): string[] {
  const query = parseShopQuery(new URLSearchParams(search));
  return ALL.filter((item) => matchesShopQuery(item, query, "USD")).map((item) => item.slug);
}

describe("parseShopQuery", () => {
  it("returns the empty query for an empty address", () => {
    expect(parseShopQuery({})).toEqual(EMPTY_QUERY);
    expect(isActive(parseShopQuery({}))).toBe(false);
  });

  it("reads repeated keys, drops unknown values and orders them for display", () => {
    const query = parseShopQuery(
      new URLSearchParams("occasion=sympathy&occasion=birthday&occasion=new-home&occasion=sympathy&color=green&color=teal&color=pink"),
    );
    expect(query.occasions).toEqual(["new-home", "sympathy"]);
    expect(query.colors).toEqual(["pink", "green"]);
  });

  it("accepts Next's searchParams object shape", () => {
    const query = parseShopQuery({ q: "  Rose ", color: ["pink", "red"], occasion: "thank-you" });
    expect(query.qDisplay).toBe("Rose");
    expect(query.q).toBe("rose");
    expect(query.colors).toEqual(["pink", "red"]);
    expect(query.occasions).toEqual(["thank-you"]);
  });

  it("cuts the search to 100 characters", () => {
    const query = parseShopQuery({ q: "a".repeat(150) });
    expect(query.qDisplay).toHaveLength(100);
  });

  it("swaps a lowest price above the highest", () => {
    const query = parseShopQuery({ min: "120", max: "40" });
    expect([query.minMajor, query.maxMajor]).toEqual([40, 120]);
  });

  it("flags an invalid price end and keeps the other", () => {
    const query = parseShopQuery({ min: "abc", max: "١٠٠" });
    expect(query.minMajor).toBeNull();
    expect(query.maxMajor).toBe(100);
    expect(query.problems).toEqual({ min: true, max: false });
    expect(query.invalidInput.min).toBe("abc");
  });

  it("ignores a category parameter", () => {
    expect(isActive(parseShopQuery({ category: "plants" }))).toBe(false);
  });
});

describe("toSearchParams", () => {
  it("writes the canonical order and round-trips", () => {
    const query = parseShopQuery(
      new URLSearchParams("max=120&color=pink&q=rose&occasion=sympathy&min=40&occasion=new-home"),
    );
    const text = toSearchParams(query).toString();
    expect(text).toBe("q=rose&occasion=new-home&occasion=sympathy&color=pink&min=40&max=120");
    expect(parseShopQuery(new URLSearchParams(text))).toEqual(query);
  });

  it("leaves out invalid prices and empty values", () => {
    expect(toSearchParams(parseShopQuery({ min: "abc", q: "  " })).toString()).toBe("");
  });

  it("drops a removed value", () => {
    const query = parseShopQuery({ color: ["pink", "green"] });
    expect(toSearchParams(withoutColor(query, "pink")).toString()).toBe("color=green");
  });
});

// specs/010-product-extras FR-005, FR-014, research R6, R13.
describe("sort", () => {
  it("reads each valid sort", () => {
    for (const sort of ["price-asc", "price-desc", "newest", "popular"] as const) {
      expect(parseShopQuery({ sort }).sort).toBe(sort);
    }
  });

  it("treats the spelled-out default, other cases and unknown values as the default", () => {
    for (const sort of ["recommended", "PRICE-ASC", "x", ""]) {
      expect(parseShopQuery({ sort }).sort, sort).toBe("recommended");
    }
  });

  it("writes the sort after max, and leaves the default out", () => {
    const query = parseShopQuery(new URLSearchParams("sort=newest&max=50&color=red"));
    expect(toSearchParams(query).toString()).toBe("color=red&max=50&sort=newest");
    expect(toSearchParams(parseShopQuery({ sort: "recommended" })).toString()).toBe("");
  });

  it("is not a filter", () => {
    const query = parseShopQuery({ sort: "price-desc" });
    expect(isActive(query)).toBe(false);
    expect(countActive(query)).toBe(0);
  });

  it("decides which views search engines index", () => {
    expect(isIndexableView(EMPTY_QUERY, 1)).toBe(true);
    expect(isIndexableView(parseShopQuery({ sort: "newest" }), 1)).toBe(false);
    expect(isIndexableView(parseShopQuery({ color: "pink" }), 1)).toBe(false);
    expect(isIndexableView(EMPTY_QUERY, 2)).toBe(false);
  });
});

describe("countActive", () => {
  it("counts occasions, colors and the price range once, not the search", () => {
    expect(
      countActive(parseShopQuery({ q: "rose", occasion: ["sympathy"], color: ["pink", "red"], min: "5", max: "9" })),
    ).toBe(4);
  });
});

describe("matchesShopQuery", () => {
  it("matches everything with no query", () => {
    expect(slugsFor("")).toEqual(["blush-rose-posy", "sunset-tulips", "evergreen-desk-plant"]);
  });

  it("searches English and Arabic names in any locale", () => {
    expect(slugsFor("q=TULIP")).toEqual(["sunset-tulips"]);
    expect(slugsFor("q=توليب")).toEqual(["sunset-tulips"]);
    expect(slugsFor("q=تُوليب")).toEqual(["sunset-tulips"]);
    expect(slugsFor("q=الورد")).toEqual(["blush-rose-posy"]);
  });

  it("does not match across the English and Arabic names", () => {
    expect(slugsFor("q=posy باقة")).toEqual([]);
  });

  it("treats symbols and markup as plain text", () => {
    expect(slugsFor("q=%25")).toEqual([]);
    expect(slugsFor("q=_")).toEqual([]);
    expect(slugsFor("q=<script>")).toEqual([]);
  });

  it("uses OR within occasions and within colors", () => {
    expect(slugsFor("occasion=sympathy&occasion=graduation")).toEqual([
      "blush-rose-posy",
      "evergreen-desk-plant",
    ]);
    expect(slugsFor("color=purple&color=green")).toEqual(["sunset-tulips", "evergreen-desk-plant"]);
  });

  it("uses AND across kinds", () => {
    expect(slugsFor("occasion=new-home&color=pink")).toEqual(["blush-rose-posy"]);
    expect(slugsFor("occasion=new-home&color=green")).toEqual([]);
    expect(slugsFor("q=rose&max=40")).toEqual([]);
  });

  it("compares prices inclusively in minor units", () => {
    expect(slugsFor("min=45&max=60")).toEqual(["blush-rose-posy", "sunset-tulips"]);
    expect(slugsFor("min=46")).toEqual(["sunset-tulips", "evergreen-desk-plant"]);
    expect(slugsFor("max=99")).toEqual(["blush-rose-posy", "sunset-tulips"]);
  });

  it("never matches a color filter for a product with no colors", () => {
    const bare = { ...ROSE, colors: [] };
    expect(matchesShopQuery(bare, parseShopQuery({ color: "pink" }), "USD")).toBe(false);
    expect(matchesShopQuery(bare, parseShopQuery({}), "USD")).toBe(true);
  });
});

// specs/026-shop-and-product data-model §1, research R3, R7, R20.

function queryFor(search: string) {
  return parseShopQuery(new URLSearchParams(search));
}

describe("countByCategory", () => {
  it("counts every product without filters", () => {
    expect(countByCategory(ALL, EMPTY_QUERY, "USD")).toEqual({ all: 3, bySlug: { bouquets: 2, plants: 1 } });
  });

  it.each(["", "color=pink", "occasion=new-home&occasion=graduation", "q=rose", "min=50&max=100", "color=red"])(
    "gives each tab the total of its own page for ?%s",
    (search) => {
      const query = queryFor(search);
      const counts = countByCategory(ALL, query, "USD");
      expect(counts.all).toBe(filterFacets(ALL, query, "USD").length);
      for (const slug of ["bouquets", "plants", "gift-boxes"]) {
        const page = ALL.filter((item) => item.categorySlug === slug);
        expect(counts.bySlug[slug] ?? 0).toBe(filterFacets(page, query, "USD").length);
      }
    },
  );
});

describe("countByOccasion", () => {
  it("lists all eight occasions, 0 included", () => {
    const counts = countByOccasion(ALL, EMPTY_QUERY, "USD");
    expect(Object.keys(counts)).toHaveLength(8);
    expect(counts).toMatchObject({ "new-home": 1, sympathy: 1, graduation: 1, "just-because": 1, wedding: 0 });
  });

  it("ignores the chosen occasions, because they add to each other", () => {
    expect(countByOccasion(ALL, queryFor("occasion=sympathy"), "USD")).toEqual(countByOccasion(ALL, EMPTY_QUERY, "USD"));
  });

  it("follows the search, colours and price", () => {
    expect(countByOccasion(ALL, queryFor("color=pink"), "USD")).toMatchObject({ "new-home": 1, graduation: 0 });
    expect(countByOccasion(ALL, queryFor("q=tulip"), "USD")).toMatchObject({ "just-because": 1, "new-home": 0 });
    expect(countByOccasion(ALL, queryFor("min=90"), "USD")).toMatchObject({ graduation: 1, "just-because": 0 });
  });
});

describe("showSameDayTile", () => {
  const plain = { mainShop: true, query: EMPTY_QUERY, page: 1, total: 6, slotsOn: true };

  it("shows on the plain first page of the main shop", () => {
    expect(showSameDayTile(plain)).toBe(true);
  });

  it.each([
    ["a category or an occasion", { mainShop: false }],
    ["a later page", { page: 2 }],
    ["fewer than six products", { total: 5 }],
    ["every slot off", { slotsOn: false }],
    ["a filter", { query: queryFor("color=pink") }],
    ["a search", { query: queryFor("q=rose") }],
    ["another sort", { query: queryFor("sort=newest") }],
  ])("stays away with %s", (_, change) => {
    expect(showSameDayTile({ ...plain, ...change })).toBe(false);
  });
});

describe("hasFewMatches", () => {
  it("needs a filter and one to three products", () => {
    const filtered = queryFor("color=pink");
    expect([0, 1, 3, 4].map((total) => hasFewMatches(filtered, total))).toEqual([false, true, true, false]);
  });

  it("doesn't count a search or a sort as a filter", () => {
    expect(hasFewMatches(queryFor("q=rose&sort=newest"), 1)).toBe(false);
  });
});
