import Image from "next/image";

/** The small 4:5 photo beside a product's name: search answers, the checkout's products, an order's lines. */
export function ProductThumb({ image }: { image: { path: string; alt: string } | null }) {
  return (
    <span className="relative h-[55px] w-11 shrink-0 overflow-hidden rounded-[6px] bg-photo-ground">
      {image ? <Image src={image.path} alt={image.alt} fill sizes="44px" className="object-cover" /> : null}
    </span>
  );
}
