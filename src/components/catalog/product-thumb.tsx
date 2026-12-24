import Image from "next/image";
import { cn } from "@/lib/utils";

/** Each size's box and the width the photo is asked for. */
const SIZES = {
  default: { box: "h-[55px] w-11 rounded-[6px]", sizes: "44px" },
  /** 40 x 50 inside a card-coloured edge, for photos that overlap (My orders, 028). */
  stacked: { box: "h-[54px] w-11 rounded-[6px] border-2 border-card", sizes: "44px" },
  /** My reviews: a review, a product ready to review, and the page that writes one (028). */
  review: { box: "h-[75px] w-[60px] rounded-lg", sizes: "60px" },
  ready: { box: "h-[90px] w-[72px] rounded-lg", sizes: "72px" },
  /** The staff lists: in a table row and on a phone's card (029). */
  row: { box: "h-[50px] w-10 rounded-[6px]", sizes: "40px" },
  card: { box: "h-[65px] w-[52px] rounded-lg", sizes: "52px" },
  opening: { box: "h-[110px] w-[88px] rounded-lg", sizes: "88px" },
} as const;

type ProductThumbProps = {
  image: { path: string; alt: string } | null;
  size?: keyof typeof SIZES;
  /** On the first screen: load with the page. */
  eager?: boolean;
};

/**
 * The small 4:5 photo beside a product's name: search answers, the checkout's products, an order's
 * lines, My orders and My reviews. Without a photo (a deleted product) its ground stands in.
 */
export function ProductThumb({ image, size = "default", eager = false }: ProductThumbProps) {
  return (
    <span className={cn("relative shrink-0 overflow-hidden bg-photo-ground", SIZES[size].box)}>
      {image ? (
        <Image
          src={image.path}
          alt={image.alt}
          fill
          sizes={SIZES[size].sizes}
          loading={eager ? "eager" : undefined}
          className="object-cover"
        />
      ) : null}
    </span>
  );
}
