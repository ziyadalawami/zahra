import { ChevronRightIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { TextLink } from "@/components/layout/text-link";
import { Link } from "@/i18n/navigation";
import { env } from "@/lib/env";
import { formatDate, formatDeliveryDate } from "@/lib/locale-format";
import type { OrderListItem } from "@/lib/checkout/localize-order";
import { canRetryPayment } from "@/lib/payments/payment-rules";
import { OrderPhotos } from "./order-photos";
import { OrderStatusBadge } from "./order-status-badge";
import { PaymentStatusBadge } from "./payment-status-badge";

/** The rows a first screen can show; their photos load with the page. */
const FIRST_SCREEN_ROWS = 4;

/**
 * "My orders", newest first (specs/007-checkout FR-024a, 028 FR-017, boards `.ord`). Each row is one
 * link to the order: photos, number, dates, status and total. The payment shows only while something
 * is left to do: an unpaid card order still within its window gets a second line with its payment
 * status and "Pay now" (specs/015-card-payments FR-015); a link can't sit inside another link.
 */
export async function OrderList({ orders }: { orders: OrderListItem[] }) {
  const t = await getTranslations("orders");
  const tPayment = await getTranslations("orders.payment");
  const format = await getFormatter();
  const now = new Date();
  const payable = (order: OrderListItem) =>
    canRetryPayment(
      { status: order.status, paymentMethod: order.payment.method, paymentStatus: order.payment.status, paymentDeadline: order.payment.deadline },
      now,
    );
  return (
    <ul aria-label={t("listLabel")} data-slot="order-list" className="flex flex-col gap-3">
      {orders.map((order, index) => (
        <li key={order.orderNumber} className="panel transition-colors duration-150 hover:border-primary/50">
          <Link
            href={`/orders/${order.orderNumber}`}
            data-slot="order-card"
            className="relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-[14px] rounded-md p-5 text-foreground no-underline lg:grid-cols-[112px_minmax(0,1fr)_140px_110px] lg:items-center lg:gap-6 lg:px-6"
          >
            <OrderPhotos photos={order.photos} eager={index < FIRST_SCREEN_ROWS} />
            <span className="col-span-full flex flex-wrap items-center gap-x-5 gap-y-[6px] text-sm leading-[1.55] text-muted-foreground lg:col-auto lg:flex-col lg:flex-nowrap lg:items-start lg:gap-[2px]">
              <span className="font-display text-xl font-light tracking-[0.02em] text-foreground">
                {t.rich("number", {
                  orderNumber: order.displayNumber,
                  number: (chunks) => (
                    <bdi dir="ltr" className="tabular-nums">
                      {chunks}
                    </bdi>
                  ),
                })}
              </span>
              <span>{t("placedOn", { date: formatDate(format, order.placedAt, env.STORE_TIME_ZONE) })}</span>
              <span>{t("deliveryOn", { date: formatDeliveryDate(format, order.deliveryDate) })}</span>
            </span>
            <span className="self-center justify-self-start">
              <OrderStatusBadge status={order.status} />
            </span>
            <span className="flex items-center justify-end gap-3">
              <Price amountMinor={order.totalMinor} currency={order.currency} className="font-medium" />
              <ChevronRightIcon aria-hidden="true" strokeWidth={1.25} className="size-[18px] shrink-0 rtl:-scale-x-100" />
            </span>
            <PendingLinkIndicator />
          </Link>
          {payable(order) ? (
            <div
              data-slot="order-card-payment"
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border px-5 py-2 lg:px-6"
            >
              <PaymentStatusBadge method={order.payment.method} status={order.payment.status} />
              <TextLink kind="single" href={`/orders/${order.orderNumber}`} data-slot="order-pay-now">
                {tPayment("payNow")}
                <PendingLinkIndicator />
              </TextLink>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
