import { Fragment, ViewTransition, type ReactNode } from "react";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductGridList } from "@/components/catalog/product-grid-list";
import type { ProductCardView } from "@/lib/catalog/localize";
import { SAME_DAY_TILE_AFTER } from "@/lib/catalog/shop-query";

type ProductGridProps = {
  products: readonly ProductCardView[];
  /** The shop's delivery tile, after the sixth product and two columns wide (026 research R7). */
  tile?: ReactNode;
};

/** How many cards load their photo right away: the first row on a phone. */
const EAGER_CARDS = 2;

/**
 * Product cards in a grid: 2 columns on phones, 4 from 1024 px (`ProductGridList`). When the results change
 * (the key is the list of products shown), the old grid fades out through a view transition while
 * the new cards rise in (globals.css, "Shop grid"; design-motion 2026-11-29). Browsers without
 * view transitions simply swap the grid.
 */
export function ProductGrid({ products, tile }: ProductGridProps) {
  return (
    <ViewTransition
      key={products.map((product) => product.slug).join(" ")}
      // Named, so the old and new grid pair up even when the whole page changes (a category tab).
      name="product-grid"
      share="shop-grid"
      default="none"
    >
      <ProductGridList>
        {products.map((product, index) => (
          <Fragment key={product.slug}>
            {tile && index === SAME_DAY_TILE_AFTER ? <li className="col-span-2">{tile}</li> : null}
            <li className="min-w-0">
              <ProductCard product={product} eager={index < EAGER_CARDS} />
            </li>
          </Fragment>
        ))}
        {/* Exactly six products: the tile closes the list. */}
        {tile && products.length === SAME_DAY_TILE_AFTER ? <li className="col-span-2">{tile}</li> : null}
      </ProductGridList>
    </ViewTransition>
  );
}
