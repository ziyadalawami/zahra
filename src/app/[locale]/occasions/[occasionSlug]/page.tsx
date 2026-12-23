import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArchWindow } from "@/components/arch-window";
import { ListingPagination } from "@/components/catalog/listing-pagination";
import { ListingSort } from "@/components/catalog/listing-sort";
import { ListingSummary } from "@/components/catalog/listing-summary";
import { ProductGrid } from "@/components/catalog/product-grid";
import { ShopResultsShell } from "@/components/catalog/shop-results-shell";
import { ButtonLink } from "@/components/layout/button-link";
import { PageOpening } from "@/components/layout/page-opening";
import { OCCASION_PHOTO_ALT_KEYS, OCCASION_PHOTOS } from "@/components/occasions/occasion-photos";
import { OtherOccasions } from "@/components/occasions/other-occasions";
import { redirect } from "@/i18n/navigation";
import { resolveLocale } from "@/i18n/resolve-locale";
import { localizeOccasion } from "@/lib/catalog/localize";
import { isOccasionSlug } from "@/lib/catalog/occasions";
import { getShopOccasions } from "@/lib/catalog/queries";
import { parseListingPage } from "@/lib/catalog/pagination";
import { listingRedirectQuery, loadListing } from "@/lib/catalog/shop-page";
import { isIndexableView, parseShopQuery } from "@/lib/catalog/shop-query";
import { isValidSlug } from "@/lib/catalog/slug";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = {
  params: Promise<{ locale: string; occasionSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Rendered per request, like `/shop`, because the sort and the page come from the address and
// must work without JavaScript; the products come from the shop's cached catalog read
// (specs/010-product-extras research R10). No `loading.tsx`: it would turn 404s into 200s and
// hide the content until JavaScript runs (004 R15).

/** The occasion for this address in the page's language, or a 404 (005 FR-008). */
async function loadOccasion(params: PageProps["params"]) {
  const locale = await resolveLocale(params);
  const { occasionSlug } = await params;
  if (!isValidSlug(occasionSlug)) {
    notFound();
  }
  const rows = await getShopOccasions();
  const row = rows.find((occasion) => occasion.slug === occasionSlug);
  if (!row) {
    notFound();
  }
  return {
    locale,
    occasion: localizeOccasion(row, locale),
    occasions: rows.map((occasion) => localizeOccasion(occasion, locale)),
  };
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { locale, occasion } = await loadOccasion(params);
  const t = await getTranslations({ locale, namespace: "occasions" });
  const href = `/occasions/${occasion.slug}`;
  // Filter values are ignored here, but an address carrying them is still not a separate page
  // (specs/010-product-extras FR-014, research R13).
  const address = await searchParams;
  const indexable = isIndexableView(parseShopQuery(address), parseListingPage(address));
  return buildPageMetadata({
    title: occasion.name,
    description: t("pageDescription", { occasion: occasion.name }),
    href,
    // Link previews show the occasion's own studio photo.
    ...(isOccasionSlug(occasion.slug)
      ? {
          image: {
            path: OCCASION_PHOTOS[occasion.slug].src,
            alt: t(`photoAlt.${OCCASION_PHOTO_ALT_KEYS[occasion.slug]}`),
          },
        }
      : {}),
    ...(indexable ? {} : { noIndexFollow: true, canonical: { locale, href } }),
  });
}

/**
 * One occasion (specs/005-shop-discovery US1, FR-006; specs/026-shop-and-product FR-020, board
 * `ShopOccasion`): the page opening with the occasion's own heading, its description, its number of
 * products and its photo in the arched window; the products with the sort; then the other occasions.
 */
export default async function OccasionPage({ params, searchParams }: PageProps) {
  const { locale, occasion, occasions } = await loadOccasion(params);
  const t = await getTranslations({ locale, namespace: "occasions" });
  const listing = await loadListing(locale, { kind: "occasion", occasionSlug: occasion.slug }, await searchParams);
  const { products, window, query } = listing;
  const basePath = `/occasions/${occasion.slug}`;
  if (window.outOfRange) {
    redirect({ href: { pathname: basePath, query: listingRedirectQuery(listing) }, locale });
  }
  const messageKey = OCCASION_PHOTO_ALT_KEYS[occasion.slug];

  return (
    <>
      <PageOpening
        id="occasion-title"
        slot="occasion-header"
        crumbs={[{ href: "/occasions", label: t("title") }, { label: occasion.name }]}
        title={t.rich(`headings.${messageKey}`, { em: (chunks) => <em>{chunks}</em> })}
        lead={<span className="block max-w-[460px]">{occasion.description}</span>}
        mediaAlign="end"
        media={
          <ArchWindow className="w-[78%] max-w-[300px] self-center lg:w-full lg:max-w-none">
            <Image
              src={OCCASION_PHOTOS[occasion.slug]}
              alt={t(`photoAlt.${messageKey}`)}
              fill
              preload
              sizes="(min-width: 1440px) 517px, (min-width: 1024px) 36vw, 300px"
              placeholder={"blur"}
              className="hero-photo-enter object-cover"
            />
          </ArchWindow>
        }
      >
        <p data-slot="occasion-count" className="label-text mt-6 text-paper/80">
          {t("productCount", { count: window.total })}
        </p>
      </PageOpening>
      <ShopResultsShell className="page-wrap pb-[88px]">
        <div id="results" tabIndex={-1} className="scroll-mt-24 outline-none">
          {window.total > 0 ? (
            <>
              <div
                data-slot="occasion-toolbar"
                className="flex flex-wrap items-center gap-3 border-b border-border py-5 lg:py-6"
              >
                <ListingSummary window={window} active={false} />
                <ListingSort query={query} basePath={basePath} idPrefix="occasion" />
              </div>
              <div className="pt-7">
                <ProductGrid products={products} />
                <ListingPagination basePath={basePath} query={query} window={window} />
              </div>
            </>
          ) : (
            <div
              data-slot="occasion-empty"
              className="mx-auto flex max-w-xl flex-col items-center gap-6 pt-16 text-center"
            >
              <p className="type-lead text-muted-foreground">{t("empty")}</p>
              <ButtonLink href="/shop" variant="outline">
                {t("backToShop")}
              </ButtonLink>
            </div>
          )}
        </div>
      </ShopResultsShell>
      <OtherOccasions occasions={occasions.filter((other) => other.slug !== occasion.slug)} />
    </>
  );
}
