import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AdminOrderDetail } from "@/components/admin/admin-order-detail";
import { AdminPage } from "@/components/admin/admin-page";
import { AdminPaymentLabel } from "@/components/admin/admin-payment-label";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { resolveLocale } from "@/i18n/resolve-locale";
import { requireAdmin } from "@/lib/admin/access";
import { readAdminOrder } from "@/lib/admin/order-admin-store";
import { orderHistory } from "@/lib/admin/order-history";
import { localizeOrder } from "@/lib/checkout/localize-order";
import { formatOrderNumber, parseOrderNumberParam } from "@/lib/checkout/order-rules";
import { env } from "@/lib/env";
import { formatDateTime } from "@/lib/locale-format";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = { params: Promise<{ locale: string; orderNumber: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { orderNumber } = await params;
  const parsed = parseOrderNumberParam(orderNumber);
  const t = await getTranslations({ locale, namespace: "admin.orders" });
  return buildPageMetadata({
    title: t("detail.title", { number: parsed ? formatOrderNumber(parsed) : "" }),
    description: t("description"),
    href: `/admin/orders/${parsed ?? "unknown"}`,
    noIndex: true,
  });
}

/** One order with its details, status form and history (specs/008-admin-panel US2-4–US2-7). */
export default async function AdminOrderPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { orderNumber } = await params;
  const parsed = parseOrderNumberParam(orderNumber);
  const session = await requireAdmin(locale, parsed ? `/admin/orders/${parsed}` : "/admin/orders");
  if (!parsed) notFound();
  const row = await readAdminOrder(parsed);
  if (!row) notFound();

  const t = await getTranslations({ locale, namespace: "admin.orders" });
  const format = await getFormatter({ locale });
  const order = localizeOrder(row, locale);

  return (
    <AdminPage section="orders" userName={session.user.name}>
      <AdminHeading
        back={{ href: "/admin/orders", label: t("detail.backToList") }}
        title={t.rich("detail.heading", {
          number: order.displayNumber,
          em: (chunks) => (
            <em>
              <bdi dir="ltr" className="whitespace-nowrap tabular-nums">
                {chunks}
              </bdi>
            </em>
          ),
        })}
        line={t("detail.placedOn", { date: formatDateTime(format, order.placedAt, env.STORE_TIME_ZONE) })}
        labels={
          <>
            <span data-slot="admin-order-status" className="contents">
              <OrderStatusBadge status={order.status} />
            </span>
            <AdminPaymentLabel order={row} />
          </>
        }
      />
      <AdminOrderDetail
        orderId={row.id}
        order={order}
        attempts={row.paymentAttempts}
        customer={row.user}
        history={orderHistory({
          placedAt: row.placedAt,
          paidAt: row.paidAt,
          paymentMethod: row.paymentMethod,
          changes: row.statusChanges.map((change) => ({
            id: change.id,
            fromStatus: change.fromStatus,
            toStatus: change.toStatus,
            changedAt: change.changedAt,
            actor: change.actor,
            adminName: change.changedBy?.name ?? null,
          })),
        })}
        statusForm={
          <OrderStatusForm
            orderId={row.id}
            orderNumber={row.orderNumber}
            displayNumber={order.displayNumber}
            status={row.status}
          />
        }
      />
    </AdminPage>
  );
}
