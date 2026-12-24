import { CircleAlert } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { ProductThumb } from "@/components/catalog/product-thumb";
import { TextLink } from "@/components/layout/text-link";
import { ReviewPhotos } from "@/components/reviews/review-photos";
import { StarRating } from "@/components/reviews/star-rating";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { AppLocale } from "@/i18n/routing";
import { localizeReviewProduct } from "@/lib/catalog/localize";
import { findReligiousTerm } from "@/lib/catalog/content-rules";
import { formatDateTime } from "@/lib/locale-format";
import { env } from "@/lib/env";
import { localizeReviewPhoto } from "@/lib/reviews/localize-review";
import type { AdminReviewDetailRow } from "@/lib/reviews/review-moderation-store";
import { reviewerDisplayName } from "@/lib/reviews/review-rules";
import { rejectReasonKey } from "@/lib/reviews/review-status";
import { AdminDetails } from "./admin-details";
import { AdminHistory } from "./admin-history";
import { AdminPanel } from "./admin-panel";
import { ModerationForm } from "./moderation-form";

/** Wraps a name in Unicode isolates, so a name in the other script never reorders the sentence. */
function isolate(value: string): string {
  return `⁨${value}⁩`;
}

const HISTORY_KEYS = {
  PUBLISHED: "published",
  REJECTED: "rejected",
  TAKEN_DOWN: "takenDown",
  PHOTO_APPROVED: "photoApproved",
  PHOTO_REJECTED: "photoRejected",
} as const;

/**
 * One review for staff (specs/017-product-reviews FR-011, FR-013): the product, rating, text
 * exactly as written, the reviewer's account name and public name, dates, photos, a warning
 * when the text names a religious term, the decision form and the history. The form goes round both
 * columns (029 research R12, board `AdminReview`), so the parts are handed to it.
 */
export async function AdminReviewDetail({ review }: { review: AdminReviewDetailRow }) {
  const t = await getTranslations("admin.reviews");
  const tCustomer = await getTranslations("admin.customers.detail");
  const format = await getFormatter();
  const locale = (await getLocale()) as AppLocale;
  const product = localizeReviewProduct(review.product, locale);
  const photos = review.photos.map(localizeReviewPhoto);
  const displayName = reviewerDisplayName(review.user.name);
  const term = findReligiousTerm(review.body);
  const time = (at: Date) => formatDateTime(format, at, env.STORE_TIME_ZONE);

  return (
    <>
      {term ? (
        <Alert variant="destructive" data-slot="content-rule-warning" className="mb-4">
          <CircleAlert aria-hidden="true" strokeWidth={1.25} />
          <AlertDescription>{t("contentRuleWarning", { term })}</AlertDescription>
        </Alert>
      ) : null}
      <ModerationForm
        reviewId={review.id}
        version={review.version}
        status={review.status}
        photos={photos}
        words={
          <section aria-labelledby="review-product" className="panel p-5 lg:p-7">
            <div className="flex items-center gap-[14px]">
              <ProductThumb image={product.image ? { path: product.image.path, alt: "" } : null} size="review" />
              <div className="min-w-0">
                <h2 id="review-product" className="text-[22px] leading-[1.2] break-words text-ink [&:lang(ar)]:leading-[1.4]">
                  {product.name}
                </h2>
                <p className="mt-[6px] flex flex-wrap gap-x-[14px] gap-y-1 text-sm">
                  {/* Not loaded ahead: a prefetch that renders the shop page while this admin publishes
                      can store the old page after publishing clears the cache (fix 2026-12-09). */}
                  <TextLink kind="inline" href={`/products/${product.slug}`} prefetch={false}>
                    {t("detail.viewInStore")}
                  </TextLink>
                  <TextLink kind="inline" href={`/admin/products/${product.id}`}>
                    {t("detail.editProduct")}
                  </TextLink>
                </p>
              </div>
            </div>
            <hr className="my-[18px] border-t border-pomegranate/[.14]" />
            <p className="label-text text-muted-foreground">{t("detail.rating")}</p>
            <div className="mt-1">
              <StarRating stars={review.rating} average={review.rating} />
            </div>
            <p className="label-text mt-4 text-muted-foreground">{t("detail.text")}</p>
            <p
              dir="auto"
              data-slot="review-body"
              className="mt-[6px] text-start font-display text-[20px] leading-[1.5] font-light break-words whitespace-pre-line text-ink"
            >
              {review.body}
            </p>
          </section>
        }
        decidedPhotos={
          photos.length > 0 ? (
            <ReviewPhotos
              photos={photos}
              name={displayName}
              showState
              stateLabels={{ PENDING: t("tabs.pending"), APPROVED: t("photoApprove"), REJECTED: t("photoReject") }}
            />
          ) : (
            <p className="text-[15px] text-muted-foreground">{t("detail.noPhotos")}</p>
          )
        }
        reviewer={
          <AdminPanel id="review-reviewer" title={t("detail.reviewer")} className="gap-[14px]">
            <AdminDetails>
              <dt>{tCustomer("name")}</dt>
              <dd>
                <bdi>{review.user.name}</bdi>
                <span className="block text-[13px] text-muted-foreground">{t("detail.displayName", { name: isolate(displayName) })}</span>
              </dd>
              <dt>{t("detail.submitted")}</dt>
              <dd>{time(review.submittedAt)}</dd>
              {review.publishedAt ? (
                <>
                  <dt>{t("detail.published")}</dt>
                  <dd>{time(review.publishedAt)}</dd>
                </>
              ) : null}
              {review.status === "REJECTED" && review.rejectReason ? (
                <>
                  <dt>{t("detail.reason")}</dt>
                  <dd>{t(`reason.${rejectReasonKey(review.rejectReason)}`)}</dd>
                </>
              ) : null}
            </AdminDetails>
          </AdminPanel>
        }
        history={
          <AdminPanel id="review-history" title={t("detail.history")} className="gap-[14px]">
            {review.history.length === 0 ? (
              <p className="text-[15px] text-muted-foreground">{t("detail.noHistory")}</p>
            ) : (
              <AdminHistory
                slot="review-history"
                items={review.history.map((event) => ({
                  id: event.id,
                  title: t(`history.${HISTORY_KEYS[event.action]}`, {
                    admin: isolate(event.adminName ?? t("history.unknownAdmin")),
                    reason: event.reason ? t(`reason.${rejectReasonKey(event.reason)}`) : "",
                  }),
                  at: event.createdAt,
                  time: time(event.createdAt),
                }))}
              />
            )}
          </AdminPanel>
        }
      />
    </>
  );
}
