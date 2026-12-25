import { SHELF_FLOWERS, SHELF_PLACES, type ShelfFlower, type ShelfPlaceId, type ShelfVase } from "./shelf-flowers";

type ShelfCandidate = { slug: string; position: number; featured: boolean; inStock: boolean };

export type FilledShelfPlace<Product> = {
  place: ShelfPlaceId;
  vase: ShelfVase | null;
  /** What stands here, one after another; never empty. */
  flowers: { product: Product; flower: ShelfFlower }[];
};

/**
 * Fills the studio shelf (specs/030-home-depth-motion FR-031, FR-033, FR-035, FR-036): each product
 * in the one place it fits, only while it is in stock, staff's featured products first and then the
 * store's order. A place with nothing to show is left out, so an empty shop gives an empty shelf.
 */
export function shelfPlaces<Product extends ShelfCandidate>(products: readonly Product[]): FilledShelfPlace<Product>[] {
  const inOrder = products
    .filter((product) => product.inStock)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.position - b.position);
  return SHELF_PLACES.flatMap(({ id, vase }) => {
    const flowers = inOrder.flatMap((product) => {
      const flower = SHELF_FLOWERS.find((candidate) => candidate.slug === product.slug);
      return flower?.place === id ? [{ product, flower }] : [];
    });
    return flowers.length > 0 ? [{ place: id, vase, flowers }] : [];
  });
}
