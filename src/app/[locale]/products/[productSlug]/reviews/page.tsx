import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ListingPagination } from "@/components/catalog/listing-pagination";
import { PageOpening } from "@/components/layout/page-opening";
import { TextLink } from "@/components/layout/text-link";
import { RatingSpread } from "@/components/reviews/rating-spread";
import { RatingSummary } from "@/components/reviews/rating-summary";
import { ReviewCard } from "@/components/reviews/review-card";
import { redirect } from "@/i18n/navigation";
import { resolveLocale } from "@/i18n/resolve-locale";
import { localizeProductDetail } from "@/lib/catalog/localize";
import { parseListingPage } from "@/lib/catalog/pagination";
import { getProductBySlug } from "@/lib/catalog/queries";
import { EMPTY_QUERY } from "@/lib/catalog/shop-query";
import { isValidSlug } from "@/lib/catalog/slug";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getReviewPage } from "@/lib/reviews/review-queries";

type PageProps = {
  params: Promise<{ locale: string; productSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Reads `page`, so it is rendered per request; the reviews themselves come from a cache tagged
// `catalog` (specs/017-product-reviews research R4). No loading.tsx (004 research R15).
export const dynamic = "force-dynamic";

async function loadProduct(params: PageProps["params"]) {
  const locale = await resolveLocale(params);
  const { productSlug } = await params;
  if (!isValidSlug(productSlug)) notFound();
  const row = await getProductBySlug(productSlug);
  if (!row) notFound();
  return { locale, product: localizeProductDetail(row, locale) };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, product } = await loadProduct(params);
  const t = await getTranslations({ locale, namespace: "reviews.meta" });
  return buildPageMetadata({
    title: t("allTitle", { product: product.name }),
    description: t("allDescription", { product: product.name }),
    href: `/products/${product.slug}/reviews`,
    noIndexFollow: true,
    canonical: { locale, href: `/products/${product.slug}` },
  });
}

/**
 * Every published review of a product, newest first, ten a page (specs/017-product-reviews FR-023;
 * specs/026-shop-and-product, board `ShopReviewsAll`): the opening with the path back and the
 * product's photo, then the rating summary beside the list, sticky from `lg`.
 */
export default async function ProductReviewsPage({ params, searchParams }: PageProps) {
  const { locale, product } = await loadProduct(params);
  const requested = parseListingPage(await searchParams);
  const { reviews, window, spread } = await getReviewPage(product.id, requested);
  // The product's own totals and its reviews change together; without either there is no page.
  if (window.total === 0 || !product.rating) {
    redirect({ href: `/products/${product.slug}#reviews`, locale });
  }
  if (window.outOfRange) {
    redirect({ href: { pathname: `/products/${product.slug}/reviews`, query: { page: String(window.page) } }, locale });
  }
  const t = await getTranslations({ locale, namespace: "reviews" });
  const tShop = await getTranslations({ locale, namespace: "shop" });
  const [photo] = product.images;

  return (
    <>
      <PageOpening
        id="reviews-title"
        crumbs={[
          { href: "/shop", label: tShop("title") },
          { href: `/shop/${product.category.slug}`, label: product.category.name },
          { href: `/products/${product.slug}`, label: product.name },
          { label: t("crumb") },
        ]}
        titleClassName="text-[36px] lg:text-[44px]"
        title={t.rich("section.allHeading", { product: product.name, em: (chunks) => <em>{chunks}</em> })}
        beside={
          <span className="relative block h-[120px] w-24 shrink-0 overflow-hidden rounded-md bg-photo-ground">
            <Image src={photo.path} alt={""} fill preload sizes="96px" className="object-cover" />
          </span>
        }
      >
        <RatingSummary rating={product.rating} variant="page" href="#results" className="mt-1" />
      </PageOpening>
      <div className="page-wrap flex flex-col gap-8 pt-12 pb-24 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-16">
        {product.rating ? (
          <RatingSpread rating={product.rating} spread={spread} total={window.total} productSlug={product.slug} />
        ) : null}
        <section aria-label={t("crumb")} className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="label-text">{t("newestFirst")}</p>
            <TextLink kind="inline" href={`/products/${product.slug}`} className="text-[15px]">
              {t("section.backToProduct", { product: product.name })}
            </TextLink>
          </div>
          <div id="results" data-slot="reviews-list" className="flex scroll-mt-24 flex-col gap-4">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} look="panel" headingLevel="h2" />
            ))}
          </div>
          <ListingPagination basePath={`/products/${product.slug}/reviews`} query={EMPTY_QUERY} window={window} />
        </section>
      </div>
    </>
  );
}
