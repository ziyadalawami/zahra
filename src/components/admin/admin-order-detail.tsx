import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { DeliveryCharges } from "@/components/checkout/delivery-charges";
import { DeliverySlotText } from "@/components/orders/delivery-slot-text";
import { OrderLines } from "@/components/orders/order-lines";
import type { OrderHistoryEntry } from "@/lib/admin/order-history";
import type { OrderView } from "@/lib/checkout/localize-order";
import { orderStatusKey, type OrderStatusValue } from "@/lib/checkout/order-status";
import { env } from "@/lib/env";
import { formatDateTime, formatDeliveryDate } from "@/lib/locale-format";
import { AdminDetails } from "./admin-details";
import { AdminHistory } from "./admin-history";
import { AdminOrderPayment, type AdminPaymentAttempt } from "./admin-order-payment";
import { AdminPanel } from "./admin-panel";
import { AdminTableLink } from "./admin-table-link";

type AdminOrderDetailProps = {
  orderId: string;
  order: OrderView;
  /** Every payment attempt, newest first (specs/015-card-payments FR-023). */
  attempts: readonly AdminPaymentAttempt[];
  customer: { id: string; name: string; email: string };
  /** From `orderHistory`: placed, paid by card, then every change. */
  history: readonly OrderHistoryEntry[];
  /** "Change the status", first on the page. */
  statusForm: ReactNode;
};

/**
 * Everything stored with an order, the account that placed it and its history (specs/008-admin-panel
 * FR-019, FR-022; 029 FR-026 to FR-028, board `AdminOrder`). Names and prices are the copies saved
 * when it was ordered, so a deleted or edited product never changes them (007 FR-027). Apart from
 * its status and refund, an order can't be edited (FR-021).
 */
export async function AdminOrderDetail({ orderId, order, attempts, customer, history, statusForm }: AdminOrderDetailProps) {
  const t = await getTranslations("admin.orders");
  const tOrder = await getTranslations("orders.confirmation");
  const format = await getFormatter();
  const statusName = (status: OrderStatusValue) => t(`status.${orderStatusKey(status)}`);

  const entryTitle = (entry: OrderHistoryEntry) => {
    if (entry.kind === "placed") return t("detail.historyPlaced");
    if (entry.kind === "paid") return t("detail.historyPaid");
    return t("detail.historyEntry", { from: statusName(entry.fromStatus), to: statusName(entry.toStatus) });
  };
  /** STAFF changes show the admin's name, CUSTOMER ones "by the customer" (specs/013 FR-011), SYSTEM
   *  ones "automatically: not paid in time" (specs/015-card-payments). */
  const entryBy = (entry: OrderHistoryEntry) => {
    if (entry.kind === "placed") return t("detail.changedByCustomer");
    if (entry.kind === "paid") return null;
    if (entry.actor === "CUSTOMER") return t("detail.changedByCustomer");
    if (entry.actor === "SYSTEM") return t("detail.changedBySystem");
    return entry.adminName ? t("detail.changedBy", { name: entry.adminName }) : t("detail.changedByUnknown");
  };

  return (
    <div data-slot="admin-order-detail" className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-5">
      <div className="flex min-w-0 flex-col gap-4">
        {statusForm}
        <AdminPanel id="admin-order-products" title={tOrder("products")}>
          <OrderLines order={order} />
          <DeliveryCharges
            totals={order}
            discount={order.discount}
            currency={order.currency}
            totalSlot="order-total"
            className="border-t border-pomegranate/[.14] pt-3"
          />
        </AdminPanel>
        <AdminPanel id="admin-order-history" title={t("detail.history")}>
          <AdminHistory
            slot="admin-order-history"
            items={history.map((entry) => ({
              id: entry.id,
              at: entry.at,
              time: formatDateTime(format, entry.at, env.STORE_TIME_ZONE),
              title: entryTitle(entry),
              by: entryBy(entry),
            }))}
          />
        </AdminPanel>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <AdminPanel id="admin-order-delivery" title={t("detail.delivery")}>
          <AdminDetails>
            <dt>{t("detail.deliveryDay")}</dt>
            <dd data-slot="order-delivery-date">{formatDeliveryDate(format, order.deliveryDate)}</dd>
            {order.slot ? (
              <>
                <dt>{t("detail.deliveryTime")}</dt>
                <dd data-slot="order-delivery-time">
                  <DeliverySlotText slot={order.slot} />
                </dd>
              </>
            ) : null}
            <dt>{t("columns.recipient")}</dt>
            <dd>
              <bdi>{order.recipientName}</bdi>
            </dd>
            <dt>{t("detail.phone")}</dt>
            <dd className="tabular-nums">
              <bdi dir="ltr">{order.recipientPhone}</bdi>
            </dd>
            <dt>{t("detail.address")}</dt>
            <dd>
              <address className="flex flex-col items-start not-italic">
                <bdi>{order.address.street}</bdi>
                <bdi>{order.address.area}</bdi>
                <bdi>{order.address.city}</bdi>
              </address>
            </dd>
            {order.address.notes ? (
              <>
                <dt>{t("detail.notes")}</dt>
                <dd className="whitespace-pre-line">
                  <bdi>{order.address.notes}</bdi>
                </dd>
              </>
            ) : null}
          </AdminDetails>
          {order.giftMessage ? (
            <div data-slot="admin-order-gift" className="rounded-md bg-kraft-light p-4">
              <h3 className="label-text text-warning">{tOrder("giftMessage")}</h3>
              <p dir="auto" className="mt-[6px] font-display text-lg leading-[1.4] font-light break-words whitespace-pre-line text-ink">
                {order.giftMessage}
              </p>
            </div>
          ) : null}
        </AdminPanel>

        <AdminPanel id="admin-order-customer" title={t("detail.customer")}>
          <AdminDetails>
            <dt>{t("detail.customerName")}</dt>
            <dd>
              {/* The account's customer page (specs/019-admin-customers-formatting FR-013). */}
              <AdminTableLink
                href={`/admin/customers/${customer.id}`}
                label={t("detail.viewCustomer", { name: customer.name })}
                className="underline decoration-ink/35 decoration-1"
              >
                <bdi>{customer.name}</bdi>
              </AdminTableLink>
            </dd>
            <dt>{t("detail.customerEmail")}</dt>
            <dd>
              <bdi dir="ltr" className="break-all">
                {customer.email}
              </bdi>
            </dd>
          </AdminDetails>
        </AdminPanel>

        <AdminOrderPayment
          orderId={orderId}
          orderNumber={order.orderNumber}
          payment={order.payment}
          attempts={attempts}
          totalMinor={order.totalMinor}
          currency={order.currency}
        />
      </div>
    </div>
  );
}
