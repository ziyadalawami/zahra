import Image from "next/image";
import { ViewTransition } from "react";
import { CardAddForm } from "@/components/cart/card-add-form";
import { KraftTag } from "@/components/catalog/kraft-tag";
import { Price } from "@/components/catalog/price";
import { WishlistHeartForm } from "@/components/wishlist/wishlist-heart-form";
import { Link } from "@/i18n/navigation";
import type { ProductCardView } from "@/lib/catalog/localize";
import { PRODUCT_MORPH_SHARE, PRODUCT_MORPH_TYPES, productMorphName } from "@/lib/catalog/product-morph";

type ProductCardProps = {
  product: ProductCardView;
  /** Load the main photo right away (the first cards on a page). */
  eager?: boolean;
  /** Off on My wishlist: the basket would add the product without taking it off the list (028 R8). */
  quickAdd?: boolean;
  /** On My wishlist: the heart starts filled and takes its card off the page (028 R8). */
  onWishlist?: boolean;
};

/**
 * How wide a card is: 2 columns on phones; from 1024 px, 4 across the page.
 */
const CARD_SIZES = "(min-width: 1440px) 310px, (min-width: 1024px) 22vw, calc(50vw - 22px)";

/**
 * A product in a grid (specs/024-brand-foundation contracts/pieces.md "Product card", kit `.pc`):
 * one link holding the photo with its small kraft price tag, the name and the category. The tag
 * says "Sold out" when nothing is left (specs/011-product-inventory FR-007). The tag's
 * tear-off end is a basket that adds one (owner, 2026-12-23; sold out, there is none); it lies outside
 * the link, like the heart. The rating and stock are on the product page.
 *
 * On hover, where the device can hover, the second photo (chosen by staff, specs/010-product-extras
 * FR-022) opens out from the centre like a bloom and the name turns rose (globals.css, "Product
 * card hover"; the board's lift and zoom wait for the motion round, differences D-16); keyboard
 * focus does the same. Touch devices never download the second photo.
 *
 * The wishlist heart (specs/016-wishlist FR-001) sits in the photo's top-end corner, outside the
 * link (a button can't sit inside one). Opening the product carries the photo onto the product
 * page (`product-morph.ts`).
 */
export function ProductCard({ product, eager = false, quickAdd = true, onWishlist = false }: ProductCardProps) {
  return (
    <article data-slot="product-card" data-product-slug={product.slug} className="relative">
      <Link
        href={`/products/${product.slug}`}
        data-slot="product-card-link"
        transitionTypes={PRODUCT_MORPH_TYPES}
        className="group block text-inherit no-underline"
      >
        {/* The photo and its tag; the tag is placed on this box. */}
        <div data-slot="product-card-photo" className="relative">
          <ViewTransition name={productMorphName(product.slug)} share={PRODUCT_MORPH_SHARE} default="none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-photo-ground">
              <Image
                src={product.mainImage.path}
                alt={product.mainImage.alt}
                fill
                sizes={CARD_SIZES}
                loading={eager ? "eager" : "lazy"}
                fetchPriority={eager ? "high" : undefined}
                data-slot="product-card-main-photo"
                className="object-cover photo-steady"
              />
              {product.hoverImage ? (
                <Image
                  src={product.hoverImage.path}
                  // Decorative here: the main photo already names the product.
                  alt={""}
                  aria-hidden="true"
                  data-slot="product-card-hover-photo"
                  fill
                  sizes={CARD_SIZES}
                  loading="lazy"
                  className="hidden object-cover photo-steady [@media(hover:hover)]:block"
                />
              ) : null}
            </div>
          </ViewTransition>
          <KraftTag
            size="small"
            soldOut={!product.inStock}
            stub={product.inStock && quickAdd}
            className="absolute start-2 bottom-2 lg:start-3 lg:bottom-3"
          >
            <Price amountMinor={product.priceMinor} />
          </KraftTag>
        </div>
        <h2 className="mt-[10px] font-display text-[17px] leading-[1.25] font-light break-words transition-colors duration-300 group-hover:text-primary in-data-[ground=dark]:group-hover:text-gold lg:mt-[14px] lg:text-[19px]">
          {product.name}
        </h2>
        <span
          data-slot="product-card-category"
          className="mt-[2px] block text-[13px] text-muted-foreground in-data-[ground=dark]:text-paper/70"
        >
          {product.categoryName}
        </span>
      </Link>
      <WishlistHeartForm
        variant="card"
        productSlug={product.slug}
        productName={product.name}
        onWishlist={onWishlist}
      />
      {product.inStock && quickAdd ? (
        <CardAddForm
          productSlug={product.slug}
          productName={product.name}
          price={<Price amountMinor={product.priceMinor} />}
        />
      ) : null}
    </article>
  );
}
