import { ChevronRightIcon, ImageIcon, TriangleAlertIcon } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { ProductThumb } from "@/components/catalog/product-thumb";
import { StarRating } from "@/components/reviews/star-rating";
import type { AppLocale } from "@/i18n/routing";
import { localizeReviewProduct } from "@/lib/catalog/localize";
import { env } from "@/lib/env";
import { formatDate } from "@/lib/locale-format";
import type { AdminReviewListRow } from "@/lib/reviews/review-moderation-store";
import { reviewerDisplayName } from "@/lib/reviews/review-rules";
import { ADMIN_REVIEW_TABS, type AdminReviewTab } from "@/lib/reviews/review-schemas";
import { AdminCard } from "./admin-card";
import { FilterLinks } from "./filter-links";

/** The status choices of `/admin/reviews`, as links; the waiting ones with their number (FR-010, 029 FR-019). */
export async function AdminReviewFilters({ current, awaiting }: { current: AdminReviewTab; awaiting: number }) {
  const t = await getTranslations("admin.reviews");
  return (
    <FilterLinks
      label={t("tabsLabel")}
      slot="review-tabs"
      className="mb-5"
      links={ADMIN_REVIEW_TABS.map((tab) => ({
        key: tab,
        href: tab === "pending" ? "/admin/reviews" : { pathname: "/admin/reviews", query: { status: tab } },
        label: tab === "pending" && awaiting > 0 ? t("tabs.pendingCount", { count: awaiting }) : t(`tabs.${tab}`),
        current: tab === current,
      }))}
    />
  );
}

/**
 * One page of reviews in a status (specs/017-product-reviews FR-010; 029 FR-021, FR-033, board
 * `AdminReviews`): the same rows at every width. A review whose full text names a religious term
 * warns here already.
 */
export async function AdminReviewTable({ rows, tab }: { rows: readonly AdminReviewListRow[]; tab: AdminReviewTab }) {
  const t = await getTranslations("admin.reviews");
  const format = await getFormatter();
  const locale = (await getLocale()) as AppLocale;

  if (rows.length === 0) {
    return (
      <p role="status" className="panel max-w-[980px] p-6 text-muted-foreground">
        {t(`empty.${tab}`)}
      </p>
    );
  }

  return (
    <ul aria-label={t("title")} data-slot="admin-review-list" className="flex max-w-[980px] flex-col gap-2">
      {rows.map((row) => {
        const product = localizeReviewProduct(row.product, locale);
        const date = tab === "pending" ? row.submittedAt : row.updatedAt;
        return (
          <li key={row.id} data-slot="admin-review-row" data-review-id={row.id}>
            <AdminCard href={`/admin/reviews/${row.id}`} className="flex items-start gap-[14px]">
              <ProductThumb image={product.image ? { path: product.image.path, alt: "" } : null} size="review" />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline justify-between gap-x-[10px]">
                  <span className="font-display text-[19px] leading-[1.3] font-light break-words">{product.name}</span>
                  <span className="label-text text-muted-foreground">{formatDate(format, date, env.STORE_TIME_ZONE)}</span>
                </span>
                <span className="mt-1 block">
                  <StarRating stars={row.rating} average={row.rating} size="sm" />
                </span>
                <span dir="auto" className="mt-[6px] block text-start text-[15px] break-words text-muted-foreground">
                  {row.excerpt}
                </span>
                <span className="label-text mt-2 flex flex-wrap gap-x-[14px] text-muted-foreground">
                  <bdi>{reviewerDisplayName(row.userName)}</bdi>
                  {row.photoCount > 0 ? (
                    <span className="inline-flex items-center gap-1">
                      <ImageIcon aria-hidden="true" strokeWidth={1.25} className="size-[14px]" />
                      {t("photosCount", { count: row.photoCount })}
                    </span>
                  ) : null}
                </span>
                {row.mentionsTerm ? (
                  <span
                    data-slot="review-content-warning"
                    className="mt-[10px] flex items-start gap-2 rounded-md bg-kraft-light px-[10px] py-2 text-[13px] leading-[1.45] text-warning"
                  >
                    <TriangleAlertIcon aria-hidden="true" strokeWidth={1.25} className="mt-px size-4 shrink-0" />
                    {t("contentRuleWarning", { term: row.mentionsTerm })}
                  </span>
                ) : null}
              </span>
              <ChevronRightIcon aria-hidden="true" strokeWidth={1.25} className="mt-1 size-[18px] shrink-0 rtl:-scale-x-100" />
            </AdminCard>
          </li>
        );
      })}
    </ul>
  );
}
