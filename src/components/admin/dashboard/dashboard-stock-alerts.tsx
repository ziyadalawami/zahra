import { getTranslations } from "next-intl/server";
import { ProductThumb } from "@/components/catalog/product-thumb";
import { ButtonLink } from "@/components/layout/button-link";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { TextLink } from "@/components/layout/text-link";
import type { StockAlerts } from "@/lib/admin/dashboard-store";
import { cn } from "@/lib/utils";
import { DASHBOARD_ROW_CLASSES, DashboardPanel } from "./dashboard-panel";

/**
 * Stock that needs attention right now, whatever the period (specs/022-admin-dashboard FR-016, 029
 * board `AdminDashboard`). Its two totals, which the board leaves out, are the way to the full
 * lists: the product list filters one level at a time, and only 10 products show here.
 */
export async function DashboardStockAlerts({ alerts, outOfStock, lowStock }: StockAlerts) {
  const t = await getTranslations("admin.dashboard.stock");
  const tTotals = await getTranslations("admin.home.stock");
  const tCommon = await getTranslations("admin.common");

  return (
    <DashboardPanel slot="admin-stock-panel" title={t("title")} note={t("note")}>
      {outOfStock + lowStock > 0 ? (
        <>
          <ul className="mt-2">
            {alerts.map((alert) => (
              <li
                key={alert.productId}
                data-slot="dashboard-stock-alert"
                data-product-id={alert.productId}
                className={DASHBOARD_ROW_CLASSES}
              >
                <ProductThumb image={alert.photo ? { path: alert.photo, alt: "" } : null} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium break-words text-ink">{alert.name}</span>
                  <span className={cn("label-text tabular-nums", alert.stock === 0 ? "text-secondary-foreground" : "text-warning")}>
                    {t("stockCount", { count: alert.stock })}
                  </span>
                </span>
                <ButtonLink
                  href={`/admin/products/${alert.productId}`}
                  variant="outline"
                  size="sm"
                  arrow={false}
                  label={tCommon("editNamed", { name: alert.name })}
                >
                  {tCommon("edit")}
                </ButtonLink>
              </li>
            ))}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-[15px] font-medium">
            <li>
              <TextLink kind="inline" href="/admin/products?stock=out" data-slot="admin-stock-out">
                {tTotals("outOfStock", { count: outOfStock })}
                <PendingLinkIndicator />
              </TextLink>
            </li>
            <li>
              <TextLink kind="inline" href="/admin/products?stock=low" data-slot="admin-stock-low">
                {tTotals("lowStock", { count: lowStock })}
                <PendingLinkIndicator />
              </TextLink>
            </li>
          </ul>
        </>
      ) : (
        <p data-slot="dashboard-stock-empty" className="mt-4 text-muted-foreground">
          {t("empty")}
        </p>
      )}
    </DashboardPanel>
  );
}
