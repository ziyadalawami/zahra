import "server-only";
import { cache } from "react";
import { isOutOfStock } from "@/lib/catalog/stock-rules";
import { prisma } from "@/lib/db";
import { SHELF_FLOWERS } from "./shelf-flowers";

/**
 * The products that can stand on the home page's shelf (specs/030-home-depth-motion FR-031). Only
 * whether each is in stock leaves this read, never the count (011 FR-009).
 */
export const getShelfProducts = cache(async () => {
  const rows = await prisma.product.findMany({
    where: { slug: { in: SHELF_FLOWERS.map(({ slug }) => slug) } },
    select: { slug: true, nameEn: true, nameAr: true, priceMinor: true, featured: true, position: true, stock: true },
  });
  return rows.map(({ stock, ...row }) => ({ ...row, inStock: !isOutOfStock(stock) }));
});
