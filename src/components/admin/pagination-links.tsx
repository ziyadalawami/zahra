import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type PaginationLinksProps = {
  pathname: "/admin/orders" | "/admin/reviews" | "/admin/coupons" | "/admin/customers" | `/admin/customers/${string}`;
  page: number;
  pageCount: number;
  /** The other query values to keep (status, search). */
  query: Record<string, string>;
};

const LINK_CLASSES = buttonVariants({ variant: "outline", size: "sm", className: "relative gap-[6px] [&_svg]:size-4" });

/**
 * "Page 1 of 7" and Previous / Next, which keep the filters (specs/008-admin-panel research R12,
 * 029 boards `.pager`). On the first and last page the button stays, faded, and goes nowhere.
 */
export function PaginationLinks({ pathname, page, pageCount, query }: PaginationLinksProps) {
  const t = useTranslations("admin.orders.pagination");
  if (pageCount <= 1) return null;

  const step = (target: number, rel: "prev" | "next", children: ReactNode) =>
    target < 1 || target > pageCount ? (
      <span role="link" aria-disabled="true" className={LINK_CLASSES + " pointer-events-none opacity-45"}>
        {children}
      </span>
    ) : (
      <Link href={{ pathname, query: target === 1 ? query : { ...query, page: String(target) } }} rel={rel} className={LINK_CLASSES}>
        {children}
        <PendingLinkIndicator />
      </Link>
    );

  return (
    <nav aria-label={t("label")} className="mt-[18px] flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground" aria-current="page">
        {t("page", { page, count: pageCount })}
      </p>
      <div className="flex gap-2">
        {step(
          page - 1,
          "prev",
          <>
            <ChevronLeft aria-hidden="true" strokeWidth={1.25} className="rtl:-scale-x-100" />
            {t("previous")}
          </>,
        )}
        {step(
          page + 1,
          "next",
          <>
            {t("next")}
            <ChevronRight aria-hidden="true" strokeWidth={1.25} className="rtl:-scale-x-100" />
          </>,
        )}
      </div>
    </nav>
  );
}
