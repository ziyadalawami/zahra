import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { formatStorePrice } from "@/lib/money";
import { KraftTag } from "@/components/catalog/kraft-tag";
import { Price } from "@/components/catalog/price";
import { DeliveryGift, DeliveryWhen, DeliveryWho } from "@/components/checkout/delivery-parts";
import { SummaryTag } from "@/components/checkout/summary-tag";
import { ButtonLink } from "@/components/layout/button-link";
import { PageOpening } from "@/components/layout/page-opening";
import { TextLink } from "@/components/layout/text-link";
import { DeliveryCharges } from "@/components/checkout/delivery-charges";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { CancelOrderNotice, PaymentNotice } from "@/app/[locale]/orders/[orderNumber]/actions";
import type { SlotParam } from "@/lib/checkout/delivery-slots";
import { formatDeliveryDate, formatSlotRange } from "@/lib/locale-format";
import type { OrderOpening } from "@/lib/checkout/order-opening";
import type { OrderView } from "@/lib/checkout/localize-order";
import { canCustomerCancel, orderStatusKey, type OrderTimeline as OrderTimelineView } from "@/lib/checkout/order-status";
import { CancelOrderForm } from "./cancel-order-form";
import { OrderPayment } from "./order-payment";
import { OrderStatusBadge } from "./order-status-badge";
import { OrderTimeline } from "./order-timeline";
import { OrderLineReviewLink } from "@/components/reviews/order-line-review-link";
import type { ReviewStatusValue } from "@/lib/reviews/review-status";
import { cn } from "@/lib/utils";

const PANEL = "rounded-md border border-pomegranate/10 bg-card";
const VALUE = "mt-1 text-lg";

/**
 * One order, read-only (specs/007-checkout FR-022–FR-024, contracts/ui-checkout.md
 * "OrderConfirmation"). Names and prices are the copies saved with the order, so later catalog
 * changes never alter it (FR-027). One design serves every visit (specs/027-cart-and-checkout
 * FR-029–FR-032): only the opening differs right after placing.
 */
