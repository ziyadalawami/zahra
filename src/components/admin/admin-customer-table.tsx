import { getFormatter, getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import { TextLink } from "@/components/layout/text-link";
import type { AdminCustomerRow } from "@/lib/admin/customer-admin-store";
import { env } from "@/lib/env";
import { formatCount, formatDate } from "@/lib/locale-format";
import { AdminCard, AdminCardList } from "./admin-card";
import { AdminTable } from "./admin-table";
import { AdminTableLink } from "./admin-table-link";
import { CustomerLabels } from "./customer-labels";

type AdminCustomerTableProps = {
  rows: readonly AdminCustomerRow[];
  /** The active search, for the no-match message. */
  query?: string;
  /** Where "Clear search" goes (the list without `q`, keeping the sort). */
  clearHref: { pathname: "/admin/customers"; query: Record<string, string> };
};

/**
 * The customer list (specs/019-admin-customers-formatting FR-004–FR-007, contracts/ui-customers.md):
 * 029 board `AdminCustomers`): cards on phones, a table from 1024 px. Each opens the customer's page.
 */
export async function AdminCustomerTable({ rows, query, clearHref }: AdminCustomerTableProps) {
  const t = await getTranslations("admin.customers");
  const tDetail = await getTranslations("admin.customers.detail");
  const format = await getFormatter();

  if (rows.length === 0) {
    return (
      <div role="status" data-slot="admin-customer-empty" className="flex flex-col items-start gap-3 panel p-6 text-muted-foreground">
        <p>{query ? t.rich("noMatch", { query, term: (chunks) => <bdi>{chunks}</bdi> }) : t("empty")}</p>
        {query ? (
          <TextLink kind="inline" href={clearHref} className="font-medium">
            {t("search.clear")}
          </TextLink>
        ) : null}
      </div>
    );
  }

  const items = rows.map((row) => ({
    ...row,
    joined: formatDate(format, row.createdAt, env.STORE_TIME_ZONE),
    orders: formatCount(format, row.orderCount),
  }));

  return (
    <div data-slot="admin-customer-list">
      <AdminCardList label={t("listLabel")}>
        {items.map((item) => (
          <li key={item.id} data-slot="admin-customer-row" data-customer-email={item.email}>
            <AdminCard href={`/admin/customers/${item.id}`}>
              <span className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  <bdi className="min-w-0 font-medium break-words">{item.name}</bdi>
                  <CustomerLabels isAdmin={item.isAdmin} emailVerified={item.emailVerified} />
                </span>
                <span data-slot="customer-spent" className="shrink-0 font-medium">
                  <Price amountMinor={item.spentMinor} />
                </span>
              </span>
              <span className="label-text mt-1 block break-words text-muted-foreground">
                <bdi dir="ltr">{item.email}</bdi>
              </span>
              <span className="label-text block text-muted-foreground">
                {t("cardLine", { date: item.joined, orders: tDetail("ordersCount", { count: item.orderCount }) })}
              </span>
            </AdminCard>
          </li>
        ))}
      </AdminCardList>

      <AdminTable label={t("columns.caption")}>
        <thead>
          <tr>
            {(["name", "email", "joined", "orders", "spent"] as const).map((column) => (
              <th key={column} scope="col">
                {t(`columns.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} data-slot="admin-customer-row" data-customer-email={item.email}>
              <td className="max-w-72">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <AdminTableLink href={`/admin/customers/${item.id}`} className="max-w-full break-words">
                    <bdi>{item.name}</bdi>
                  </AdminTableLink>
                  <CustomerLabels isAdmin={item.isAdmin} emailVerified={item.emailVerified} />
                </span>
              </td>
              <td className="max-w-72 break-words">
                <bdi dir="ltr">{item.email}</bdi>
              </td>
              <td data-slot="customer-joined" className="whitespace-nowrap">
                {item.joined}
              </td>
              <td data-slot="customer-orders" className="tabular-nums">
                {item.orders}
              </td>
              <td data-slot="customer-spent" className="whitespace-nowrap">
                <Price amountMinor={item.spentMinor} />
              </td>
            </tr>
          ))}
        </tbody>
      </AdminTable>
    </div>
  );
}
