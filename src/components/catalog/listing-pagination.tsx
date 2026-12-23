import { ChevronLeft, ChevronRight, EllipsisIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Link } from "@/i18n/navigation";
import { pageItems, type PageWindow } from "@/lib/catalog/pagination";
import { toSearchParams, type ShopQuery } from "@/lib/catalog/shop-query";
import { formatCount } from "@/lib/locale-format";
import { cn } from "@/lib/utils";

type ListingPaginationProps = {
  /** The listing path without the locale: `/shop`, `/shop/{category}` or `/occasions/{slug}`. */
  basePath: string;
  query: ShopQuery;
  window: PageWindow;
};

const SQUARE =
  "relative grid size-11 place-items-center rounded-md border border-pomegranate/[.22] font-medium text-ink no-underline tabular-nums transition-colors duration-150 hover:border-ink";
const CURRENT = "border-pomegranate bg-pomegranate text-paper hover:border-pomegranate";
const ARROW = "size-[18px] rtl:-scale-x-100";

/**
 * Page links under a listing (specs/010-product-extras FR-009 to FR-012, research R9; the boards'
 * `.pager` since 026): 44 px squares for previous, the first and last page, the pages around the
 * current one, and next. On the first and last page the arrow with nowhere to go is only drawn, faint. Plain links, so they work
 * without JavaScript; each keeps the search, filters and sort and ends in `#results`, so the view
 * starts at the top of the list. Renders nothing when everything fits on one page.
 */
export async function ListingPagination({ basePath, query, window }: ListingPaginationProps) {
  if (window.pageCount <= 1) {
    return null;
  }
  const t = await getTranslations("listing.pagination");
  const format = await getFormatter();
  // Western digits in both languages, the site's choice (004 research R3, like prices).
  const number = (value: number) => formatCount(format, value);
  const { page, pageCount } = window;

  const base: Record<string, string[]> = {};
  const params = toSearchParams(query);
  for (const key of new Set(params.keys())) {
    base[key] = params.getAll(key);
  }
  const href = (target: number) => ({
    pathname: basePath,
    query: target === 1 ? base : { ...base, page: String(target) },
    hash: "results",
  });

  const previousArrow = <ChevronLeft aria-hidden="true" strokeWidth={1.25} className={ARROW} />;
  const nextArrow = <ChevronRight aria-hidden="true" strokeWidth={1.25} className={ARROW} />;

  return (
    <nav aria-label={t("label")} data-slot="listing-pagination" className="mt-14">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        {page > 1 ? (
          <li>
            <Link href={href(page - 1)} rel="prev" aria-label={t("previous")} className={SQUARE}>
              {previousArrow}
              <PendingLinkIndicator />
            </Link>
          </li>
        ) : (
          <li aria-hidden="true" className={cn(SQUARE, "pointer-events-none opacity-35")}>
            {previousArrow}
          </li>
        )}
        {pageItems(page, pageCount).map((item) =>
          item.kind === "gap" ? (
            <li key={item.key} aria-hidden="true" className="grid h-11 place-items-center text-muted-foreground">
              <EllipsisIcon strokeWidth={1.25} className="size-4" />
            </li>
          ) : (
            <li key={item.page}>
              {item.page === page ? (
                <span aria-current="page" className={cn(SQUARE, CURRENT)}>
                  <span className="sr-only">{t("current", { page: number(item.page) })}</span>
                  <span aria-hidden="true">{number(item.page)}</span>
                </span>
              ) : (
                <Link href={href(item.page)} aria-label={t("page", { page: number(item.page) })} className={SQUARE}>
                  {number(item.page)}
                  <PendingLinkIndicator />
                </Link>
              )}
            </li>
          ),
        )}
        {page < pageCount ? (
          <li>
            <Link href={href(page + 1)} rel="next" aria-label={t("next")} className={SQUARE}>
              {nextArrow}
              <PendingLinkIndicator />
            </Link>
          </li>
        ) : (
          <li aria-hidden="true" className={cn(SQUARE, "pointer-events-none opacity-35")}>
            {nextArrow}
          </li>
        )}
      </ul>
    </nav>
  );
}
