import "server-only";
import { readDeliveryConfig } from "@/lib/checkout/delivery-store";
import { env } from "@/lib/env";
import { localizeProductCard, type ProductCardView } from "./localize";
import type { OccasionSlug } from "./occasions";
import { paginate, parseListingPage, type PageWindow } from "./pagination";
import { getPopularity, getShopCatalog } from "./queries";
import { sortListing } from "./shop-sort";
import {
  countByCategory,
  EMPTY_QUERY,
  isActive,
  matchesShopQuery,
  parseShopQuery,
  showSameDayTile,
  toFacets,
  toSearchParams,
  type CategoryCounts,
  type ProductFacets,
  type SearchParamsInput,
  type ShopQuery,
} from "./shop-query";
import type { AppLocale } from "@/i18n/routing";

/** Which products a listing page covers (specs/010-product-extras data-model.md §3). */
export type ListingScope =
  | { kind: "shop"; categorySlug: string | null }
  | { kind: "occasion"; occasionSlug: OccasionSlug };

export type ListingData = {
  query: ShopQuery;
  /** Every product of the scope, unfiltered (the phone panel counts over these, FR-013). */
  facets: ProductFacets[];
  /** The products shown: this page only, in display order. */
  products: ProductCardView[];
  /** Which page is shown; `total` counts every match. */
  window: PageWindow;
  currency: string;
  /** Products behind each category tab with this search and these filters (026 data-model §1). */
  categoryCounts: CategoryCounts;
  /** Whether the list carries the same-day delivery tile. */
  showSameDayTile: boolean;
};

/**
 * Loads one listing page: `/shop`, `/shop/{category}` or `/occasions/{occasion}`
 * (specs/005-shop-discovery research R1, specs/010-product-extras research R7, R10). The catalog
 * read is cached; filtering, sorting and slicing happen in memory. Occasion pages have no filter
 * controls, so any filter values in their address are ignored. When `window.outOfRange`, the page
 * redirects to `listingRedirectQuery` (FR-010).
 */
export async function loadListing(
  locale: AppLocale,
  scope: ListingScope,
  searchParams: SearchParamsInput,
): Promise<ListingData> {
  const parsed = parseShopQuery(searchParams);
  // Occasion pages read only the sort (and the page) from the address.
  const query: ShopQuery = scope.kind === "shop" ? parsed : { ...EMPTY_QUERY, sort: parsed.sort };
  const catalog = await getShopCatalog();
  const rows = catalog.filter((row) =>
    scope.kind === "occasion"
      ? row.occasionSlugs.includes(scope.occasionSlug)
      : scope.categorySlug === null || row.categorySlug === scope.categorySlug,
  );
  const currency = env.STORE_CURRENCY;
  const facets = rows.map((row) => toFacets(row));
  const matches = isActive(query)
    ? rows.filter((_, index) => matchesShopQuery(facets[index], query, currency))
    : rows;
  // Popularity is read only for "Most popular", so other sorts never pay for it.
  const sorted = sortListing(matches, query.sort, query.sort === "popular" ? await getPopularity() : null);
  // Only this page's products are localized (FR-008); `window.total` counts every match.
  const window = paginate(sorted.length, parseListingPage(searchParams));
  const tile = {
    mainShop: scope.kind === "shop" && scope.categorySlug === null,
    query,
    page: window.page,
    total: window.total,
  };
  // The slots are read only when nothing else already hides the tile.
  const sameDayTile =
    showSameDayTile({ ...tile, slotsOn: true }) &&
    showSameDayTile({ ...tile, slotsOn: (await readDeliveryConfig()).slots.some((slot) => slot.enabled) });
  return {
    query,
    facets,
    products: sorted.slice(window.start, window.end).map((row) => localizeProductCard(row, locale)),
    window,
    currency,
    categoryCounts: countByCategory(catalog.map((row) => toFacets(row)), query, currency),
    showSameDayTile: sameDayTile,
  };
}

/**
 * The query for the last page after a request past the end (contracts/routes.md "Responses"):
 * the same search, filters and sort, with `page` left out when the last page is 1.
 */
export function listingRedirectQuery({ query, window }: Pick<ListingData, "query" | "window">): Record<string, string[]> {
  const params = toSearchParams(query);
  if (window.page > 1) {
    params.set("page", String(window.page));
  }
  const result: Record<string, string[]> = {};
  for (const key of new Set(params.keys())) {
    result[key] = params.getAll(key);
  }
  return result;
}
