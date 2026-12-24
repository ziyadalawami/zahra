import Form from "next/form";
import { getLocale, getTranslations } from "next-intl/server";
import { TextLink } from "@/components/layout/text-link";
import { Input } from "@/components/ui/input";
import { getPathname } from "@/i18n/navigation";
import { COUPON_LIST_STATUSES, type CouponListQuery } from "@/lib/coupons/coupon-schemas";
import { AdminField } from "./admin-field";
import { FilterLinks } from "./filter-links";
import { SubmitButton } from "./submit-button";

/**
 * Status links and a code search for the coupon list (029 board `AdminCoupons`): the search is a GET
 * form that keeps the status, so both work without JavaScript. With
 * JavaScript `next/form` loads the list in place and the button shows "Searching…" (UX audit
 * 2026-11-30).
 */
export async function CouponListFilters({ query }: { query: CouponListQuery }) {
  const t = await getTranslations("admin.coupons");
  const tCommon = await getTranslations("admin.common");
  const locale = await getLocale();
  const search = query.q ? { q: query.q } : {};
  return (
    <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
      <FilterLinks
        label={t("filters.status")}
        slot="coupon-status-filter"
        links={[
          { key: "all", href: { pathname: "/admin/coupons", query: search }, label: t("filters.all"), current: !query.status },
          ...COUPON_LIST_STATUSES.map((status) => ({
            key: status,
            href: { pathname: "/admin/coupons" as const, query: { ...search, status } },
            label: t(`status.${status}`),
            current: query.status === status,
          })),
        ]}
      />
      {/* Keyed by the query, so the field follows a link that changes it. */}
      <Form
        key={JSON.stringify(query)}
        action={getPathname({ locale, href: "/admin/coupons" })}
        aria-label={t("filters.label")}
        data-slot="coupon-list-filters"
        className="w-full lg:w-[420px] lg:shrink-0"
      >
        {query.status ? <input type="hidden" name="status" value={query.status} /> : null}
        <AdminField id="coupon-search" label={t("filters.search")}>
          <div className="flex gap-2">
            <Input
              id="coupon-search"
              type="search"
              name="q"
              dir="ltr"
              defaultValue={query.q ?? ""}
              maxLength={32}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="flex-1"
            />
            <SubmitButton pendingLabel={tCommon("searching")}>{t("filters.apply")}</SubmitButton>
          </div>
        </AdminField>
        {query.status || query.q ? (
          <TextLink kind="inline" href="/admin/coupons" className="mt-2 text-sm font-medium">
            {t("filters.clear")}
          </TextLink>
        ) : null}
      </Form>
    </div>
  );
}
