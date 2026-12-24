import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { ActiveFilters } from "@/components/catalog/active-filters";
import { CategoryNav, type TabCount } from "@/components/catalog/category-nav";
import { FewMatches } from "@/components/catalog/few-matches";
import { FilterSheet } from "@/components/catalog/filter-sheet";
import { ListingPagination } from "@/components/catalog/listing-pagination";
import { ListingSort } from "@/components/catalog/listing-sort";
import { ListingSummary } from "@/components/catalog/listing-summary";
import { ProductGrid } from "@/components/catalog/product-grid";
import { SameDayTile } from "@/components/catalog/same-day-tile";
import { ShopResultsShell } from "@/components/catalog/shop-results-shell";
import { PageOpening, type PageCrumb } from "@/components/layout/page-opening";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { CategoryView, OccasionView } from "@/lib/catalog/localize";
import type { ListingData } from "@/lib/catalog/shop-page";
import { EMPTY_QUERY, hasFewMatches, isActive, toQueryString, withoutFilters } from "@/lib/catalog/shop-query";
import { formatCount } from "@/lib/locale-format";

type ShopViewProps = {
  /** The page heading with its accent word: the shop's, or the category's. */
  heading: ReactNode;
  /** One line under the heading. */
  intro: string;
  /** The path above the heading on a category page (Shop / Bouquets). */
  crumbs?: readonly PageCrumb[];
  categories: readonly CategoryView[];
  occasions: readonly OccasionView[];
  /** `null` when all categories are showing. */
  currentCategorySlug: string | null;
  listing: ListingData;
};

/**
 * The shop page body, shared by `/shop` and `/shop/{category}` (specs/004-product-catalog US1,
 * specs/005-shop-discovery US2, US3; specs/026-shop-and-product US1, boards `ShopShop` and
 * `ShopCategory`): the dark opening with the category tabs in it, then one line with the
 * filters button, the count and the sort, the active filters and the products. The shop and every
 * category look the same: the filters in the sheet, four products a row (owner, 2026-12-23).
 */
export async function ShopView({
  heading,
  intro,
  crumbs,
  categories,
  occasions,
  currentCategorySlug,
  listing,
}: ShopViewProps) {
  const { query, facets, products, window, currency, categoryCounts } = listing;
  const t = await getTranslations("shop");
  const tFilters = await getTranslations("filters");
  const tSearch = await getTranslations("search");
  const format = await getFormatter();
  const inCategory = currentCategorySlug !== null;
  const basePath = inCategory ? `/shop/${currentCategorySlug}` : "/shop";
  const active = isActive(query);
  const filterOccasions = occasions.map(({ slug, name }) => ({ slug, name }));
  const tabCount = (count: number): TabCount => ({
    value: formatCount(format, count),
    heard: t("tabCount", { count }),
  });

  return (
    <>
      <PageOpening id="shop-title" title={heading} lead={intro} crumbs={crumbs}>
        <div data-slot="opening-tabs" className="mt-8">
          <CategoryNav
            label={t("categoriesLabel")}
            allLabel={t("allProducts")}
            allCount={tabCount(categoryCounts.all)}
            categories={categories.map((category) => ({
              ...category,
              count: tabCount(categoryCounts.bySlug[category.slug] ?? 0),
            }))}
            currentSlug={currentCategorySlug}
            preserveQuery={toQueryString(query)}
          />
        </div>
      </PageOpening>
      <ShopResultsShell className="page-wrap pb-24">
        <div id="results" tabIndex={-1} className="scroll-mt-24 outline-none">
          <div
            data-slot="shop-toolbar"
            className="flex flex-wrap items-center gap-3 border-b border-border py-5 lg:py-6"
          >
            <FilterSheet
              query={query}
              facets={facets}
              occasions={filterOccasions}
              currency={currency}
              basePath={basePath}
            />
            <ListingSummary window={window} active={active} />
            {window.total > 0 ? <ListingSort query={query} basePath={basePath} idPrefix="shop" /> : null}
          </div>
          <ActiveFilters query={query} basePath={basePath} occasions={occasions} currency={currency} />
          {products.length > 0 ? (
            <div className="pt-7">
              <ProductGrid
                products={products}
                tile={listing.showSameDayTile ? <SameDayTile /> : undefined}
              />
              {hasFewMatches(query, window.total) ? (
                <FewMatches count={window.total} clearHref={`${basePath}${toQueryString(withoutFilters(query))}`} />
              ) : null}
              <ListingPagination basePath={basePath} query={query} window={window} />
            </div>
          ) : (
            <div
              data-slot={active ? "shop-no-results" : "shop-empty"}
              className="mx-auto flex max-w-xl flex-col items-center gap-6 pt-16 pb-10 text-center"
            >
              <p className="type-lead max-w-full break-words text-muted-foreground">
                {active
                  ? query.qDisplay
                    ? tSearch("noResults", { query: query.qDisplay })
                    : tFilters("noResults")
                  : inCategory
                    ? t("emptyCategory")
                    : t("empty")}
              </p>
              {active ? (
                <Button asChild variant="outline">
                  <Link href={`${basePath}${toQueryString({ ...EMPTY_QUERY, sort: query.sort })}`}>
                    {tFilters("clearAll")}
                  </Link>
                </Button>
              ) : inCategory ? (
                <Button asChild variant="outline">
                  <Link href="/shop">{t("backToAll")}</Link>
                </Button>
              ) : null}
            </div>
          )}
        </div>
      </ShopResultsShell>
    </>
  );
}
