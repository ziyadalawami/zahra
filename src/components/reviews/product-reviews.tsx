import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/layout/button-link";
import type { ReviewView } from "@/lib/reviews/localize-review";
import type { RatingSummaryView } from "@/lib/reviews/review-rules";
import { RatingSummary } from "./rating-summary";
import { ReviewCard } from "./review-card";
import { ReviewPrompt } from "./review-prompt";
import { StarRating } from "./star-rating";

type ProductReviewsProps = {
  productSlug: string;
  rating: RatingSummaryView | null;
  reviews: readonly ReviewView[];
  total: number;
};

/**
 * The product page's reviews (specs/017-product-reviews FR-020 to FR-023; 026, board `ShopProduct`
 * .rv-sec): the heading beside the list from `lg`. With reviews, the average and the visitor's
 * invitation sit under the heading; without any, one panel says so and holds the invitation.
 * Server-rendered with the prerendered page; only the prompt is per visitor.
 */
export async function ProductReviews({ productSlug, rating, reviews, total }: ProductReviewsProps) {
  const t = await getTranslations("reviews.section");
  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-24">
      <div className="page-wrap flex flex-col gap-7 pt-[72px] pb-20 lg:grid lg:grid-cols-[4fr_8fr] lg:items-start lg:gap-[72px]">
        <div className="flex min-w-0 flex-col gap-3">
          <h2 id="reviews-heading" className="type-h2">
            {t("heading")}
          </h2>
          {rating ? (
            <>
              <RatingSummary rating={rating} variant="page" href="#reviews-list" />
              <ReviewPrompt productSlug={productSlug} />
            </>
          ) : null}
        </div>
        {rating ? (
          <div className="flex min-w-0 flex-col items-start gap-6">
            <div id="reviews-list" data-slot="reviews-list" className="flex w-full scroll-mt-24 flex-col gap-4">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} look="panel" />
              ))}
            </div>
            {total > reviews.length ? (
              <ButtonLink href={`/products/${productSlug}/reviews`} variant="outline" size="sm" slot="reviews-see-all">
                {t("seeAll", { count: total })}
              </ButtonLink>
            ) : null}
          </div>
        ) : (
          <div data-slot="reviews-empty" className="panel flex min-w-0 flex-col items-start gap-[14px] p-7">
            <StarRating stars={0} average={0} decorative />
            <p className="font-display text-[22px] leading-[1.3] font-normal [&:lang(en)]:tracking-[-0.025em]">
              {t("empty")}
            </p>
            <ReviewPrompt productSlug={productSlug} />
          </div>
        )}
      </div>
    </section>
  );
}
