import { ProductCard } from "@/components/catalog/product-card";
import type { ProductCardView } from "@/lib/catalog/localize";
import { MoveToCartForm, RemoveFromWishlistForm } from "./wishlist-item-actions";
import { WishlistItemRow } from "./wishlist-item-row";

/**
 * One saved product on the wishlist page (specs/016-wishlist FR-011, FR-012, FR-014, FR-015; boards
 * `AccountWishlist`): the shop's card, without its basket, then "Move to cart" and "Remove". The two
 * stand at the foot, so they line up across a row whatever the names' lengths.
 */
export function WishlistItem({ product, eager }: { product: ProductCardView; eager?: boolean }) {
  return (
    <WishlistItemRow productSlug={product.slug}>
      <div className="flex h-full flex-col">
        <ProductCard product={product} eager={eager} quickAdd={false} onWishlist />
        <div className="mt-auto grid gap-1 pt-3">
          <MoveToCartForm productSlug={product.slug} productName={product.name} available={product.inStock} />
          <RemoveFromWishlistForm productSlug={product.slug} productName={product.name} />
        </div>
      </div>
    </WishlistItemRow>
  );
}
