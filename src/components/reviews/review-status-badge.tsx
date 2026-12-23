import { useTranslations } from "next-intl";
import { StatusPill, type StatusKind } from "@/components/ui/status-pill";
import { reviewStatusKey, type ReviewStatusValue } from "@/lib/reviews/review-status";

const KIND: Record<ReviewStatusValue, StatusKind> = {
  PENDING: "pending",
  PUBLISHED: "done",
  REJECTED: "neutral",
};

/** A review's status in words, never colour alone (specs/017-product-reviews, 028 research R3). */
export function ReviewStatusBadge({ status, className }: { status: ReviewStatusValue; className?: string }) {
  const t = useTranslations("reviews.status");
  return (
    <StatusPill kind={KIND[status]} data-slot="review-status" data-status={status} className={className}>
      {t(reviewStatusKey(status))}
    </StatusPill>
  );
}
