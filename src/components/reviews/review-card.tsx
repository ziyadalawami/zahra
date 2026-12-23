import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { env } from "@/lib/env";
import { formatDate } from "@/lib/locale-format";
import type { ReviewView } from "@/lib/reviews/localize-review";
import { cn } from "@/lib/utils";
import { ReviewPhotos } from "./review-photos";
import { StarRating } from "./star-rating";

type ReviewCardProps = {
  review: ReviewView;
  /** Shown under the text: the status, reason and actions on the author's own reviews. */
  footer?: ReactNode;
  /** Show photo approval states (the author's own reviews). */
  showPhotoStates?: boolean;
  /** `panel`: the product and reviews pages (026 research R17). `line`: "My reviews", until 028. */
  look?: "line" | "panel";
  /** Heading level for the reviewer's name. */
  headingLevel?: "h2" | "h3" | "h4";
  className?: string;
};

/**
 * One review (specs/017-product-reviews FR-021, contracts/ui-reviews.md "ReviewCard"): stars, the
 * reviewer's display name, the date and the text exactly as written, as plain text in its own
 * reading direction, then the photos. Server only (it reads the store's time zone).
 */
export function ReviewCard({ review, footer, showPhotoStates = false, headingLevel = "h3", look = "line", className }: ReviewCardProps) {
  const t = useTranslations("reviews");
  const format = useFormatter();
  const Heading = headingLevel;
  const panel = look === "panel";
  const stars = <StarRating stars={review.rating} average={review.rating} size={panel ? "sm" : "md"} />;
  const name = (
    <Heading className={panel ? "label-text text-muted-foreground" : "font-medium text-foreground"}>
      <bdi dir="auto">{review.displayName}</bdi>
    </Heading>
  );
  const date = (
    <time dateTime={review.date} className={cn("text-muted-foreground", panel ? "label-text" : "text-sm")}>
      {formatDate(format, new Date(review.date), env.STORE_TIME_ZONE)}
    </time>
  );
  return (
    <article
      data-slot="review-card"
      data-review-id={review.id}
      className={cn(
        "flex flex-col",
        panel ? "panel gap-4 p-6" : "gap-3 border-b border-border pb-6 last:border-b-0",
        className,
      )}
    >
      {panel ? (
        <div className="flex items-center justify-between gap-3">
          {stars}
          {date}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {stars}
          {name}
          {date}
        </div>
      )}
      {/* The paragraph keeps the page's side; only the customer's words take their own direction,
        so an English review on the Arabic page still lines up under its name. */}
      <p className={cn("text-start break-words whitespace-pre-line text-foreground", panel ? "text-base leading-[1.6]" : "leading-relaxed")}>
        <bdi dir="auto">{review.body}</bdi>
      </p>
      <ReviewPhotos
        photos={review.photos}
        name={review.displayName}
        look={panel ? "portrait" : "square"}
        showState={showPhotoStates}
        stateLabels={
          showPhotoStates
            ? { PENDING: t("photo.statePending"), APPROVED: t("photo.stateApproved"), REJECTED: t("photo.stateRejected") }
            : undefined
        }
      />
      {panel ? name : null}
      {footer}
    </article>
  );
}
