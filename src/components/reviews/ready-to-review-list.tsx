import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { ButtonLink } from "@/components/layout/button-link";
import type { ReviewProductView } from "@/lib/catalog/localize";
import { env } from "@/lib/env";
import { formatDate } from "@/lib/locale-format";

export type ReadyToReviewItem = {
  product: ReviewProductView;
  /** When the order was marked delivered; null when nothing recorded it. */
  deliveredAt: Date | null;
};

/** Products from delivered orders that have no review yet (specs/017-product-reviews FR-025, 028 FR-021). */
export function ReadyToReviewList({ items }: { items: readonly ReadyToReviewItem[] }) {
  const t = useTranslations("reviews.mine");
  const format = useFormatter();
  if (items.length === 0) {
    return <p className="mt-[18px] text-muted-foreground">{t("readyEmpty")}</p>;
  }
  return (
    <ul data-slot="ready-to-review-list" className="mt-[18px] flex flex-col gap-[10px]">
      {items.map(({ product, deliveredAt }) => (
        // The button moves under the words when they need the row for themselves.
        <li key={product.id} className="panel flex flex-wrap items-center gap-[14px] p-4">
          <span className="relative h-[90px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-photo-ground">
            {product.image ? (
              <Image src={product.image.path} alt={product.image.alt} fill sizes="72px" loading="eager" className="object-cover" />
            ) : null}
          </span>
          <span className="min-w-[8rem] flex-1">
            <span className="block font-display text-[19px] leading-[1.25] font-light break-words">{product.name}</span>
            {deliveredAt ? (
              <span data-slot="delivered-on" className="label-text mt-1 block text-muted-foreground">
                {t("deliveredOn", { date: formatDate(format, deliveredAt, env.STORE_TIME_ZONE) })}
              </span>
            ) : null}
          </span>
          <ButtonLink href={`/reviews/${product.slug}`} size="sm" arrow={false} label={t("readyWriteFor", { product: product.name })}>
            {t("readyWrite")}
          </ButtonLink>
        </li>
      ))}
    </ul>
  );
}
