import { useFormatter } from "next-intl";
import Image from "next/image";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import type { OccasionView } from "@/lib/catalog/localize";
import { formatStepNumber } from "@/lib/locale-format";
import { softPlaceholder } from "@/lib/soft-placeholder";
import { OCCASION_PHOTOS } from "./occasion-photos";

type OccasionTileProps = {
  occasion: OccasionView;
  /** Its place in the list; the first shows "01". */
  index: number;
  /** How many products it has, already worded ("6 products", or "Coming soon"). */
  countLabel: string;
};

/**
 * One occasion on the overview (specs/026-shop-and-product FR-019, board `ShopOccasions`; 005
 * FR-005): its studio photo, then its name with its number at the end side, the description on
 * desktop, and how many products it has. The whole tile is one link; the photo is decorative and
 * zooms a little on hover or focus.
 */
export function OccasionTile({ occasion, index, countLabel }: OccasionTileProps) {
  const format = useFormatter();
  return (
    <Link
      href={`/occasions/${occasion.slug}`}
      data-slot="occasion-tile"
      className="group relative block rounded-md no-underline"
    >
      <span className="relative isolate block aspect-[4/5] overflow-hidden rounded-md bg-photo-ground">
        <Image
          src={OCCASION_PHOTOS[occasion.slug]}
          alt={""}
          fill
          sizes="(min-width: 1440px) 310px, (min-width: 1024px) 22vw, 46vw"
          placeholder={softPlaceholder(OCCASION_PHOTOS[occasion.slug])}
          className="photo-zoom object-cover"
        />
      </span>
      <span className="mt-[14px] flex items-baseline justify-between gap-2">
        <h2 className="min-w-0 text-xl leading-[1.2] break-words text-ink underline decoration-transparent decoration-1 underline-offset-8 transition-[color,text-decoration-color] duration-200 group-hover:text-primary group-hover:decoration-primary lg:text-[28px] [&:lang(ar)]:leading-[1.4]">
          {occasion.name}
        </h2>
        {/* The list's own order, which assistive tech already reads. */}
        <span aria-hidden="true" className="font-display text-sm font-light text-primary tabular-nums">
          {formatStepNumber(format, index)}
        </span>
      </span>
      <span className="mt-2 hidden text-[15px] leading-normal text-muted-foreground lg:block">
        {occasion.description}
      </span>
      <span className="label-text mt-[6px] block">{countLabel}</span>
      <PendingLinkIndicator className="inset-x-0 -bottom-2" />
    </Link>
  );
}
