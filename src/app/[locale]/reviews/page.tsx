import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { z } from "zod";
import { AccountStatus } from "@/components/account/account-form-parts";
import { MyReviewsList } from "@/components/reviews/my-reviews-list";
import { ReadyToReviewList } from "@/components/reviews/ready-to-review-list";
import { resolveLocale } from "@/i18n/resolve-locale";
import { localizeProductName } from "@/lib/cart/localize-cart";
import { localizeReviewProduct } from "@/lib/catalog/localize";
import { getProductBySlug } from "@/lib/catalog/queries";
import { requireCustomer } from "@/lib/checkout/access";
import { buildPageMetadata } from "@/lib/page-metadata";
import { sweepOverduePayments } from "@/lib/payments/payment-expiry";
import { toOwnReviewView } from "@/lib/reviews/localize-review";
import { reviewProductSlugSchema } from "@/lib/reviews/review-schemas";
import { readMyReviews, readReadyToReview } from "@/lib/reviews/review-store";
import { AccountShell } from "@/components/account/account-shell";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// One customer's reviews: read on every request, never cached or indexed
// (specs/017-product-reviews contracts/routes.md). No loading.tsx (007 research R11).
export const dynamic = "force-dynamic";

const noticeSchema = z.enum(["submitted", "deleted", "missing"]).optional().catch(undefined);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "reviews.meta" });
  return buildPageMetadata({ title: t("mineTitle"), description: t("mineDescription"), href: "/reviews", noIndex: true });
}

/** "My reviews" (specs/017-product-reviews FR-025, US1, US4). */
export default async function MyReviewsPage({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const session = await requireCustomer(locale, "/reviews", "reviews");
  // The page reads the customer's orders: cancel lapsed card orders first (015 research R9).
  await sweepOverduePayments("render");
  const t = await getTranslations({ locale, namespace: "reviews.mine" });

  const [rows, ready] = await Promise.all([readMyReviews(session.user.id), readReadyToReview(session.user.id)]);
  const items = rows.map((row) => ({ review: toOwnReviewView(row), product: localizeReviewProduct(row.product, locale) }));
  const readyItems = ready.map(({ product, deliveredAt }) => ({
    product: localizeReviewProduct(product, locale),
    deliveredAt,
  }));
  const em = (chunks: ReactNode) => <em>{chunks}</em>;

  const query = await searchParams;
  const notice = noticeSchema.parse(query.notice);
  let noticeText: string | null = null;
  if (notice === "submitted") {
    const slug = reviewProductSlugSchema.safeParse(query.product);
    const product = slug.success ? await getProductBySlug(slug.data) : null;
    noticeText = product
      ? t("notice.submitted", { product: localizeProductName(product, locale) })
      : t("notice.submittedGeneric");
  } else if (notice) {
    noticeText = t(`notice.${notice}`);
  }

  return (
    <AccountShell current="reviews" id="reviews-title" title={t.rich("pageHeading", { em })} body={t("description")}>
      {noticeText ? (
        <div className="mb-8">
          <AccountStatus focusKey={notice}>{noticeText}</AccountStatus>
        </div>
      ) : null}
      <div className="flex flex-col gap-12 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-16">
        <section aria-labelledby="ready-heading">
          <h2 id="ready-heading" className="text-3xl leading-[1.55]">
            {t.rich("readyHeading", { em })}
          </h2>
          <p className="mt-[6px] text-[15px] text-muted-foreground">{t("readyIntro")}</p>
          <ReadyToReviewList items={readyItems} />
        </section>

        <section aria-labelledby="mine-heading">
          <h2 id="mine-heading" className="text-3xl leading-[1.55]">
            {t.rich("heading", { em })}
          </h2>
          <MyReviewsList items={items} />
        </section>
      </div>
    </AccountShell>
  );
}
