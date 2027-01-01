"use client";

import { ArrowRightIcon, LoaderCircleIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { saveCheckoutDetailsAction } from "@/app/[locale]/checkout/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Fold, UnfoldScope } from "@/components/ui/unfold";
import { TextAreaField, TextField } from "./address-fields";
import { CouponFields } from "./coupon-fields";
import { CouponNotice } from "./coupon-notice";
import { DeliveryCharges } from "./delivery-charges";
import { DeliveryDateField, type DeliveryDateOptions } from "./delivery-date-field";
import { DeliverySlotField, type SlotOption } from "./delivery-slot-field";
import { useCheckoutFormErrorText, type FieldState } from "./field-parts";
import { FormSection } from "./form-section";
import { GiftMessageField } from "./gift-message-field";
import { SavedAddressPicker, type PickerAddress } from "./saved-address-picker";
import { SummaryTag } from "./summary-tag";
import { TWO_COLUMNS } from "./two-columns";
import {
  INITIAL_CHECKOUT_ACTION_STATE,
  type CheckoutActionState,
  type CheckoutCouponState,
  type CheckoutFormValueKey,
} from "@/lib/checkout/action-state";
import {
  ADDRESS_AREA_MAX,
  ADDRESS_CITY_MAX,
  ADDRESS_NOTES_MAX,
  ADDRESS_STREET_MAX,
  GIFT_MESSAGE_MAX,
  RECIPIENT_NAME_MAX,
} from "@/lib/checkout/field-limits";
import {
  DELIVERY_ADDRESS_FIELDS,
  type CheckoutErrorKey,
  type CheckoutField,
} from "@/lib/checkout/checkout-schema";
import { cn } from "@/lib/utils";
import type { AvailabilityMap } from "@/lib/checkout/delivery-slots";

const MAX_LENGTH: Partial<Record<CheckoutField, number>> = {
  recipientName: RECIPIENT_NAME_MAX,
  addressStreet: ADDRESS_STREET_MAX,
  addressArea: ADDRESS_AREA_MAX,
  addressCity: ADDRESS_CITY_MAX,
  addressNotes: ADDRESS_NOTES_MAX,
  giftMessage: GIFT_MESSAGE_MAX,
};

/** Focus order for the first invalid field (FR-009). */
const FIELD_ORDER: CheckoutField[] = [
  "recipientName",
  "recipientPhone",
  "addressStreet",
  "addressArea",
  "addressCity",
  "addressNotes",
  "deliveryDate",
  "deliverySlot",
  "giftMessage",
];

function checkoutFieldId(field: CheckoutField): string {
  return `checkout-${field}`;
}

/** The empty GET form the saved addresses belong to (forms can't be nested, 027 research R7). */
const ADDRESS_FORM_ID = "checkout-saved-address";

type CheckoutDetailsFormProps = {
  /** The saved draft, as form text; `recipientIsBuyer` is "on" when ticked. */
  defaults: Partial<Record<CheckoutFormValueKey, string>>;
  accountName: string;
  /** The profile phone, filled in with the name by "I'm the recipient" (specs/009-user-profile FR-008). */
  accountPhone: string | null;
  /** The customer's saved addresses, empty for none. */
  addresses: PickerAddress[];
  /** The saved address the page starts with, or "new" (`chooseCheckoutAddress`). */
  selectedAddress: string;
  /** Formatted first and last allowed dates, for the range error. */
  dateRange: { earliest: string; latest: string };
  /** The allowed dates and the same-day hint, computed on the server from the store's clock. */
  date: DeliveryDateOptions;
  /** The three slots and every slot's status on every allowed date (specs/012-delivery-slots-fee R8). */
  slots: SlotOption[];
  availability: AvailabilityMap;
  currency: string;
  /** The coupon and totals as the page loaded them. */
  coupon: CheckoutCouponState;
  /** The product list, for the tag. */
  products: ReactNode;
  /** Shown above the first section: why "Place order" sent the customer back. */
  notice?: ReactNode;
};

/**
 * Step 1 of checkout (specs/007-checkout US1, FR-005–FR-009; specs/027-cart-and-checkout research
 * R7–R9): one form round both columns, so the coupon and "Continue to summary" in the tag belong to
 * it. The action is passed straight to `useActionState` with the locale in a hidden field, so the
 * form works before hydration and without JavaScript. After every answer the typed values come back
 * as the defaults, so nothing is lost. Focus moves to the first invalid field, or to the coupon.
 */
export function CheckoutDetailsForm({
  defaults,
  accountName,
  accountPhone,
  addresses,
  selectedAddress,
  dateRange,
  date,
  slots,
  availability,
  currency,
  coupon: loadedCoupon,
  products,
  notice,
}: CheckoutDetailsFormProps) {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<CheckoutActionState, FormData>(
    saveCheckoutDetailsAction,
    INITIAL_CHECKOUT_ACTION_STATE,
  );
  const formErrorText = useCheckoutFormErrorText();
  const formRef = useRef<HTMLFormElement>(null);
  const formErrorRef = useRef<HTMLDivElement>(null);
  const couponInputRef = useRef<HTMLInputElement>(null);
  const couponAppliedRef = useRef<HTMLParagraphElement>(null);
  // Above the remounting form, so the choice survives an answer.
  const [address, setAddress] = useState(selectedAddress);

  const values = state.status === "idle" || !state.values ? defaults : { ...defaults, ...state.values };
  const fieldErrors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const formError = state.status === "error" ? state.formError : undefined;
  const coupon = (state.status === "idle" ? undefined : state.coupon) ?? loadedCoupon;
  // A saved address hides its fields, which are still sent; a mistake in one shows them again.
  const showAddress = address === "new" || DELIVERY_ADDRESS_FIELDS.some((name) => name.startsWith("address") && fieldErrors[name]);

  useEffect(() => {
    if (state.status === "idle") return;
    if (state.status === "coupon") {
      const applied = state.coupon.applied && !state.coupon.refusal;
      (applied ? couponAppliedRef.current : couponInputRef.current)?.focus();
      return;
    }
    const first = FIELD_ORDER.find((field) => fieldErrors[field]);
    if (first) {
      document.getElementById(checkoutFieldId(first))?.focus();
    } else if (formError) {
      formErrorRef.current?.focus();
    }
    // Run once per answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nonce]);

  function errorText(field: CheckoutField, key: CheckoutErrorKey | undefined): string | null {
    switch (key) {
      case undefined:
        return null;
      case "tooLong":
        return t("errors.tooLong", { max: MAX_LENGTH[field] ?? 0 });
      case "dateOutOfRange":
        return t("errors.dateOutOfRange", dateRange);
      default:
        return t(`errors.${key}`);
    }
  }

  function field(name: CheckoutField): FieldState {
    return {
      id: checkoutFieldId(name),
      errorId: `${checkoutFieldId(name)}-error`,
      error: errorText(name, fieldErrors[name]),
      defaultValue: values[name] ?? "",
    };
  }

  function control(name: CheckoutField): HTMLInputElement | HTMLTextAreaElement | null {
    const element = formRef.current?.elements.namedItem(name);
    return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? element : null;
  }

  /** Fills the recipient and address from a saved address, or clears them for a new one (009 R6). */
  function chooseAddress(value: string) {
    const chosen = addresses.find((item) => item.id === value);
    for (const name of DELIVERY_ADDRESS_FIELDS) {
      const input = control(name);
      if (input) input.value = chosen ? chosen.values[name] : "";
    }
    setAddress(value);
  }

  /** "I'm the recipient" fills the name and phone while they are empty (007 FR-006). */
  function fillFromAccount() {
    const name = control("recipientName");
    if (name && name.value.trim() === "") name.value = accountName;
    const phone = control("recipientPhone");
    if (accountPhone && phone && phone.value.trim() === "") phone.value = accountPhone;
  }

  // A remount on every answer re-applies `defaultValue`s after React resets the form.
  const formKey = state.nonce ?? "initial";

  return (
    <>
      <form id={ADDRESS_FORM_ID} method="get" action={`/${locale}/checkout`} />
      <UnfoldScope>
        <form
          key={formKey}
          ref={formRef}
          action={formAction}
          inert={pending}
          noValidate
          data-slot="checkout-details"
          className={TWO_COLUMNS}
        >
          <ContinueOnEnter />
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="addressSource" value={address === "new" ? "new" : "saved"} />
          {coupon.carried && coupon.applied ? <input type="hidden" name="carriedCode" value={coupon.applied.code} /> : null}

          <div className="min-w-0">
            {notice}
            {formError ? (
              <Alert ref={formErrorRef} tabIndex={-1} role="alert" variant="destructive" className="mb-8">
                <AlertDescription>{formErrorText(formError)}</AlertDescription>
              </Alert>
            ) : null}

            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute start-[21px] top-6 bottom-[260px] hidden border-s-2 border-dotted border-primary/60 lg:block"
              />
              <FormSection number={1} headingId="checkout-who" heading={t("recipient.heading")}>
                <label className="mb-[18px] flex min-h-11 items-center gap-3 text-[15px] text-foreground">
                  <input
                    type="checkbox"
                    name="recipientIsBuyer"
                    defaultChecked={values.recipientIsBuyer === "on"}
                    onChange={(event) => {
                      if (event.target.checked) fillFromAccount();
                    }}
                    className="size-5 shrink-0 accent-primary"
                  />
                  {t("recipient.isBuyer")}
                </label>
                <div className="grid gap-4 lg:grid-cols-2">
                  <TextField label={t("recipient.name")} name="recipientName" field={field("recipientName")} autoComplete="name" dir="auto" />
                  <TextField
                    label={t("recipient.phone")}
                    name="recipientPhone"
                    field={field("recipientPhone")}
                    hint={t("recipient.phoneHint")}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                  />
                </div>
              </FormSection>

              <FormSection number={2} headingId="checkout-address" heading={t("address.heading")}>
                {addresses.length > 0 ? (
                  <SavedAddressPicker addresses={addresses} selected={address} onChoose={chooseAddress} formId={ADDRESS_FORM_ID} />
                ) : null}
                <Fold open={showAddress} openWithoutScript long>
                  <div data-slot="address-fields" className={cn("grid gap-4 lg:grid-cols-2", addresses.length > 0 && "mt-5")}>
                    <div className="lg:col-span-2">
                      <TextField label={t("address.street")} name="addressStreet" field={field("addressStreet")} autoComplete="address-line1" dir="auto" />
                    </div>
                    <TextField label={t("address.area")} name="addressArea" field={field("addressArea")} autoComplete="address-level3" dir="auto" />
                    <TextField label={t("address.city")} name="addressCity" field={field("addressCity")} autoComplete="address-level2" dir="auto" />
                    <div className="lg:col-span-2">
                      <TextAreaField label={t("address.notes")} name="addressNotes" field={field("addressNotes")} hint={t("address.notesHint")} />
                    </div>
                  </div>
                </Fold>
                <Fold open={address === "new"} long>
                  <label data-slot="save-address" className="mt-2 flex min-h-11 items-center gap-3 text-[15px] text-foreground">
                    <input
                      type="checkbox"
                      name="saveAddress"
                      defaultChecked={values.saveAddress === "on"}
                      className="size-5 shrink-0 accent-primary"
                    />
                    {t("saveAddress")}
                  </label>
                </Fold>
              </FormSection>

              <FormSection number={3} headingId="checkout-when" heading={t("date.heading")}>
                <DeliveryFields
                  dateField={field("deliveryDate")}
                  slotField={field("deliverySlot")}
                  options={date}
                  slots={slots}
                  availability={availability}
                />
              </FormSection>

              <FormSection number={4} headingId="checkout-gift" heading={t("gift.heading")}>
                <GiftMessageField field={field("giftMessage")} />
              </FormSection>
            </div>
          </div>

          <SummaryTag heading={t("cart.heading")} headingId="checkout-cart-heading">
            {products}
            {coupon.refused ? (
              <div className="mt-4">
                <CouponNotice refused={coupon.refused} currency={currency} />
              </div>
            ) : null}
            <CouponFields
              currency={currency}
              applied={coupon.applied}
              removable={coupon.refused?.code}
              notice={coupon.notice}
              refusal={coupon.refusal}
              detailsSaved={coupon.detailsSaved}
              typed={values.code}
              inputRef={couponInputRef}
              appliedRef={couponAppliedRef}
            />
            <DeliveryCharges
              totals={coupon.totals}
              currency={currency}
              discount={coupon.applied}
              totalSlot="checkout-total"
              className="mt-[14px]"
            />
            <ContinueButton label={t("submit")} pendingLabel={t("submitting")} />
          </SummaryTag>
        </form>
      </UnfoldScope>
    </>
  );
}

/**
 * The date and slot fields with the chosen date as their own state, so choosing a date re-renders
 * only these two.
 */
function DeliveryFields({
  dateField,
  slotField,
  options,
  slots,
  availability,
}: {
  dateField: FieldState;
  slotField: FieldState;
  options: DeliveryDateOptions;
  slots: SlotOption[];
  availability: AvailabilityMap;
}) {
  // The date the slot field shows availability for; follows the calendar once hydrated.
  const [chosenDate, setChosenDate] = useState(dateField.defaultValue);
  return (
    <div className="delivery-when">
      <DeliveryDateField field={dateField} options={options} onChange={setChosenDate} />
      <DeliverySlotField field={slotField} slots={slots} availability={availability} date={chosenDate} />
    </div>
  );
}

/**
 * The browser answers Enter in a field with the form's first submit button. This one is first, so
 * Enter continues and never applies a coupon (027 research R7).
 */
function ContinueOnEnter() {
  const { pending } = useFormStatus();
  return <button type="submit" name="intent" value="continue" hidden disabled={pending} tabIndex={-1} aria-hidden="true" />;
}

function ContinueButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending, data } = useFormStatus();
  const mine = pending && data?.get("intent") === "continue";
  return (
    <Button
      type="submit"
      name="intent"
      value="continue"
      full
      disabled={pending}
      aria-busy={mine}
      data-slot="checkout-continue"
      className="mt-5"
    >
      {mine ? <LoaderCircleIcon strokeWidth={1.25} className="animate-spin" aria-hidden="true" /> : null}
      {mine ? pendingLabel : label}
      {mine ? null : (
        <ArrowRightIcon strokeWidth={1.5} className="size-[18px] rtl:-scale-x-100" aria-hidden="true" />
      )}
    </Button>
  );
}
