"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { useSession } from "@/lib/auth/auth-client";
import type { ReviewStatusAnswer } from "@/lib/reviews/review-store";
import { REJECT_REASONS, rejectReasonKey, REVIEW_STATUSES } from "@/lib/reviews/review-status";
import { cn } from "@/lib/utils";
import { ReviewStatusBadge } from "./review-status-badge";

type Loaded = { userId: string; answer: ReviewStatusAnswer | "failed" };

const STACK = "flex flex-col items-start gap-[14px]";
const NOTE = "text-[15px] leading-[1.5]";

/** The way to the login or the review form (026, board `ShopProduct`: an outlined 44 px button). */
function PromptLink({
  href,
  strong,
  children,
}: {
  href: ComponentProps<typeof Link>["href"];
  strong: boolean;
  children: ReactNode;
}) {
  return (
    <Button
      asChild
      variant={strong ? "default" : "outline"}
      size={strong ? "default" : "sm"}
      full={strong}
      className="relative"
    >
      <Link href={href}>
        {children}
        <PendingLinkIndicator />
      </Link>
    </Button>
  );
}

function isAnswer(value: unknown): value is ReviewStatusAnswer {
  if (typeof value !== "object" || value === null || !("state" in value)) return false;
  const { state } = value as { state: unknown };
  if (state === "eligible" || state === "ineligible") return true;
  if (state !== "reviewed" || !("review" in value)) return false;
  const review = (value as { review: unknown }).review;
  if (typeof review !== "object" || review === null) return false;
  const { status, rating, reason } = review as { status: unknown; rating: unknown; reason: unknown };
  return (
    REVIEW_STATUSES.some((known) => known === status) &&
    typeof rating === "number" &&
    (reason === null || REJECT_REASONS.some((known) => known === reason))
  );
}

type ReviewPromptProps = {
  productSlug: string;
  /** The page's main button, as wide as its column (board `ShopReviewsAll`). */
  strong?: boolean;
};

/**
 * What the product page offers this visitor about reviewing (specs/017-product-reviews FR-003,
 * research R5). The prerendered page and visitors without JavaScript get a neutral note and a
 * link to the review page, which explains itself. After hydration: guests get a login link;
 * customers get "Write a review", their own review's status, or the "only customers who received
 * it" note, read from the status API for the session's user.
 */
export function ReviewPrompt({ productSlug, strong = false }: ReviewPromptProps) {
  const t = useTranslations("reviews");
  const note = cn(NOTE, strong ? "text-ink" : "text-muted-foreground");
  const locale = useLocale();
  const { data: session, isPending } = useSession();
  const userId = session?.user.id ?? null;
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    fetch(`/api/reviews/status?product=${encodeURIComponent(productSlug)}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const body: unknown = response.ok ? await response.json() : null;
        setLoaded({ userId, answer: isAnswer(body) ? body : "failed" });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ userId, answer: "failed" });
      });
    return () => controller.abort();
  }, [userId, productSlug]);

  const writeHref = `/reviews/${productSlug}`;
  const neutral = (
    <div data-slot="review-prompt" data-state="neutral" className={STACK}>
      <p className={note}>{t("prompt.neutral")}</p>
      <PromptLink strong={strong} href={writeHref}>{t("prompt.neutralLink")}</PromptLink>
    </div>
  );

  if (isPending) return neutral;

  if (!userId) {
    return (
      <div data-slot="review-prompt" data-state="guest" className={STACK}>
        <p className={note}>{t("prompt.guest")}</p>
        <PromptLink
          strong={strong}
          href={{ pathname: "/login", query: { reason: "reviews", next: `/${locale}/products/${productSlug}` } }}
        >
          {t("prompt.guestLink")}
        </PromptLink>
      </div>
    );
  }

  const answer = loaded?.userId === userId ? loaded.answer : null;
  if (answer === null) {
    return (
      <div data-slot="review-prompt" data-state="loading" aria-busy="true" className={STACK}>
        <span className="sr-only">{t("prompt.loading")}</span>
        <span aria-hidden="true" className="h-5 w-64 max-w-full animate-pulse rounded-sm bg-muted motion-reduce:animate-none" />
      </div>
    );
  }
  if (answer === "failed") return neutral;

  if (answer.state === "eligible") {
    return (
      <div data-slot="review-prompt" data-state="eligible" className={STACK}>
        <p className={note}>{t("prompt.eligible")}</p>
        <PromptLink strong={strong} href={writeHref}>{t("prompt.write")}</PromptLink>
      </div>
    );
  }
  if (answer.state !== "reviewed") {
    return (
      <p data-slot="review-prompt" data-state="ineligible" className={note}>
        {t("prompt.ineligible")}
      </p>
    );
  }
  const { review } = answer;
  return (
    <div data-slot="review-prompt" data-state="reviewed" className={STACK}>
      <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
        {t("prompt.yourReview")} <ReviewStatusBadge status={review.status} />
      </p>
      <p className="text-sm text-muted-foreground">{t("prompt.yourRating", { count: review.rating })}</p>
      {review.status === "REJECTED" && review.reason ? (
        <p className="text-sm text-foreground">
          {t("reason.label", { reason: t(`reason.${rejectReasonKey(review.reason)}`) })}
        </p>
      ) : null}
      <PromptLink strong={strong} href={writeHref}>{t("prompt.edit")}</PromptLink>
    </div>
  );
}
