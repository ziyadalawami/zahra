import { useFormatter } from "next-intl";
import { env } from "@/lib/env";
import { formatDate } from "@/lib/locale-format";
import type { ReviewView } from "@/lib/reviews/localize-review";
import { ReviewPhotos } from "./review-photos";
import { StarRating } from "./star-rating";

type ReviewCardProps = {
  review: ReviewView;
  /** Heading level for the reviewer's name. */
  headingLevel?: "h2" | "h3";
};

/**
 * One review on a product's pages (specs/017-product-reviews FR-021, 026 research R17): stars and the
 * date, the text exactly as written, as plain text in its own reading direction, then the photos
 * and the reviewer's display name. Server only (it reads the store's time zone).
 */
export function ReviewCard({ review, headingLevel: Heading = "h3" }: ReviewCardProps) {
  const format = useFormatter();
  return (
    <article data-slot="review-card" data-review-id={review.id} className="panel flex flex-col gap-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <StarRating stars={review.rating} average={review.rating} size="sm" />
        <time dateTime={review.date} className="label-text text-muted-foreground">
          {formatDate(format, new Date(review.date), env.STORE_TIME_ZONE)}
        </time>
      </div>
      {/* The paragraph keeps the page's side; only the customer's words take their own direction,
        so an English review on the Arabic page still lines up under its name. */}
      <p className="text-start text-base leading-[1.6] break-words whitespace-pre-line text-foreground">
        <bdi dir="auto">{review.body}</bdi>
      </p>
      <ReviewPhotos photos={review.photos} name={review.displayName} look="portrait" />
      <Heading className="label-text break-words text-muted-foreground">
        <bdi dir="auto">{review.displayName}</bdi>
      </Heading>
    </article>
  );
}
