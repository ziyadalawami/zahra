"use client";

import { useEffect, type ReactNode } from "react";
import { PRODUCT_GRID } from "./product-grid-classes";

/** True once the first page has hydrated: later grids arrive through navigation. */
let hydrated = false;

/**
 * The product grid's list. A grid that arrives by moving through the site (a category tab, a
 * page, a filter or the sort) is marked `data-enter`, so its cards rise in one after another
 * (globals.css, "Shop grid"; design-motion 2026-11-29). The grid on a freshly loaded page is
 * rendered on the server without it and stays still, so nothing moves on first paint.
 */
export function ProductGridList({ children }: { children: ReactNode }) {
  useEffect(() => {
    hydrated = true;
  }, []);

  return (
    <ul
      data-slot="product-grid"
      data-enter={hydrated ? "" : undefined}
      className={PRODUCT_GRID}
    >
      {children}
    </ul>
  );
}
