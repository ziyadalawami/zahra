import { getFormatter, getTranslations } from "next-intl/server";
import { formatCount, formatDecimal } from "@/lib/locale-format";
import type { RatingSpread as Spread, RatingSummaryView } from "@/lib/reviews/review-rules";
import { ReviewPrompt } from "./review-prompt";

type RatingSpreadProps = {
  rating: RatingSummaryView;
  spread: Spread;
  /** Every published review: the sum of the rows. */
  total: number;
  productSlug: string;
};

/**
 * The summary beside every review of a product (specs/026-shop-and-product, board
 * `ShopReviewsAll`, research R16): the average, how many reviews gave each number of stars, and the
 * visitor's invitation. Each row is read as "5 stars: 12 reviews".
 */
export async function RatingSpread({ rating, spread, total, productSlug }: RatingSpreadProps) {
  const [t, format] = await Promise.all([getTranslations("reviews.spread"), getFormatter()]);
  return (
    <aside
      aria-label={t("label")}
      data-slot="rating-spread"
      className="rounded-md lg:self-start bg-kraft-light p-6 text-ink lg:sticky lg:top-[calc(var(--header-h)+24px+var(--offline-notice-height,0px))]"
    >
      <p className="font-display text-[56px] leading-none font-light tabular-nums">
        {formatDecimal(format, rating.average, 1)}
      </p>
      <p className="label-text mt-[6px]">{t("outOf")}</p>
      <ul className="mt-5 flex flex-col gap-[10px]">
        {spread.map(({ stars, count }) => (
          <li key={stars}>
            <span className="sr-only">{t("row", { stars: t("stars", { stars }), count: t("count", { count }) })}</span>
            <span
              aria-hidden="true"
              className="grid grid-cols-[56px_minmax(0,1fr)_28px] [&:lang(ar)]:grid-cols-[72px_minmax(0,1fr)_28px] items-center gap-3 text-sm whitespace-nowrap"
            >
              <span>{t("stars", { stars })}</span>
              <span className="h-[6px] overflow-hidden rounded-[3px] bg-pomegranate/10">
                <span className="block h-full bg-primary" style={{ width: `${(count / total) * 100}%` }} />
              </span>
              <span className="label-text tabular-nums">{formatCount(format, count)}</span>
            </span>
          </li>
        ))}
      </ul>
      <hr className="my-6 border-pomegranate/[.14]" />
      <ReviewPrompt productSlug={productSlug} strong />
    </aside>
  );
}
