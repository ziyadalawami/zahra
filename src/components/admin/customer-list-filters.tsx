import Form from "next/form";
import { useLocale, useTranslations } from "next-intl";
import { TextLink } from "@/components/layout/text-link";
import { Input } from "@/components/ui/input";
import { getPathname } from "@/i18n/navigation";
import { CUSTOMER_SORTS, type CustomerSort } from "@/lib/admin/customer-rules";
import { AdminField } from "./admin-field";
import { FilterLinks } from "./filter-links";
import { SubmitButton } from "./submit-button";

type CustomerListFiltersProps = {
  /** The typed search text, shown back in the field (also when refused). */
  rawQ?: string;
  /** The active search, kept by the sort links. */
  q?: string;
  sort: CustomerSort;
  queryTooLong: boolean;
  maxLength: number;
};

/**
 * Search by name or email and the three sort orders (specs/019-admin-customers-formatting FR-008–
 * FR-010, contracts/ui-customers.md): a GET form and links, so both work without JavaScript
 * and stay in the address. With JavaScript `next/form` loads the list in place and the button
 * shows "Searching…" (UX audit 2026-11-30). Changing the search or the sort returns to page 1.
 */
export function CustomerListFilters({ rawQ, q, sort, queryTooLong, maxLength }: CustomerListFiltersProps) {
  const t = useTranslations("admin.customers");
  const tCommon = useTranslations("admin.common");
  const locale = useLocale();
  const sortQuery = sort === "joined" ? {} : { sort };

  return (
    <div data-slot="customer-list-filters" className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
      <FilterLinks
        label={t("sort.label")}
        linkSlot="customer-sort"
        links={CUSTOMER_SORTS.map((option) => ({
          key: option,
          href: {
            pathname: "/admin/customers",
            query: { ...(q ? { q } : {}), ...(option === "joined" ? {} : { sort: option }) },
          },
          label: t(`sort.${option}`),
          current: option === sort,
        }))}
      />
      {/* Its own name, so screen readers can tell it from the header's search (UX audit
          2026-11-30, axe "landmark-unique"). */}
      <Form
        key={`${rawQ ?? ""}/${sort}`}
        action={getPathname({ locale, href: "/admin/customers" })}
        role="search"
        aria-label={t("search.region")}
        className="w-full lg:w-[420px] lg:shrink-0"
      >
        {sort === "joined" ? null : <input type="hidden" name="sort" value={sort} />}
        <AdminField
          id="customer-search"
          label={t("search.label")}
          error={queryTooLong ? t("errors.queryTooLong", { max: maxLength }) : null}
          errorId="customer-search-error"
        >
          <div className="flex gap-2">
            <Input
              id="customer-search"
              type="search"
              name="q"
              defaultValue={rawQ ?? ""}
              placeholder={t("search.placeholder")}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={queryTooLong || undefined}
              aria-describedby={queryTooLong ? "customer-search-error" : undefined}
              className="flex-1"
            />
            <SubmitButton pendingLabel={tCommon("searching")}>{t("search.submit")}</SubmitButton>
          </div>
        </AdminField>
        {rawQ ? (
          <TextLink kind="inline" href={{ pathname: "/admin/customers", query: sortQuery }} className="mt-2 text-sm font-medium">
            {t("search.clear")}
          </TextLink>
        ) : null}
      </Form>
    </div>
  );
}
