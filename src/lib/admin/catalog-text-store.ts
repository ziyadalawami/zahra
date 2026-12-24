import "server-only";
import { prisma } from "@/lib/db";

/**
 * Category and occasion text as the admin panel reads and changes it (specs/008-admin-panel
 * FR-016, FR-017). Updates touch only names and descriptions, never `slug` or `position`.
 */

type AdminCatalogRow = { id: string; slug: string; position: number; nameEn: string; nameAr: string };

export type AdminCategoryRow = AdminCatalogRow & {
  productCount: number;
  /** The main photo of its first product in shop order, or null (specs/029-admin-pages research R11). */
  photo: string | null;
};

export type AdminOccasionRow = AdminCatalogRow & { descriptionEn: string; descriptionAr: string };

export async function listAdminCategories(): Promise<AdminCategoryRow[]> {
  const rows = await prisma.category.findMany({
    orderBy: { position: "asc" },
    select: {
      id: true,
      slug: true,
      position: true,
      nameEn: true,
      nameAr: true,
      _count: { select: { products: true } },
      products: {
        orderBy: { position: "asc" },
        take: 1,
        select: { images: { orderBy: { position: "asc" }, take: 1, select: { path: true } } },
      },
    },
  });
  return rows.map(({ _count, products, ...row }) => ({
    ...row,
    productCount: _count.products,
    photo: products[0]?.images[0]?.path ?? null,
  }));
}

export async function listAdminOccasions(): Promise<AdminOccasionRow[]> {
  return prisma.occasion.findMany({
    orderBy: { position: "asc" },
    select: {
      id: true,
      slug: true,
      position: true,
      nameEn: true,
      nameAr: true,
      descriptionEn: true,
      descriptionAr: true,
    },
  });
}

export async function readCategory(id: string) {
  return prisma.category.findUnique({ where: { id }, select: { id: true, slug: true, nameEn: true, nameAr: true } });
}

export async function readOccasion(id: string) {
  return prisma.occasion.findUnique({
    where: { id },
    select: { id: true, slug: true, nameEn: true, nameAr: true, descriptionEn: true, descriptionAr: true },
  });
}

/** Returns false when the category no longer exists. */
export async function updateCategoryText(id: string, text: { nameEn: string; nameAr: string }): Promise<boolean> {
  const { count } = await prisma.category.updateMany({ where: { id }, data: text });
  return count === 1;
}

/** Returns false when the occasion no longer exists. */
export async function updateOccasionText(
  id: string,
  text: { nameEn: string; nameAr: string; descriptionEn: string; descriptionAr: string },
): Promise<boolean> {
  const { count } = await prisma.occasion.updateMany({ where: { id }, data: text });
  return count === 1;
}
