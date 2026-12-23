import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { PageOpening } from "@/components/layout/page-opening";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { TextLink } from "@/components/layout/text-link";
import { DeleteReviewForm } from "@/components/reviews/delete-review-form";
import { ReviewForm } from "@/components/reviews/review-form";
import { ReviewStatusBadge } from "@/components/reviews/review-status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { resolveLocale } from "@/i18n/resolve-locale";
import { localizeProductName } from "@/lib/cart/localize-cart";
import { localizeReviewProduct } from "@/lib/catalog/localize";
import { getProductBySlug } from "@/lib/catalog/queries";
import { isValidSlug } from "@/lib/catalog/slug";
import { requireCustomer } from "@/lib/checkout/access";
import { buildPageMetadata } from "@/lib/page-metadata";
import { toOwnReviewView } from "@/lib/reviews/localize-review";
import { rejectReasonKey } from "@/lib/reviews/review-status";
import { readReviewContext } from "@/lib/reviews/review-store";

type PageProps = { params: Promise<{ locale: string; productSlug: string }> };

// One customer's review of one product: read on every request, never indexed
// (specs/017-product-reviews contracts/routes.md). No loading.tsx (007 research R11).
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { productSlug } = await params;
  const t = await getTranslations({ locale, namespace: "reviews.meta" });
  const product = isValidSlug(productSlug) ? await getProductBySlug(productSlug) : null;
  return buildPageMetadata({
    title: product ? t("writeTitle", { product: localizeProductName(product, locale) }) : t("mineTitle"),
    description: t("writeDescription"),
    href: `/reviews/${productSlug}`,
    noIndex: true,
  });
}

/** Writing or editing a review (specs/017-product-reviews US1, US4, research R7). */
export default async function WriteReviewPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { productSlug } = await params;
  if (!isValidSlug(productSlug)) notFound();
  const session = await requireCustomer(locale, `/reviews/${productSlug}`, "reviews");
  const context = await readReviewContext(session.user.id, productSlug);
  if (!context) notFound();

  const t = await getTranslations({ locale, namespace: "reviews" });
  const product = localizeReviewProduct(context.product, locale);
  const review = context.review ? toOwnReviewView(context.review) : null;
  const em = (chunks: ReactNode) => <em>{chunks}</em>;
  const reasonText =
    review?.status === "REJECTED" && review.rejectReason
      ? t("reason.label", { reason: t(`reason.${rejectReasonKey(review.rejectReason)}`) })
      : null;

  return (
    <>
      <PageOpening
        id="write-review-title"
        title={
          context.state === "ineligible"
            ? t("form.ineligibleTitle")
            : t.rich(review ? "form.editTitle" : "form.title", { product: product.name, em })
        }
        titleClassName="text-4xl leading-[1.1]"
        crumbs={[{ href: "/reviews", label: t("mine.title") }, { label: t(review ? "form.crumbEdit" : "form.crumbWrite") }]}
        besideCrumbs
        beside={
          product.image ? (
            <span className="relative h-[110px] w-[88px] shrink-0 overflow-hidden rounded-lg bg-photo-ground">
              <Image src={product.image.path} alt={product.image.alt} fill sizes="88px" loading="eager" className="object-cover" />
            </span>
          ) : null
        }
      />
      <div className="page-wrap max-w-[840px] pt-10 pb-24">
        {context.state === "ineligible" ? (
          <div className="flex flex-col items-start gap-4">
            <p>{t("form.ineligibleBody", { product: product.name })}</p>
            <TextLink kind="single" href={`/products/${product.slug}`}>
              {t("form.backToProduct", { product: product.name })}
              <PendingLinkIndicator under />
            </TextLink>
          </div>
        ) : (
          <>
            {review ? (
              <div data-slot="review-current-status" className="flex flex-col gap-3">
                <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
                  {t("form.statusLabel")} <ReviewStatusBadge status={review.status} />
                </p>
                {reasonText ? (
                  <Alert variant="warning">
                    <AlertDescription>{reasonText}</AlertDescription>
                  </Alert>
                ) : null}
              </div>
            ) : (
              <p className="text-muted-foreground">{t("form.intro")}</p>
            )}
            <ReviewForm
              productSlug={product.slug}
              displayName={review?.displayName ?? ""}
              existing={
                review
                  ? { rating: review.rating, body: review.body, submittedAt: review.submittedAt, photos: review.photos }
                  : null
              }
            />
            {review ? (
              <div className="mt-5">
                <DeleteReviewForm reviewId={review.id} />
              </div>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
