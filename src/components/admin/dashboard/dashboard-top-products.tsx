import { getTranslations } from "next-intl/server";
import { AdminTableLink } from "@/components/admin/admin-table-link";
import { Price } from "@/components/catalog/price";
import { ProductThumb } from "@/components/catalog/product-thumb";
import type { TopProduct } from "@/lib/admin/dashboard-rules";
import { DASHBOARD_ROW_CLASSES, DashboardPanel } from "./dashboard-panel";

/**
 * The period's best sellers (specs/022-admin-dashboard FR-014, 029 board `AdminDashboard`): photo,
 * name, category, units sold and item sales amount, best first, from sales only. A product that
 * still exists links to its admin page; a deleted one shows the name it was sold with.
 */
export async function DashboardTopProducts({ products }: { products: TopProduct[] }) {
  const t = await getTranslations("admin.dashboard.topProducts");

  return (
    <DashboardPanel slot="dashboard-top-products" title={t("title")} note={t("note")}>
      {products.length === 0 ? (
        <p data-slot="dashboard-top-products-empty" className="mt-4 text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <ol className="mt-2">
          {products.map((product) => (
            <li
              key={product.productId ?? `sold:${product.name}`}
              data-slot="dashboard-top-product"
              data-product-id={product.productId ?? ""}
              className={DASHBOARD_ROW_CLASSES}
            >
              <ProductThumb image={product.photo ? { path: product.photo, alt: "" } : null} />
              <span className="min-w-0 flex-1">
                <span data-slot="dashboard-top-product-name" className="block font-medium break-words text-ink">
                  {product.productId ? (
                    <AdminTableLink href={`/admin/products/${product.productId}`}>{product.name}</AdminTableLink>
                  ) : (
                    product.name
                  )}
                </span>
                <span className="label-text text-muted-foreground">{product.productId ? product.category : t("deleted")}</span>
              </span>
              <span className="shrink-0 text-end text-sm">
                <span className="block font-medium text-ink tabular-nums">{t("units", { count: product.units })}</span>
                <Price amountMinor={product.amountMinor} className="text-[13px] text-muted-foreground" />
              </span>
            </li>
          ))}
        </ol>
      )}
    </DashboardPanel>
  );
}
