import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { CheckoutCartList } from "@/components/checkout/checkout-cart-list";
import { CheckoutDetailsForm } from "@/components/checkout/checkout-details-form";
import { CheckoutEmpty } from "@/components/checkout/checkout-empty";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { CouponNotice } from "@/components/checkout/coupon-notice";
import { PageOpening } from "@/components/layout/page-opening";
import { OrderLimitNotice } from "@/components/checkout/order-limit-notice";
import type { PickerAddress } from "@/components/checkout/saved-address-picker";
import type { DeliveryDateOptions } from "@/components/checkout/delivery-date-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { redirect } from "@/i18n/navigation";
import { resolveLocale } from "@/i18n/resolve-locale";
import { addressFormValues } from "@/lib/account/address-rules";
import { listSavedAddresses } from "@/lib/account/address-store";
import { readProfile } from "@/lib/account/profile-store";
import { readCartRows } from "@/lib/cart/cart-store";
import { localizeCart } from "@/lib/cart/localize-cart";
import { requireCustomer } from "@/lib/checkout/access";
import { sweepOverduePayments } from "@/lib/payments/payment-expiry";
import { parseSlotNotice } from "@/lib/checkout/action-state";
import { parseCheckoutAddressParam, type CheckoutField } from "@/lib/checkout/checkout-schema";
import type { IsoDate } from "@/lib/checkout/delivery-date";
import { dayStatus, isTooLate, slotLastOrderMinute, slotParam, type DayStatus } from "@/lib/checkout/delivery-slots";
import { readDeliveryAvailability, type DeliveryAvailability } from "@/lib/checkout/delivery-store";
import { formatDeliveryDate, formatSlotTime } from "@/lib/locale-format";
import { orderTotals } from "@/lib/checkout/order-pricing";
import { orderLimitError } from "@/lib/checkout/order-rules";
import { chooseCheckoutAddress } from "@/lib/checkout/saved-address-choice";
import { readDraft, readOrderLimits } from "@/lib/checkout/order-store";
import { evaluateCouponById } from "@/lib/coupons/coupon-store";
import { env } from "@/lib/env";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// One customer's checkout: read on every request, never cached or indexed
// (specs/007-checkout contracts/routes.md "/checkout"). No loading.tsx (research R11).
export const dynamic = "force-dynamic";

/** The page while it can only say why checkout is closed. */
const NOTICE_ONLY = "page-wrap max-w-3xl pt-8 pb-24 lg:pt-12";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "checkout" });
  return buildPageMetadata({ title: t("title"), description: t("description"), href: "/checkout", noIndex: true });
}

