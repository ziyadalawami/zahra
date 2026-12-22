import Image from "next/image";
import { ViewTransition } from "react";
import { KraftTag } from "@/components/catalog/kraft-tag";
import { Price } from "@/components/catalog/price";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { WishlistHeartForm } from "@/components/wishlist/wishlist-heart-form";
import { Link } from "@/i18n/navigation";
import type { ProductCardView } from "@/lib/catalog/localize";
import { PRODUCT_MORPH_SHARE, PRODUCT_MORPH_TYPES, productMorphName } from "@/lib/catalog/product-morph";
import { PickPhotos } from "./pick-photos";

/** Four across from 632 px, two across on phones and on desktop beside the heading. */
const PICK_SIZES = "(min-width: 1024px) 32vw, (min-width: 632px) 25vw, 50vw";

/**
 * One of this week's picks (specs/025-home-and-story FR-016, research R7, board `Final`). Phones:
 * the photos swipe sideways under a small price tag, with the name below. Desktop: one tall photo
 * with the name and price on a kraft tag, and the second photo opening over it on hover.
 *
 * Each photo is a link of its own, because a scrolling row inside one link would be an extra
 * keyboard stop. Keyboard and screen reader users meet the first link, named after the product;
 * the others repeat it. It shares the shop card's `data-slot` names, so the photo warm-up and the
 * transition to the product page work here too.
 */
export function PickCard({ product }: { product: ProductCardView }) {
  const href = `/products/${product.slug}`;
  const photoClass = "object-cover object-[50%_42%] photo-steady";
  return (
    <article data-slot="product-card" data-product-slug={product.slug} className="relative">
      <div data-slot="product-card-photo" className="relative">
        <PickPhotos count={product.hoverImage ? 2 : 1}>
          <Link
            href={href}
            data-slot="product-card-link"
            aria-label={product.name}
            transitionTypes={PRODUCT_MORPH_TYPES}
            className="relative block size-full shrink-0 snap-start rounded-lg -outline-offset-4"
          >
            <ViewTransition name={productMorphName(product.slug)} share={PRODUCT_MORPH_SHARE} default="none">
              <div className="relative size-full overflow-hidden rounded-lg">
                <Image
                  src={product.mainImage.path}
                  alt={product.mainImage.alt}
                  fill
                  sizes={PICK_SIZES}
                  data-slot="product-card-main-photo"
                  className={photoClass}
                />
              </div>
            </ViewTransition>
            <PendingLinkIndicator className="inset-x-4 top-3 bottom-auto text-primary" />
          </Link>
          {product.hoverImage ? (
            <Link
              href={href}
              tabIndex={-1}
              aria-hidden="true"
              transitionTypes={PRODUCT_MORPH_TYPES}
              className="relative block size-full shrink-0 snap-start overflow-hidden rounded-lg lg:hidden lg:[@media(hover:hover)]:absolute lg:[@media(hover:hover)]:inset-0 lg:[@media(hover:hover)]:block"
            >
              <Image
                src={product.hoverImage.path}
                // The first photo already names the product.
                alt={""}
                fill
                sizes={PICK_SIZES}
                data-slot="product-card-hover-photo"
                className={photoClass}
              />
            </Link>
          ) : null}
        </PickPhotos>
        {/* The tag lies over the photo and lets taps through to it. */}
        <KraftTag
          size="growing"
          soldOut={!product.inStock}
          name={product.name}
          className="pointer-events-none absolute start-2 bottom-[7px] max-w-[calc(100%-2rem)] leading-[17px] lg:start-4 lg:bottom-4 lg:leading-normal"
        >
          <Price amountMinor={product.priceMinor} />
        </KraftTag>
      </div>
      <h3 className="mt-[10px] text-[17px] leading-[1.25] tracking-normal break-words lg:hidden">
        <Link href={href} tabIndex={-1} transitionTypes={PRODUCT_MORPH_TYPES} className="block text-inherit no-underline">
          {product.name}
        </Link>
      </h3>
      <WishlistHeartForm variant="card" productSlug={product.slug} productName={product.name} />
    </article>
  );
}
