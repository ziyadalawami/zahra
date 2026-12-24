import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminPage } from "@/components/admin/admin-page";
import { ADMIN_COLUMNS } from "@/components/admin/admin-panel";
import { DashboardAttention } from "@/components/admin/dashboard/dashboard-attention";
import { DashboardOrdersChart } from "@/components/admin/dashboard/dashboard-orders-chart";
import { DashboardPeriodPicker, RANGE_LABEL_KEYS } from "@/components/admin/dashboard/dashboard-period-picker";
import { DashboardStatusCounts } from "@/components/admin/dashboard/dashboard-status-counts";
import { DashboardStockAlerts } from "@/components/admin/dashboard/dashboard-stock-alerts";
import { DashboardSummaryCards } from "@/components/admin/dashboard/dashboard-summary-cards";
import { DashboardTopProducts } from "@/components/admin/dashboard/dashboard-top-products";
import { resolveLocale } from "@/i18n/resolve-locale";
import { requireAdmin } from "@/lib/admin/access";
import { readAdminCounts } from "@/lib/admin/admin-counts";
import { dashboardQuerySchema, resolvePeriod } from "@/lib/admin/dashboard-period";
import {
  countNewCustomers,
  countOrdersByStatus,
  countOrdersPerDay,
  readSalesSummary,
  readStockAlerts,
  readTopProducts,
} from "@/lib/admin/dashboard-store";
import { greetingFor } from "@/lib/admin/greeting";
import { countRefundsNeeded } from "@/lib/admin/order-admin-store";
import { storeDateTime } from "@/lib/checkout/delivery-date";
import { env } from "@/lib/env";
import { formatCalendarDay, formatDeliveryDate } from "@/lib/locale-format";
import { sweepForAdminPage } from "@/lib/payments/payment-expiry";
import { buildPageMetadata } from "@/lib/page-metadata";
import { cn } from "@/lib/utils";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Reads the session on every request; never indexed (specs/008-admin-panel FR-006, research R16).
// The figures are read fresh on every load, never cached (specs/022-admin-dashboard FR-020).
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "admin" });
  return buildPageMetadata({
    title: t("nav.dashboard"),
    description: t("meta.description"),
    href: "/admin",
    noIndex: true,
  });
}

/**
 * The admin home is the store dashboard (specs/022-admin-dashboard FR-001; 029 board
 * `AdminDashboard`) for the period in the address, under a greeting by the store's time. What needs a
 * staff member now comes first.
 */
export default async function AdminHomePage({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const session = await requireAdmin(locale, "/admin");
  // Release lapsed card-order holds first, so no overdue order is counted (015 research R9, FR-020).
  await sweepForAdminPage();
  const t = await getTranslations({ locale, namespace: "admin" });
  const format = await getFormatter({ locale });

  const now = storeDateTime(new Date(), env.STORE_TIME_ZONE);
  const today = now.date;
  const { period, error, typed } = resolvePeriod(dashboardQuerySchema.parse(await searchParams), today);

  const [summary, newCustomers, days, topProducts, statusCounts, stock, refundsNeeded, { reviewsAwaiting }] =
    await Promise.all([
      readSalesSummary(period),
      countNewCustomers(period),
      countOrdersPerDay(period),
      readTopProducts(period, locale),
      countOrdersByStatus(period),
      readStockAlerts(locale),
      countRefundsNeeded(),
      readAdminCounts(),
    ]);

  const range = t(`dashboard.period.${RANGE_LABEL_KEYS[period.kind]}`);
  const periodLabel =
    period.from === period.to
      ? t("dashboard.periodLabelDay", {
          range,
          date: formatCalendarDay(format, period.from),
        })
      : t("dashboard.periodLabel", {
          range,
          from: formatCalendarDay(format, period.from),
          to: formatCalendarDay(format, period.to),
        });

  return (
    <AdminPage section="dashboard" userName={session.user.name}>
      <AdminHeading
        title={t.rich(`dashboard.greeting.${greetingFor(now.minute)}`, {
          name: session.user.name,
          em: (chunks) => (
            <em>
              <bdi>{chunks}</bdi>
            </em>
          ),
        })}
        line={t("dashboard.lead", { date: formatDeliveryDate(format, today) })}
      />
      <DashboardAttention outOfStock={stock.outOfStock} refundsNeeded={refundsNeeded} reviewsAwaiting={reviewsAwaiting} />
      <DashboardPeriodPicker period={period} error={error} typed={typed} today={today} />
      <p data-slot="dashboard-period-label" className="label-text mt-3 mb-4 text-muted-foreground">
        {periodLabel}
      </p>
      <DashboardSummaryCards summary={summary} newCustomers={newCustomers} />
      <div className={cn(ADMIN_COLUMNS, "mt-4")}>
        <DashboardOrdersChart days={days} />
        <DashboardTopProducts products={topProducts} />
        <DashboardStatusCounts counts={statusCounts} />
        <DashboardStockAlerts {...stock} />
      </div>
    </AdminPage>
  );
}
