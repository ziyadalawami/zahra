import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { AddToCartForm } from "@/components/cart/add-to-cart-form";
import { FlowerInfo } from "@/components/catalog/flower-info";
import { KraftTag } from "@/components/catalog/kraft-tag";
import { Price } from "@/components/catalog/price";
import { ProductDeliveryFacts } from "@/components/catalog/product-delivery-facts";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { ProductOccasions } from "@/components/catalog/product-occasions";
import { RelatedProducts } from "@/components/catalog/related-products";
import { PageCrumbs } from "@/components/layout/page-crumbs";
import { ProductReviews } from "@/components/reviews/product-reviews";
import { RatingSummary } from "@/components/reviews/rating-summary";
import { StarRating } from "@/components/reviews/star-rating";
import { WishlistHeartForm } from "@/components/wishlist/wishlist-heart-form";
import { resolveLocale } from "@/i18n/resolve-locale";
import { localizeProductCard, localizeProductDetail, summarize } from "@/lib/catalog/localize";
import { isOccasionSlug } from "@/lib/catalog/occasions";
import { PRODUCT_MORPH_TYPES } from "@/lib/catalog/product-morph";
import { getProductBySlug, getProductSlugs, getShopCatalog } from "@/lib/catalog/queries";
import { relatedProducts } from "@/lib/catalog/related-products";
import { isValidSlug } from "@/lib/catalog/slug";
import { env } from "@/lib/env";
import { buildPageMetadata } from "@/lib/page-metadata";
import {
  buildProductJsonLd,
  serializeJsonLd,
} from "@/lib/reviews/review-json-ld";
import { getPublishedReviews } from "@/lib/reviews/review-queries";
import { cn } from "@/lib/utils";

type PageProps = { params: Promise<{ locale: string; productSlug: string }> };

// Prerendered per product and refreshed every five minutes; a product added after the build
// is rendered on its first visit (004 research R6).
export const revalidate = 300;

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((productSlug) => ({ productSlug }));
}

/** The product for this address in the page's language, or a 404 (FR-020). */
async function loadProduct(params: PageProps["params"]) {
  const locale = await resolveLocale(params);
  const { productSlug } = await params;
  if (!isValidSlug(productSlug)) {
    notFound();
  }
  const row = await getProductBySlug(productSlug);
  if (!row) {
    notFound();
  }
  return {
    locale,
    product: localizeProductDetail(row, locale),
    /** What "You may also like" compares with the other products. */
    facts: {
      slug: row.slug,
      categorySlug: row.category.slug,
      occasionSlugs: row.occasions.map(({ occasion }) => occasion.slug).filter(isOccasionSlug),
    },
  };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { product } = await loadProduct(params);
  const [mainImage] = product.images;
  return buildPageMetadata({
    title: product.name,
    description: summarize(product.description),
    href: `/products/${product.slug}`,
    image: mainImage,
  });
}

/**
 * Product detail (specs/004-product-catalog US2 and US3; laid out by specs/026-shop-and-product
 * US2, board `ShopProduct`): the path, the photos beside the details, then flower info, reviews
 * (specs/017-product-reviews US3) and other products as full-width sections.
 */
export default async function ProductPage({ params }: PageProps) {
  const { locale, product, facts } = await loadProduct(params);
  const tShop = await getTranslations("shop");
  const tReviews = await getTranslations("reviews.section");
  // Published reviews are part of the prerendered page (specs/017-product-reviews research R4);
  // only the review prompt is read per visitor, in the browser.
  const [{ reviews, total }, catalog] = await Promise.all([getPublishedReviews(product.id), getShopCatalog()]);
  const related = relatedProducts(facts, catalog).map((row) => localizeProductCard(row, locale));
  const productUrl = new URL(
    `/${locale}/products/${product.slug}`,
    env.BETTER_AUTH_URL,
  ).toString();
  const jsonLd = buildProductJsonLd({
    name: product.name,
    slug: product.slug,
    description: product.description.join(" "),
    priceMinor: product.priceMinor,
    inStock: product.inStock,
    url: productUrl,
    imageUrls: product.images.map((image) =>
      new URL(image.path, env.BETTER_AUTH_URL).toString(),
    ),
    currency: env.STORE_CURRENCY,
    summary: product.rating,
    reviews: reviews.map((review) => ({
      rating: review.rating,
      body: review.body,
      displayName: review.displayName,
      publishedAt: review.date,
    })),
  });

  // Each column stays 24 px under the header, so the shorter one keeps in view beside the longer.
  const stickyColumn =
    "min-w-0 lg:sticky lg:top-[calc(var(--header-h)+24px+var(--offline-notice-height,0px))] lg:self-start";

  return (
    <article>
      <PageCrumbs
        tone="paper"
        className="page-wrap py-5"
        crumbs={[
          { href: "/shop", label: tShop("title") },
          // The photo morphs back into its card when the card is on that page.
          {
            href: `/shop/${product.category.slug}`,
            label: product.category.name,
            transitionTypes: PRODUCT_MORPH_TYPES,
          },
          { label: product.name },
        ]}
      />
      <div className="lg:page-wrap lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-[72px]">
        <div className={stickyColumn}>
          <ProductGallery images={product.images} productSlug={product.slug} />
        </div>
        <div data-slot="product-info" className={cn("px-4 pt-6 lg:p-0", stickyColumn)}>
          <p className="label-text text-ink">{product.category.name}</p>
          <h1 className="type-h1 mt-[6px] text-[44px] break-words lg:text-[44px] [&:lang(ar)]:leading-[1.3]">
            {product.name}
          </h1>
          <div className="mt-[18px] flex flex-wrap items-center gap-x-[14px] gap-y-2">
            {/* Sold out, the price stays: the button below says so. */}
            <KraftTag>
              <Price amountMinor={product.priceMinor} className="text-xl leading-tight font-medium" />
            </KraftTag>
            {product.rating ? (
              <RatingSummary rating={product.rating} variant="page" />
            ) : (
              <a
                href="#reviews"
                data-slot="no-reviews-link"
                className="label-text inline-flex min-h-11 items-center gap-2 text-ink no-underline transition-colors duration-150 hover:text-primary"
              >
                <StarRating stars={0} average={0} size="sm" decorative />
                {tReviews("empty")}
              </a>
            )}
          </div>
          <div data-slot="product-description" className="mt-[22px] flex flex-col gap-3 text-base leading-[1.6]">
            {product.description.map((paragraph) => (
              <p key={paragraph} className="break-words not-first:text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
          {/* Two forms side by side: a form can't sit inside another (026 research R14). */}
          <div data-slot="buying-row" className="mt-7 flex flex-wrap items-start gap-[10px]">
            <AddToCartForm productSlug={product.slug} productName={product.name} available={product.inStock} />
            <WishlistHeartForm variant="page" productSlug={product.slug} productName={product.name} />
          </div>
          <ProductDeliveryFacts />
          <ProductOccasions occasions={product.occasions} />
        </div>
      </div>

      <div className="mt-[72px]">
        <FlowerInfo info={product.flowerInfo} />
      </div>
      <ProductReviews productSlug={product.slug} rating={product.rating} reviews={reviews} total={total} />
      <RelatedProducts products={related} category={product.category} />
      {/* schema.org data built from the same views (FR-032a); `<` is escaped by serializeJsonLd. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
    </article>
  );
}