export default async function CheckoutPage({ params, searchParams }: PageProps) {
  const locale = await resolveLocale(params);
  const session = await requireCustomer(locale, "/checkout", "checkout");
  const userId = session.user.id;
  // Release this customer's lapsed card orders before the limits and slots are read (015 R9).
  await sweepOverduePayments("render", { userId });
  const t = await getTranslations({ locale, namespace: "checkout" });
  const tDelivery = await getTranslations({ locale, namespace: "delivery" });
  const format = await getFormatter({ locale });
  const query = await searchParams;
  // "Place order" found the slot gone (specs/012-delivery-slots-fee research R5).
  const slotNotice = parseSlotNotice(query.notice);

  const cart = localizeCart(await readCartRows({ kind: "user", userId }), locale);
  // A short or sold-out line is fixed on the cart page first (specs/011-product-inventory FR-012).
  if (cart.needsAttention) {
    return redirect({ href: "/cart", locale });
  }
  const delivery = await readDeliveryAvailability({ now: new Date() });
  const { window } = delivery;
  const unavailableDays = unavailableDaysOf(delivery);
  const anyDateAvailable = Object.keys(delivery.availability).some((date) => !unavailableDays[date as IsoDate]);

  let content: React.ReactNode;
  if (cart.lines.length === 0) {
    content = <CheckoutEmpty />;
  } else {
    const limit = orderLimitError(await readOrderLimits(userId, window.today));
    if (limit) {
      content = (
        <div className={NOTICE_ONLY}>
          <OrderLimitNotice kind={limit} />
        </div>
      );
    } else if (!anyDateAvailable) {
      // Every slot is off or full on every date (spec Edge Cases).
      content = (
        <div className={NOTICE_ONLY}>
          <Alert role="status" data-slot="delivery-unavailable">
            <AlertDescription>{t("slot.unavailableEverywhere")}</AlertDescription>
          </Alert>
        </div>
      );
    } else {
      const [draft, addresses, profile] = await Promise.all([
        readDraft(userId),
        listSavedAddresses(userId),
        readProfile(userId),
      ]);
      const draftValues: Partial<Record<CheckoutField, string>> | null = draft
        ? {
            recipientName: draft.recipientName,
            recipientPhone: draft.recipientPhone,
            recipientIsBuyer: draft.recipientIsBuyer ? "on" : "",
            addressStreet: draft.addressStreet,
            addressArea: draft.addressArea,
            addressCity: draft.addressCity,
            addressNotes: draft.addressNotes ?? "",
            deliveryDate: draft.deliveryDate,
            deliverySlot: draft.deliverySlot ? slotParam(draft.deliverySlot) : "",
            giftMessage: draft.giftMessage ?? "",
          }
        : null;
      // Saved addresses (specs/009-user-profile US3, research R6).
      const choice = chooseCheckoutAddress({
        param: parseCheckoutAddressParam(query.address),
        draft: draftValues,
        addresses,
      });
      const pickerAddresses: PickerAddress[] = addresses.map((address) => ({
        id: address.id,
        name: address.label ?? address.recipientName,
        summary: t("savedAddresses.summary", {
          recipient: address.recipientName,
          street: address.addressStreet,
          area: address.addressArea,
          city: address.addressCity,
        }),
        isDefault: address.isDefault,
        values: addressFormValues(address),
      }));
      // Today's last booking time per open slot, or that same-day delivery has closed (FR-003b).
      const openToday = delivery.config.slots.filter((slot) => slot.enabled && !isTooLate(slot, window.today, delivery.storeNow));
      const hint =
        openToday.length > 0
          ? t("date.hintToday", {
              list: format.list(
                openToday.map((slot) =>
                  t("date.hintTodaySlot", {
                    time: formatSlotTime(format, slotLastOrderMinute(slot)),
                    slot: tDelivery(`slots.${slotParam(slot.key)}`),
                  }),
                ),
                { type: "disjunction" },
              ),
            })
          : t("date.hintClosed");
      const dateOptions: DeliveryDateOptions = {
        today: window.today,
        min: window.earliest,
        max: window.latest,
        unavailableDays,
        hint,
      };
      // A coupon saved on the draft, checked again on every render (specs/027-cart-and-checkout R8).
      const evaluated = draft?.couponId
        ? await evaluateCouponById({ couponId: draft.couponId, userId, subtotalMinor: cart.totalMinor, now: new Date() })
        : null;
      const evaluation = evaluated?.evaluation ?? null;
      const applied =
        evaluated?.coupon && evaluation?.ok ? { code: evaluated.coupon.code, amountMinor: evaluation.discountMinor } : null;
      const refused = evaluated?.coupon && evaluation && !evaluation.ok ? { code: evaluated.coupon.code, ...evaluation } : null;
      content = (
        <CheckoutDetailsForm
          defaults={choice.defaults}
          accountName={session.user.name}
          accountPhone={profile.phone}
          addresses={pickerAddresses}
          selectedAddress={choice.selected}
          dateRange={{
            earliest: formatDeliveryDate(format, window.earliest),
            latest: formatDeliveryDate(format, window.latest),
          }}
          date={dateOptions}
          slots={delivery.config.slots.map(({ key, startMinute, endMinute, enabled }) => ({ key, startMinute, endMinute, enabled }))}
          availability={delivery.availability}
          currency={env.STORE_CURRENCY}
          coupon={{
            applied,
            carried: false,
            removable: refused?.code ?? null,
            totals: orderTotals({
              lines: cart.lines,
              deliveryFeeMinor: delivery.config.feeMinor,
              discountMinor: applied?.amountMinor ?? 0,
            }),
            notice: null,
            refusal: null,
          }}
          couponNotice={
            refused ? (
              <CouponNotice
                code={refused.code}
                reason={refused.reason}
                minimumMinor={refused.minimumMinor}
                shortfallMinor={refused.shortfallMinor}
                currency={env.STORE_CURRENCY}
              />
            ) : null
          }
          products={<CheckoutCartList cart={cart} />}
          notice={
            slotNotice ? (
              <Alert role="alert" variant="destructive" data-slot="slot-notice" className="mb-8">
                <AlertDescription>{t(`slot.notice.${slotNotice}`)}</AlertDescription>
              </Alert>
            ) : null
          }
        />
      );
    }
  }

  return (
    <>
      <PageOpening id="checkout-title" title={t.rich("detailsHeading", { em: (chunks) => <em>{chunks}</em> })}>
        {cart.lines.length > 0 ? <CheckoutSteps current="details" /> : null}
      </PageOpening>
      {content}
    </>
  );
}

/** Dates in the window with no slot to book, and why (FR-006). */
function unavailableDaysOf({ availability }: DeliveryAvailability): Partial<Record<IsoDate, Exclude<DayStatus, "available">>> {
  const days: Partial<Record<IsoDate, Exclude<DayStatus, "available">>> = {};
  for (const [date, statuses] of Object.entries(availability)) {
    const status = dayStatus(Object.values(statuses));
    if (status !== "available") days[date as IsoDate] = status;
  }
  return days;
}
