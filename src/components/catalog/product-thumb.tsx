import Image from "next/image";
import { cn } from "@/lib/utils";

type ProductThumbProps = {
  image: { path: string; alt: string } | null;
  /** `stacked`: 40 x 50 inside a card-coloured edge, for photos that overlap (My orders, 028). */
  size?: "default" | "stacked";
  /** On the first screen: load with the page. */
  eager?: boolean;
  className?: string;
};

/**
 * The small 4:5 photo beside a product's name: search answers, the checkout's products, an order's
 * lines and My orders. Without a photo (a deleted product) its ground stands in.
 */
export function ProductThumb({ image, size = "default", eager = false, className }: ProductThumbProps) {
  return (
    <span
      className={cn(
        "relative shrink-0 overflow-hidden rounded-[6px] bg-photo-ground",
        size === "stacked" ? "h-[54px] w-11 border-2 border-card" : "h-[55px] w-11",
        className,
      )}
    >
      {image ? (
        <Image
          src={image.path}
          alt={image.alt}
          fill
          sizes="44px"
          loading={eager ? "eager" : undefined}
          className="object-cover"
        />
      ) : null}
    </span>
  );
}
