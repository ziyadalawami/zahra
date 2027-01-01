import { getTranslations } from "next-intl/server";
import { ProductThumb } from "@/components/catalog/product-thumb";
import { ButtonLink } from "@/components/layout/button-link";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "@/i18n/navigation";
import type { ReviewProductView } from "@/lib/catalog/localize";
import type { OwnReviewView } from "@/lib/reviews/localize-review";
import { rejectReasonKey } from "@/lib/reviews/review-status";
import { DeleteReviewForm } from "./delete-review-form";
import { ReviewPhotos } from "./review-photos";
import { ReviewStatusBadge } from "./review-status-badge";
import { StarRating } from "./star-rating";

export type MyReviewItem = { review: OwnReviewView; product: ReviewProductView };

/** Photos on the first screen load with the page. */
const FIRST_SCREEN_ROWS = 4;

/**
 * The customer's own reviews (specs/017-product-reviews FR-025, FR-027, FR-028; 028 research R10):
 * each with the product, its status, stars, words and photos with their state, the reason when it
 * wasn't published, "Edit" and the two-step delete.
 */
export async function MyReviewsList({ items }: { items: readonly MyReviewItem[] }) {
  const t = await getTranslations("reviews");
  if (items.length === 0) {
    return <p className="mt-[18px] text-muted-foreground">{t("mine.empty")}</p>;
  }
  return (
    <ul data-slot="my-reviews-list" className="mt-[18px] flex flex-col gap-[10px]">
      {items.map(({ review, product }, index) => (
        <li key={review.id} data-review-id={review.id} className="panel flex items-start gap-[14px] p-5">
          <ProductThumb
            image={product.image ? { path: product.image.path, alt: "" } : null}
            size="review"
            eager={index < FIRST_SCREEN_ROWS}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-[10px]">
              <h3 className="min-w-0 text-[19px] break-words">
                <Link
                  href={`/products/${product.slug}`}
                  className="relative no-underline transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-[10px] after:content-[''] hover:text-primary"
                >
                  {product.name}
                  <PendingLinkIndicator under />
                </Link>
              </h3>
              <ReviewStatusBadge status={review.status} />
            </div>
            <StarRating stars={review.rating} average={review.rating} size="sm" className="mt-[6px]" />
            {/* The paragraph keeps the page's side; only the customer's words take their own direction. */}
            <p className="mt-2 text-start text-[15px] break-words whitespace-pre-line text-muted-foreground">
              <bdi dir="auto">{review.body}</bdi>
            </p>
            <ReviewPhotos
              photos={review.photos}
              name={review.displayName}
              look="portrait"
              showState
              stateLabels={{
                PENDING: t("photo.statePending"),
                APPROVED: t("photo.stateApproved"),
                REJECTED: t("photo.stateRejected"),
              }}
              className="mt-3"
            />
            {review.status === "REJECTED" && review.rejectReason ? (
              <Alert still variant="warning" data-slot="review-reason" className="mt-3 text-sm">
                <AlertDescription>
                  {t("reason.label", { reason: t(`reason.${rejectReasonKey(review.rejectReason)}`) })} {t("reason.editAgain")}
                </AlertDescription>
              </Alert>
            ) : null}
            <div className="mt-[10px] flex flex-wrap items-start gap-[6px]">
              <ButtonLink
                href={`/reviews/${product.slug}`}
                variant="outline"
                size="sm"
                arrow={false}
                label={t("mine.editFor", { product: product.name })}
              >
                {t("mine.edit")}
              </ButtonLink>
              <DeleteReviewForm reviewId={review.id} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
