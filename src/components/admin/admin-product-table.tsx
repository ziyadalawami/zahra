import { DOT_BEFORE } from "@/components/ui/dot-before";
import { ChevronRightIcon, PencilIcon } from "lucide-react";
import Form from "next/form";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import { ProductThumb } from "@/components/catalog/product-thumb";
import { ButtonLink } from "@/components/layout/button-link";
import { TextLink } from "@/components/layout/text-link";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusPill } from "@/components/ui/status-pill";
import { getPathname } from "@/i18n/navigation";
import type { AdminProductRow, CatalogOption } from "@/lib/admin/product-store";
import { formatCount } from "@/lib/locale-format";
import { AdminCard, AdminCardList } from "./admin-card";
import { AdminField } from "./admin-field";
import { AdminTable } from "./admin-table";
import { AdminTableLink } from "./admin-table-link";
import { SubmitButton } from "./submit-button";

type AdminProductTableProps = {
  rows: readonly AdminProductRow[];
  categories: readonly CatalogOption[];
  q: string;
  category: string;
  /** `low`, `out` or "" (specs/011-product-inventory FR-022). */
  stock: string;
};

/**
 * The product list with its search and filters (specs/008-admin-panel FR-007, US3-1, research R16;
 * 029 FR-018, FR-020, FR-021, board `AdminProducts`). The filter is a GET form, so it works without
 * JavaScript. No stock and low stock are labels, anything above is the number.
 */
export async function AdminProductTable({ rows, categories, q, category, stock }: AdminProductTableProps) {
  const t = await getTranslations("admin.products");
  const tCommon = await getTranslations("admin.common");
  const tStock = await getTranslations("admin.dashboard.stock");
  const format = await getFormatter();
  const locale = await getLocale();
  const filtered = Boolean(q || category || stock);

  const stockLabel = (row: AdminProductRow) => (
    <span data-slot="admin-product-stock" className="tabular-nums">
      {row.stockLevel === "ok" ? (
        formatCount(format, row.stock)
      ) : (
        <StatusPill
          kind={row.stockLevel === "out" ? "preparing" : "pending"}
          data-slot="admin-stock-level"
          data-level={row.stockLevel}
        >
          {row.stockLevel === "out" ? t("stock.levelOut") : tStock("stockCount", { count: row.stock })}
        </StatusPill>
      )}
    </span>
  );
  const photo = (row: AdminProductRow) => (row.mainImage ? { path: row.mainImage.path, alt: "" } : null);

  return (
    <div>
      <Form
        // Keyed by the query, so the fields follow a link that changes it.
        key={`${q}/${category}/${stock}`}
        action={getPathname({ locale, href: "/admin/products" })}
        data-slot="product-list-filters"
        className="mb-5 grid grid-cols-2 items-end gap-3 lg:flex"
      >
        <AdminField id="product-category" label={t("filterCategory")} className="lg:w-[220px]">
          <Select id="product-category" name="category" defaultValue={category}>
            <option value="">{t("allCategories")}</option>
            {categories.map((option) => (
              <option key={option.id} value={option.slug}>
                {option.name}
              </option>
            ))}
          </Select>
        </AdminField>
        <AdminField id="product-stock" label={t("stock.filterLabel")} className="lg:w-[180px]">
          <Select id="product-stock" name="stock" defaultValue={stock}>
            <option value="">{t("stock.filterAll")}</option>
            <option value="low">{t("stock.filterLow")}</option>
            <option value="out">{t("stock.filterOut")}</option>
          </Select>
        </AdminField>
        <AdminField id="product-search" label={t("search.label")} className="col-span-2 lg:ms-auto lg:w-[420px]">
          <div className="flex gap-2">
            <Input id="product-search" type="search" name="q" dir="auto" defaultValue={q} maxLength={100} autoComplete="off" className="flex-1" />
            <SubmitButton pendingLabel={tCommon("searching")}>{t("search.submit")}</SubmitButton>
          </div>
        </AdminField>
      </Form>

      <div className="mb-[10px] flex flex-wrap items-center gap-x-4 gap-y-1">
        <p className="label-text text-muted-foreground" data-slot="admin-product-count">
          {t("count", { count: rows.length })}
        </p>
        {filtered ? (
          <TextLink kind="inline" href="/admin/products" className="text-sm font-medium">
            {t("search.clear")}
          </TextLink>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <p role="status" className="panel p-6 text-muted-foreground">
          {filtered ? t("emptyFiltered") : t("empty")}
        </p>
      ) : (
        <div data-slot="admin-product-list">
          <AdminCardList label={t("listLabel")}>
            {rows.map((row) => (
              <li key={row.id} data-slot="admin-product-row" data-product-slug={row.slug}>
                <AdminCard href={`/admin/products/${row.id}`} className="flex items-center gap-3">
                  <ProductThumb image={photo(row)} size="card" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium break-words">{row.name}</span>
                    <span className="label-text text-muted-foreground">
                      {row.categoryName}
                      <span className={DOT_BEFORE}>
                        <Price amountMinor={row.priceMinor} />
                      </span>
                    </span>
                    <span className="mt-[6px] flex flex-wrap items-center gap-2 text-[15px]">
                      {stockLabel(row)}
                      {row.featured ? <StatusPill kind="done">{t("featuredYes")}</StatusPill> : null}
                    </span>
                  </span>
                  <ChevronRightIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px] shrink-0 rtl:-scale-x-100" />
                </AdminCard>
              </li>
            ))}
          </AdminCardList>

          <AdminTable label={t("listLabel")}>
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">{t("columns.photo")}</span>
                </th>
                {(["name", "category", "price"] as const).map((column) => (
                  <th key={column} scope="col">
                    {t(`columns.${column}`)}
                  </th>
                ))}
                <th scope="col">{t("stock.column")}</th>
                <th scope="col">{t("columns.featured")}</th>
                <th scope="col">
                  <span className="sr-only">{t("columns.actions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} data-slot="admin-product-row" data-product-slug={row.slug}>
                  <td className="w-0">
                    <span className="flex">
                      <ProductThumb image={photo(row)} size="row" />
                    </span>
                  </td>
                  <td className="max-w-64 break-words">
                    <AdminTableLink href={`/admin/products/${row.id}`}>{row.name}</AdminTableLink>
                  </td>
                  <td>{row.categoryName}</td>
                  <td className="whitespace-nowrap">
                    <Price amountMinor={row.priceMinor} />
                  </td>
                  <td>{stockLabel(row)}</td>
                  <td>
                    {row.featured ? (
                      <StatusPill kind="done">{t("featuredYes")}</StatusPill>
                    ) : (
                      <span className="label-text text-muted-foreground">{t("featuredNo")}</span>
                    )}
                  </td>
                  <td className="text-end">
                    <ButtonLink
                      href={`/admin/products/${row.id}`}
                      variant="outline"
                      size="sm"
                      arrow={false}
                      label={tCommon("editNamed", { name: row.name })}
                    >
                      <PencilIcon aria-hidden="true" strokeWidth={1.25} className="size-4" />
                      {tCommon("edit")}
                    </ButtonLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </div>
      )}
    </div>
  );
}
