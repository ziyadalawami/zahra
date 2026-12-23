import "server-only";
import { getFormatter } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";
import { localizeProductCard } from "@/lib/catalog/localize";
import { getShopCatalog } from "@/lib/catalog/queries";
import { findMatch, type TextMatch } from "@/lib/catalog/search-text";
import { matchesShopQuery, parseShopQuery, toFacets } from "@/lib/catalog/shop-query";
import { sortListing } from "@/lib/catalog/shop-sort";
import { env } from "@/lib/env";
import { formatStorePrice } from "@/lib/money";

/** How many products the search panel shows. */
const SHOWN_MAX = 5;

export type SearchAnswer = {
  /** The count on the shop page for the same search. */
  total: number;
  products: {
    slug: string;
    name: string;
    categoryName: string;
    /** Formatted for the language. */
    price: string;
    inStock: boolean;
    image: { path: string };
    /** The part of `name` to mark; null when only the other language's name matched. */
    match: TextMatch | null;
  }[];
};

/**
 * The search panel's answer (specs/026-shop-and-product FR-030, research R8): the shop's own
 * parsing, matching and order over its cached catalog, so both always find the same products.
 */
export async function searchProducts(locale: AppLocale, q: string): Promise<SearchAnswer> {
  const query = parseShopQuery({ q });
  const currency = env.STORE_CURRENCY;
  const [catalog, format] = await Promise.all([getShopCatalog(), getFormatter({ locale })]);
  const matches = sortListing(
    catalog.filter((row) => matchesShopQuery(toFacets(row), query, currency)),
    query.sort,
    null,
  );
  return {
    total: matches.length,
    products: matches.slice(0, SHOWN_MAX).map((row) => {
      const card = localizeProductCard(row, locale);
      return {
        slug: card.slug,
        name: card.name,
        categoryName: card.categoryName,
        price: formatStorePrice(format, card.priceMinor, currency),
        inStock: card.inStock,
        image: { path: card.mainImage.path },
        match: findMatch(card.name, q),
      };
    }),
  };
}
