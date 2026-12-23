import { getFormatter, getTranslations } from "next-intl/server";
import { PANEL } from "@/components/checkout/panel";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { TextLink } from "@/components/layout/text-link";
import type { PaymentNotice } from "@/app/[locale]/orders/[orderNumber]/actions";
import { formatDateTime, formatTime } from "@/lib/locale-format";
import type { OrderPaymentView } from "@/lib/checkout/localize-order";
import type { OrderStatusValue } from "@/lib/checkout/order-status";
import { env } from "@/lib/env";
import { formatStorePrice } from "@/lib/money";
import { canRetryPayment, minutesLeftToPay } from "@/lib/payments/payment-rules";
import { declineReasonKey } from "@/lib/payments/payment-signal";
import { cn } from "@/lib/utils";
import { PaymentStatusBadge } from "./payment-status-badge";
import { RetryPaymentForm, SwitchToCashForm } from "./payment-forms";

/**
 * The Payment section of the customer's order page (specs/015-card-payments contracts/ui.md
 * "Customer order page"): the method, its status, one line saying what is due, and, for an unpaid
 * card order still within its window, "Try paying again" and "Pay cash on delivery instead".
 * Times are computed on the server; there is no live countdown.
 */
export async function OrderPayment({
  orderNumber,
  status,
  payment,
  totalMinor,
  currency,
  recipientIsBuyer,
  notice,
  now = new Date(),
}: {
  orderNumber: string;
  status: OrderStatusValue;
  payment: OrderPaymentView;
  totalMinor: number;
  currency: string;
  recipientIsBuyer: boolean;
  notice: PaymentNotice | null;
  now?: Date;
}) {
  const t = await getTranslations("orders.payment");
  const tCheckout = await getTranslations("checkout.payment");
  const format = await getFormatter();
  const total = formatStorePrice(format, totalMinor, currency);
  // A coupon can bring the total to 0: nothing is due (specs/018-discount-coupons FR-017).
  const cashNote =
    totalMinor === 0
      ? tCheckout("nothingDue")
      : recipientIsBuyer
        ? tCheckout("buyerPays", { total })
        : tCheckout("recipientPays", { total });
  const isCard = payment.method === "CARD";
  const paidCard = isCard && payment.status === "PAID";
  const order = { status, paymentMethod: payment.method, paymentStatus: payment.status, paymentDeadline: payment.deadline };
  const payable = canRetryPayment(order, now);
  // "Check again" while the provider hasn't confirmed a payment the customer just made (research R6).
  const confirming = notice === "returned" && isCard && !paidCard && status === "PENDING";

  let line: string | null;
  if (paidCard && status === "CANCELLED") {
    // Refunds are made by hand (FR-018, FR-022).
    line =
      payment.refundState === "REFUNDED" && payment.refundedAt
        ? t("refundedOn", { date: formatDateTime(format, payment.refundedAt, env.STORE_TIME_ZONE) })
        : t("refundNote");
  } else if (paidCard) {
    line = t("paidOnline", { date: payment.paidAt ? formatDateTime(format, payment.paidAt, env.STORE_TIME_ZONE) : "" });
  } else if (isCard) {
    line =
      payable && payment.deadline
        ? t("payWithin", {
            minutes: minutesLeftToPay(payment.deadline, now),
            time: formatTime(format, payment.deadline, env.STORE_TIME_ZONE),
          })
        : null;
  } else {
    line = cashNote;
  }

  return (
    <section aria-labelledby="order-payment" data-slot="order-payment" className={cn(PANEL, "p-6 text-[15px]")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="order-payment" className="text-2xl leading-[1.2] text-foreground">
          {t("title")}
        </h2>
        <PaymentStatusBadge method={payment.method} status={payment.status} />
      </div>
      <p data-slot="payment-method" className="mt-[10px] text-foreground">
        {isCard ? t("method.card") : t("method.cashOnDelivery")}
      </p>
      {line ? (
        <p data-slot="payment-line" className="text-muted-foreground">
          {line}
        </p>
      ) : null}
      {isCard && payment.status === "FAILED" && !confirming ? (
        <p data-slot="payment-decline-reason" className="mt-2 text-foreground">
          {t(`declineReason.${declineReasonKey(payment.failureCode)}`)}
        </p>
      ) : null}
      {confirming ? (
        <p data-slot="payment-confirming" className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-foreground">
          <span>{t("confirming")}</span>
          <TextLink kind="single" href={{ pathname: `/orders/${orderNumber}`, query: { payment: "returned" } }}>
            {t("checkAgain")}
            <PendingLinkIndicator />
          </TextLink>
        </p>
      ) : null}
      {payable ? (
        <div data-slot="payment-actions" className="mt-5 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
          <RetryPaymentForm orderNumber={orderNumber} />
          <SwitchToCashForm orderNumber={orderNumber} cashNote={cashNote} />
        </div>
      ) : null}
    </section>
  );
}