export async function OrderConfirmation({
  order,
  opening,
  timeline,
  notice,
  paymentNotice = null,
  reviewStatuses = null,
}: {
  order: OrderView;
  /** Thanks right after placing or paying, or the order's name and status (`orderOpening`). */
  opening: OrderOpening;
  /** The customer's status timeline (specs/013-order-tracking-cancel FR-006). */
  timeline: OrderTimelineView;
  /** The answer to a cancellation, from `?notice=` (contracts/routes-and-actions.md). */
  notice: CancelOrderNotice | null;
  /** The answer from the payment page or a payment action, from `?payment=` (015 contracts/payments.md). */
  paymentNotice?: PaymentNotice | null;
  /**
   * Delivered orders only: the customer's review status per product id, for the review links
   * (specs/017-product-reviews FR-025); null hides them.
   */
  reviewStatuses?: ReadonlyMap<string, ReviewStatusValue> | null;
}) {
  const t = await getTranslations("orders.confirmation");
  const tLine = await getTranslations("orders.line");
  const tTimeline = await getTranslations("orders.timeline");
  const tCancel = await getTranslations("orders.cancel");
  const tNotice = await getTranslations("orders.notice");
  const tStatus = await getTranslations("orders.status");
  const tDelivery = await getTranslations("delivery");
  const tPaymentNotice = await getTranslations("orders.payment.notice");
  const format = await getFormatter();
  const total = formatStorePrice(format, order.totalMinor, order.currency);
  const slotText = order.slot
    ? tDelivery("slotWithTime", {
        name: tDelivery(`slots.${order.slot.key.toLowerCase() as SlotParam}`),
        range: tDelivery("timeRange", formatSlotRange(format, order.slot.startMinute, order.slot.endMinute)),
      })
    : null;
  const tooLate =
    order.status === "PREPARING" ? tCancel("tooLatePreparing") : order.status === "OUT_FOR_DELIVERY" ? tCancel("tooLateOnTheWay") : null;

  // `returned` speaks only once the payment is confirmed; until then OrderPayment says "confirming".
  const paidNow = order.payment.status === "PAID";
  const paymentNoticeText =
    paymentNotice === null || (paymentNotice === "returned" && !paidNow)
      ? null
      : paymentNotice === "returned"
        ? tPaymentNotice("returnedPaid")
        : paymentNotice === "switchedToCash"
          ? tPaymentNotice("switchedToCash", { total })
          : tPaymentNotice(paymentNotice);
  const paymentNoticeVariant =
    paymentNotice === "returned" || paymentNotice === "switchedToCash" || paymentNotice === "alreadyPaid"
      ? "success"
      : paymentNotice === "expired"
        ? "default"
        : "warning";

  const thanks = paymentNotice === "returned" && paidNow;
  const products = (
    <ul className="mt-[10px]">
      {order.lines.map((line, index) => (
        <li
          key={index}
          data-slot="order-line"
          className="flex items-center gap-[14px] border-b border-pomegranate/10 py-3"
        >
          <span className="relative h-[55px] w-11 shrink-0 overflow-hidden rounded-[6px] bg-photo-ground">
            {line.mainImage ? (
              <Image src={line.mainImage.path} alt={line.mainImage.alt} fill sizes="44px" className="object-cover" />
            ) : null}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-display text-[17px] leading-snug font-light break-words text-foreground">{line.name}</span>
            <span className="flex flex-wrap gap-x-3 text-[13px] text-muted-foreground">
              <span>{tLine("quantity", { count: line.quantity })}</span>
              {line.quantity > 1 ? <Price amountMinor={line.unitPriceMinor} currency={order.currency} /> : null}
            </span>
            {reviewStatuses && line.product ? (
              <OrderLineReviewLink
                productSlug={line.product.slug}
                productName={line.name}
                status={reviewStatuses.get(line.product.id) ?? null}
              />
            ) : null}
          </span>
          <Price amountMinor={line.lineTotalMinor} currency={order.currency} className="text-foreground" />
        </li>
      ))}
    </ul>
  );

  return (
    <div data-slot="order-confirmation" data-placed={opening === "placed" ? "" : undefined}>
      <PageOpening
        id="order-title"
        title={
          opening === "placed"
            ? t.rich("placedTitle", { em: (chunks) => <em>{chunks}</em> })
            : t.rich("heading", {
                number: order.displayNumber,
                em: (chunks) => (
                  <em>
                    <bdi dir="ltr" className="whitespace-nowrap">
                      {chunks}
                    </bdi>
                  </em>
                ),
              })
        }
        above={
          thanks ? (
            <div className="mb-5 w-fit max-w-full">
              <Alert
                role="status"
                data-slot="payment-notice"
                data-notice={paymentNotice}
                variant="success"
                className="px-3 py-2 text-sm text-success"
              >
                <AlertDescription>{paymentNoticeText}</AlertDescription>
              </Alert>
            </div>
          ) : null
        }
        mediaAlign="tag"
        media={
          <div data-slot="order-tag" className="min-w-0">
            <KraftTag size="large" className="max-w-full">
              <span className="text-[13px]">{t("number")}</span>
              <span
                data-slot="order-number"
                dir="ltr"
                className="font-display text-[30px] leading-tight font-normal tracking-[0.04em] tabular-nums rtl:text-end"
              >
                {order.displayNumber}
              </span>
            </KraftTag>
          </div>
        }
      >
        {opening === "placed" ? (
          <p className="type-lead mt-[14px] max-w-[480px] text-paper/80">{t("placedLead")}</p>
        ) : (
          <p className="mt-4">
            <span className="sr-only">{t("status")} </span>
            <OrderStatusBadge status={order.status} />
          </p>
        )}
      </PageOpening>

      <div className="page-wrap flex flex-col gap-6 pt-12">
        {notice ? (
          <Alert
            role="status"
            data-slot="order-notice"
            data-notice={notice}
            variant={notice === "cancelled" ? "success" : notice === "notCancellable" ? "warning" : "default"}
          >
            <AlertDescription>
              {notice === "notCancellable"
                ? tNotice("notCancellable", { status: tStatus(orderStatusKey(order.status)) })
                : tNotice(notice)}
            </AlertDescription>
          </Alert>
        ) : null}
        {paymentNoticeText && !thanks ? (
          <Alert role="status" data-slot="payment-notice" data-notice={paymentNotice} variant={paymentNoticeVariant}>
            <AlertDescription>{paymentNoticeText}</AlertDescription>
          </Alert>
        ) : null}
        <section aria-labelledby="order-progress" data-slot="order-progress" className={cn(PANEL, "px-6 py-7")}>
          <h2 id="order-progress" className="sr-only">
            {tTimeline("heading")}
          </h2>
          <OrderTimeline
            timeline={timeline}
            placed={opening === "placed"}
            expected={{ date: formatDeliveryDate(format, order.deliveryDate), slot: slotText }}
          />
        </section>
      </div>

      <div className="page-wrap flex flex-col gap-6 pt-8 pb-24 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-12">
        <div className="flex min-w-0 flex-col gap-4">
          <section aria-labelledby="order-delivery" className={cn(PANEL, "p-6")}>
            <h2 id="order-delivery" className="text-2xl leading-[1.2] text-foreground">
              {t("delivery")}
            </h2>
            <div className="mt-[14px] grid gap-4 lg:grid-cols-2">
              <DeliveryWhen
                date={order.deliveryDate}
                slotView={order.slot}
                slot="order-delivery-date"
                nameClassName={VALUE}
              />
              <DeliveryWho
                recipientName={order.recipientName}
                recipientPhone={order.recipientPhone}
                street={order.address.street}
                area={order.address.area}
                city={order.address.city}
                notes={order.address.notes}
                slot="order-address"
                nameClassName={VALUE}
              />
            </div>
            <DeliveryGift message={order.giftMessage} slot="order-gift" />
          </section>

          {/* The cash sentence only for cash orders; a paid card order owes nothing (015 FR-010). */}
          <OrderPayment
            orderNumber={order.orderNumber}
            status={order.status}
            payment={order.payment}
            totalMinor={order.totalMinor}
            currency={order.currency}
            recipientIsBuyer={order.recipientIsBuyer}
            notice={paymentNotice}
          />

          {canCustomerCancel(order.status) ? (
            <section aria-labelledby="order-cancel" className="py-2">
              <h2 id="order-cancel" className="sr-only">
                {tCancel("button")}
              </h2>
              <CancelOrderForm
                orderNumber={order.orderNumber}
                displayNumber={order.displayNumber}
                deliveryDate={formatDeliveryDate(format, order.deliveryDate)}
                slot={slotText}
                paid={order.payment.method === "CARD" && paidNow}
              />
            </section>
          ) : null}
          {tooLate ? (
            <p data-slot="order-cancel-too-late" className="py-2 text-[15px] text-muted-foreground">
              {tooLate}{" "}
              <TextLink kind="inline" href="/contact">
                {tCancel("contactLink")}
              </TextLink>
            </p>
          ) : null}
        </div>

        <SummaryTag heading={t("products")} headingId="order-products">
          {products}
          {/* The stored amounts, never recalculated (012 FR-013, FR-015). */}
          <DeliveryCharges
            totals={order}
            discount={order.discount}
            currency={order.currency}
            totalSlot="order-total"
            className="mt-[10px]"
          />
          <div className="mt-5 grid gap-[10px]">
            <ButtonLink href="/orders" arrow={false} className="w-full">
              {t("myOrders")}
            </ButtonLink>
            <ButtonLink href="/shop" arrow={false} variant="outline" className="w-full border-muted-foreground bg-transparent">
              {t("backToShop")}
            </ButtonLink>
          </div>
        </SummaryTag>
      </div>
    </div>
  );
}
