"use client";

import { ArrowRightIcon, BanknoteIcon, CreditCardIcon, LoaderCircleIcon, type LucideIcon } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { placeOrderAction } from "@/app/[locale]/checkout/actions";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ChoiceCard } from "@/components/ui/choice-card";
import { Link } from "@/i18n/navigation";
import { INITIAL_CHECKOUT_ACTION_STATE, type CheckoutActionState } from "@/lib/checkout/action-state";
import { useCheckoutFormErrorText } from "./field-parts";
import { SummaryTag } from "./summary-tag";
import { TWO_COLUMNS } from "./two-columns";

const FORM_ID = "place-order";

type PlaceOrderFormProps = {
  /** Notices and the delivery panel, over the payment choice. */
  delivery: ReactNode;
  /** The products, coupon and totals, in the tag over the button. The coupon has its own form. */
  summary: ReactNode;
  /** False while the chosen date or time can't be used: no payment choice and no button. */
  allowed: boolean;
  checkoutKey: string;
  /** JSON of the reviewed lines and total, built on the server (research R5). */
  reviewedLines: string;
  /** The cash confirmation text with the total already formatted. */
  confirmLabel: string;
  /** Who pays in cash and how much ("You pay {total} in cash…"), for the cash panel. */
  cashNote: string;
  /** "You'll pay {total} now on a secure payment page." (specs/015-card-payments FR-003). */
  cardNote: string;
  /** For a gift: "The recipient pays nothing on delivery." Null when the buyer is the recipient. */
  recipientPaysNothing: string | null;
  /**
   * The current delivery fee as text ("Free delivery" at 0), for the "fee changed" sentence: the
   * page refreshes after a change, so this is the new fee (specs/012-delivery-slots-fee FR-014).
   */
  deliveryFeeText: string;
  /**
   * Whether card payment can take this total (specs/018-discount-coupons FR-017, research R10).
   * When false, only cash on delivery is offered, with `cardUnavailableNote` saying why.
   */
  cardAllowed?: boolean;
  cardUnavailableNote?: string | null;
};

/**
 * Step 2 of checkout (specs/007-checkout FR-015a, FR-017–FR-021, contracts/ui-checkout.md
 * "PlaceOrderForm"; specs/027-cart-and-checkout research R12). It lays out both columns: the form
 * holds the payment choice and the cash box, and its button stands in the kraft tag, tied to it by
 * `form`. The button's words, the line under it and the box follow the choice with CSS `:has()` on
 * both columns, so the choice works before hydration and without JavaScript. The box must be ticked on every visit; the server checks it, so the error is
 * the same with or without JavaScript. The form sends only the checkout key
 * and the reviewed snapshot, which the server compares and never charges. When the summary
 * refreshes with a new total, the form remounts and the box is unticked again.
 */
