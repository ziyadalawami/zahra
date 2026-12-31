import { getFormatter, getTranslations } from "next-intl/server";
import { AdminCard } from "@/components/admin/admin-card";
import { AdminHistory } from "@/components/admin/admin-history";
import { AdminPanel } from "@/components/admin/admin-panel";
import { AdminSideMenu } from "@/components/admin/admin-side-menu";
import { AdminTable } from "@/components/admin/admin-table";
import { AdminTableLink } from "@/components/admin/admin-table-link";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { AdminTopBar } from "@/components/admin/admin-top-bar";
import { FilterLinks } from "@/components/admin/filter-links";
import { AdminField } from "@/components/admin/admin-field";
import { StockChangeField } from "@/components/admin/stock-change-field";
import { UnitInput } from "@/components/admin/unit-input";
import { Price } from "@/components/catalog/price";
import { StatusPill } from "@/components/ui/status-pill";
import { Switch } from "@/components/ui/switch";
import { orderStatusKey } from "@/lib/checkout/order-status";
import type { ProductCardView } from "@/lib/catalog/localize";
import { env } from "@/lib/env";
import { formatCount, formatDate } from "@/lib/locale-format";
import { StyleGuideSubheading } from "./style-guide-section";

const COUNTS = { pendingOrders: 6, reviewsAwaiting: 2 };
const HISTORY = [
  { status: "PENDING", at: new Date("2026-12-21T09:12:00Z") },
  { status: "PREPARING", at: new Date("2026-12-22T06:30:00Z") },
] as const;

/** The admin pages' shared pieces (specs/029-admin-pages FR-038), with sample numbers and products. */
export async function AdminSample({ products }: { products: readonly ProductCardView[] }) {
  const t = await getTranslations("styleGuide.adminSample");
  const tProducts = await getTranslations("admin.products");
  const tCoupons = await getTranslations("admin.coupons");
  const tDelivery = await getTranslations("admin.delivery");
  const tStatus = await getTranslations("orders.status");
  const tStock = await getTranslations("admin.dashboard.stock");
  const format = await getFormatter();
  const stock = (index: number) =>
    index === 0 ? formatCount(format, 20) : <StatusPill kind="pending">{tStock("stockCount", { count: 3 })}</StatusPill>;

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[256px_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <StyleGuideSubheading>{t("menu")}</StyleGuideSubheading>
          <AdminSideMenu section="orders" counts={COUNTS} userName={t("name")} className="rounded-lg" />
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-4">
            <StyleGuideSubheading>{t("bar")}</StyleGuideSubheading>
            <div className="max-w-[390px] overflow-hidden rounded-lg">
              <AdminTopBar />
              <AdminTabs section="orders" counts={COUNTS} listId="style-guide-admin-sections" />
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <StyleGuideSubheading>{t("controls")}</StyleGuideSubheading>
            <Switch name="style-guide-switch" defaultChecked>
              {tDelivery("offered")}
            </Switch>
            <FilterLinks
              label={t("controls")}
              links={(["PENDING", "PREPARING", "DELIVERED"] as const).map((status) => ({
                key: status,
                href: "/admin/orders",
                label: tStatus(orderStatusKey(status)),
                current: status === "PENDING",
              }))}
            />
            <div className="flex max-w-[505px] flex-col gap-4">
              <StockChangeField id="style-guide-stock" currentStock={20} defaultDirection="add" defaultValue="12" error={null} />
              <AdminField id="style-guide-percent" label={tCoupons("form.percent")} hint={tCoupons("form.percentHint")}>
                <UnitInput id="style-guide-percent" unit="%" inputMode="numeric" defaultValue="15" aria-describedby="style-guide-percent-hint" />
              </AdminField>
            </div>
          </div>
          <AdminPanel id="style-guide-history" title={t("history")}>
            <AdminHistory
              items={HISTORY.map(({ status, at }) => ({
                id: status,
                title: tStatus(orderStatusKey(status)),
                at,
                time: formatDate(format, at, env.STORE_TIME_ZONE),
                by: t("name"),
              }))}
            />
          </AdminPanel>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <StyleGuideSubheading>{t("list")}</StyleGuideSubheading>
        <AdminTable label={t("list")} everyWidth>
          <thead>
            <tr>
              {(["name", "category", "price"] as const).map((column) => (
                <th key={column} scope="col">
                  {tProducts(`columns.${column}`)}
                </th>
              ))}
              <th scope="col">{tProducts("stock.column")}</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={product.slug}>
                <td>
                  <AdminTableLink href="/admin/products">{product.name}</AdminTableLink>
                </td>
                <td>{product.categoryName}</td>
                <td>
                  <Price amountMinor={product.priceMinor} />
                </td>
                <td>{stock(index)}</td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
        <div className="max-w-[390px]">
          <AdminCard href="/admin/products">
            <span className="flex justify-between gap-2 font-medium">
              {products[0].name}
              <Price amountMinor={products[0].priceMinor} />
            </span>
            <span className="label-text mt-1 block text-muted-foreground">{products[0].categoryName}</span>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
