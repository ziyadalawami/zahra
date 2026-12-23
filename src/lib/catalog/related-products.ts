import type { OccasionSlug } from "./occasions";

/** What the choice looks at; `ShopCatalogRow` has all of it. */
type RelatedFacts = {
  slug: string;
  categorySlug: string;
  occasionSlugs: readonly OccasionSlug[];
  stock: number;
};

export const RELATED_LIMIT = 4;

/**
 * "You may also like" (specs/026-shop-and-product FR-026, research R15): never the product itself;
 * products in stock before sold-out ones, because a sold-out suggestion is a dead end; then the
 * same category, then a shared occasion, then the rest. Within each, the catalog's own order.
 */
export function relatedProducts<T extends RelatedFacts>(
  product: Pick<RelatedFacts, "slug" | "categorySlug" | "occasionSlugs">,
  catalog: readonly T[],
  limit: number = RELATED_LIMIT,
): T[] {
  const distance = (item: T): number => {
    if (item.categorySlug === product.categorySlug) return 0;
    return item.occasionSlugs.some((slug) => product.occasionSlugs.includes(slug)) ? 1 : 2;
  };
  return catalog
    .filter((item) => item.slug !== product.slug)
    .map((item) => ({ item, rank: (item.stock > 0 ? 0 : 3) + distance(item) }))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map(({ item }) => item);
}