export function PlaceOrderForm({
  delivery,
  summary,
  allowed,
  checkoutKey,
  reviewedLines,
  confirmLabel,
  cashNote,
  cardNote,
  recipientPaysNothing,
  deliveryFeeText,
  cardAllowed = true,
  cardUnavailableNote = null,
}: PlaceOrderFormProps) {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const format = useFormatter();
  const formErrorText = useCheckoutFormErrorText();
  const [state, formAction, pending] = useActionState<CheckoutActionState, FormData>(placeOrderAction, INITIAL_CHECKOUT_ACTION_STATE);
  const alertRef = useRef<HTMLDivElement>(null);
  // One submission at a time: a second one queued behind a redirecting action would hold the
  // navigation back. The server is idempotent either way (checkout key, FR-020).
  const inFlight = useRef(false);
  const formError = state.status === "error" ? state.formError : undefined;

  useEffect(() => {
    inFlight.current = false;
    if (state.status === "error") alertRef.current?.focus();
  }, [state]);

  const changes = state.status === "error" ? state.changes : undefined;
  const changeGroups = changes
    ? (["removed", "added", "quantityChanged", "priceChanged"] as const).filter((kind) => changes[kind].length > 0)
    : [];

  return (
    <div className={`${TWO_COLUMNS} group/payment`}>
      <div className="min-w-0">
        {delivery}
        {allowed ? (
          <form
            key={reviewedLines}
            id={FORM_ID}
            action={formAction}
            onSubmit={(event) => {
              if (inFlight.current) event.preventDefault();
              else inFlight.current = true;
            }}
            data-slot="place-order"
            className="mt-8"
          >
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="checkoutKey" value={checkoutKey} />
            <input type="hidden" name="reviewedLines" value={reviewedLines} />

            <h2 id="payment-heading" className="text-[30px] leading-[1.15] text-foreground">
              {t.rich("payment.methodLegend", { em: (chunks) => <em>{chunks}</em> })}
            </h2>
            {cardAllowed ? (
              <Alert still data-slot="payment-test-mode" className="mt-4 text-sm">
                <AlertDescription>{t("payment.testModeNotice")}</AlertDescription>
              </Alert>
            ) : (
              <p data-slot="payment-card-unavailable" className="mt-4 text-[15px] text-muted-foreground">
                {cardUnavailableNote}
              </p>
            )}
            {/* Card or cash on delivery (specs/015-card-payments FR-001–FR-003). */}
            <fieldset aria-labelledby="payment-heading" data-slot="payment-method" className="mt-4 flex min-w-0 flex-col gap-[10px]">
              {cardAllowed ? (
                <PaymentOption value="CARD" label={t("payment.card")} icon={CreditCardIcon} slot="payment-card-note">
                  {cardNote}
                  {recipientPaysNothing ? <> {recipientPaysNothing}</> : null}
                </PaymentOption>
              ) : null}
              <PaymentOption
                value="CASH_ON_DELIVERY"
                label={t("payment.cashOption")}
                icon={BanknoteIcon}
                slot="payment-cash-note"
                defaultChecked
              >
                {cashNote}
              </PaymentOption>
            </fieldset>

            {/* Closed while a card is chosen (globals.css, "Folds"). */}
            <div className="fold" data-rest="" data-long="">
              <div>
                <label data-slot="cod-confirm" className="mt-5 flex items-start gap-3 text-[15px] text-foreground">
                  <input
                    type="checkbox"
                    name="codConfirmed"
                    aria-required="true"
                    aria-describedby={formError === "confirmationRequired" ? "place-order-error" : undefined}
                    aria-invalid={formError === "confirmationRequired" ? true : undefined}
                    className="mt-px size-5 shrink-0 accent-primary"
                  />
                  <span>{confirmLabel}</span>
                </label>
              </div>
            </div>
          </form>
        ) : null}
      </div>

      <SummaryTag heading={t("cart.heading")} headingId="summary-products">
        {summary}
        {allowed ? (
          <>
          {formError ? (
            <Alert ref={alertRef} tabIndex={-1} role="alert" variant="destructive" id="place-order-error" data-slot="place-order-error" className="mt-5">
              <AlertTitle>{formErrorText(formError)}</AlertTitle>
              {formError === "cartChanged" ? (
                <AlertDescription className="flex flex-col gap-1">
                  {changeGroups.map((kind) => (
                    <p key={kind}>{t(`changed.${kind}`, { names: format.list(changes?.[kind] ?? [], { type: "conjunction" }) })}</p>
                  ))}
                  {changes?.feeChanged ? <p>{t("changed.fee", { fee: deliveryFeeText })}</p> : null}
                  {changes?.slotTimesChanged ? <p>{t("changed.slotTimes")}</p> : null}
                  {changes?.couponChanged ? (
                    <p data-slot="coupon-changed">{t(`errors.couponChanged.${changes.couponChanged}`)}</p>
                  ) : null}
                  <p>{t("changed.reviewAgain")}</p>
                </AlertDescription>
              ) : null}
              {formError === "deliveryDateUnavailable" ? (
                <AlertDescription>
                  <Link href="/checkout" className="relative font-medium">
                    {t("errors.chooseNewDate")}
                    <PendingLinkIndicator under />
                  </Link>
                </AlertDescription>
              ) : null}
              {formError === "pendingLimit" || formError === "dailyLimit" ? (
                <AlertDescription className="flex flex-wrap gap-x-6 gap-y-2">
                  <Link href="/orders" className="relative font-medium">
                    {t("limits.ordersLink")}
                    <PendingLinkIndicator under />
                  </Link>
                  <Link href="/contact" className="relative font-medium">
                    {t("limits.contactLink")}
                    <PendingLinkIndicator under />
                  </Link>
                </AlertDescription>
              ) : null}
            </Alert>
          ) : null}
            <Button
              type="submit"
              form={FORM_ID}
              full
              disabled={pending}
              aria-busy={pending}
              aria-describedby="place-order-note"
              data-slot="place-order-button"
              className="mt-5"
            >
              {pending ? (
                <>
                  <LoaderCircleIcon strokeWidth={1.25} className="animate-spin" aria-hidden="true" />
                  {t("placing")}
                </>
              ) : (
                <>
                  {/* The words follow the chosen method; the other one is display:none. */}
                  <span className="group-has-[[value=CARD]:checked]/payment:hidden">{t("placeOrder")}</span>
                  <span className="hidden group-has-[[value=CARD]:checked]/payment:inline">{t("placeOrderAndPay")}</span>
                  <ArrowRightIcon strokeWidth={1.5} className="size-[18px] rtl:-scale-x-100" aria-hidden="true" />
                </>
              )}
            </Button>
            <p id="place-order-note" data-slot="place-order-note" className="mt-3 text-center text-[13px] text-muted-foreground">
              <span className="group-has-[[value=CARD]:checked]/payment:hidden">{cashNote}</span>
              <span className="hidden group-has-[[value=CARD]:checked]/payment:inline">{cardNote}</span>
            </p>
          </>
        ) : null}
      </SummaryTag>
    </div>
  );
}

/** One payment choice: its name with an icon, then what is paid, when and by whom (FR-025). */
export function PaymentOption({
  value,
  label,
  icon: Icon,
  slot,
  defaultChecked,
  children,
}: {
  value: "CARD" | "CASH_ON_DELIVERY";
  label: string;
  icon: LucideIcon;
  /** `data-slot` of the line under the name. */
  slot: string;
  defaultChecked?: boolean;
  children: ReactNode;
}) {
  return (
    <ChoiceCard slot="payment-option" name="paymentMethod" value={value} defaultChecked={defaultChecked}>
      <span className="flex items-center gap-[10px] font-display text-[19px] leading-snug font-light">
        <Icon strokeWidth={1.25} className="size-[22px] shrink-0" aria-hidden="true" />
        {label}
      </span>
      <span data-slot={slot} className="mt-1 text-[15px] text-muted-foreground">
        {children}
      </span>
    </ChoiceCard>
  );
}
