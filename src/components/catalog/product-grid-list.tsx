"use client";

import { useEffect, type ReactNode } from "react";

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
      // The kit grid (024 contracts/pieces.md "Product card", K .grid-p): 2 columns, then 4 from
      // 1024 px.
      className="grid grid-cols-2 gap-x-3 gap-y-7 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12"
    >
      {children}
    </ul>
  );
}
