import { ProductThumb } from "@/components/catalog/product-thumb";

/**
 * An order's first photos, overlapping (specs/028-account-auth-errors research R7, boards `.stack`).
 * Decoration: the order's number names the link they stand in.
 */
export function OrderPhotos({ photos, eager }: { photos: readonly (string | null)[]; eager?: boolean }) {
  return (
    <span aria-hidden="true" data-slot="order-photos" className="flex w-28 *:not-first:-ms-[10px]">
      {photos.map((path, index) => (
        <ProductThumb key={index} image={path ? { path, alt: "" } : null} size="stacked" eager={eager} />
      ))}
    </span>
  );
}
