import { getFormatter, getTranslations } from "next-intl/server";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Link } from "@/i18n/navigation";
import type { StatusCount } from "@/lib/admin/dashboard-rules";
import { formatCount } from "@/lib/locale-format";
import { DashboardPanel } from "./dashboard-panel";

/**
 * Orders placed in the period, per status (specs/022-admin-dashboard FR-015, 029 board
 * `AdminDashboard`). All five rows always show, so five zeros are this section's empty state
 * (FR-019). Each row opens the order list filtered by its status; the link's name is what it shows,
 * the status and its count (axe label-content-name-mismatch).
 */
export async function DashboardStatusCounts({ counts }: { counts: StatusCount[] }) {
  const t = await getTranslations("admin.dashboard.statusCounts");
  const format = await getFormatter();

  return (
    <DashboardPanel slot="dashboard-status-counts" title={t("title")} note={t("note")}>
      <ul className="mt-2">
        {counts.map(({ status, orders }) => (
          <li
            key={status}
            data-slot="dashboard-status-count"
            data-status={status}
            className="border-b border-pomegranate/10 last:border-b-0"
          >
            <Link
              href={{ pathname: "/admin/orders", query: { status } }}
              className="relative flex min-h-[50px] items-center justify-between gap-3 text-ink no-underline underline-offset-4 hover:underline"
            >
              <OrderStatusBadge status={status} />
              <span data-slot="dashboard-status-orders" className="font-medium tabular-nums">
                {formatCount(format, orders)}
              </span>
              <PendingLinkIndicator />
            </Link>
          </li>
        ))}
      </ul>
    </DashboardPanel>
  );
}
