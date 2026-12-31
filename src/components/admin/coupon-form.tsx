"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { saveCouponAction, type CouponFormActionData } from "@/app/[locale]/admin/coupons/actions";
import { ButtonLink } from "@/components/layout/button-link";
import { Input } from "@/components/ui/input";
import { SegmentedGroup, SegmentedRadio } from "@/components/ui/segmented-radio";
import { INITIAL_ADMIN_ACTION_STATE, type AdminActionState } from "@/lib/admin/action-state";
import type { CouponKindValue } from "@/lib/coupons/coupon-rules";
import { COUPON_USAGE_LIMIT_MAX, readCouponFormValues, type CouponInputErrorKey, type CouponInputField } from "@/lib/coupons/coupon-schemas";
import { cn } from "@/lib/utils";
import { AdminField } from "./admin-field";
import { AdminNotice } from "./admin-notice";
import { ADMIN_COLUMNS, AdminPanel } from "./admin-panel";
import { CouponPreviewTag } from "./coupon-preview-tag";
import { NumberStepper } from "./number-stepper";
import { SubmitButton } from "./submit-button";
import { UnitInput } from "./unit-input";

type State = AdminActionState<CouponFormActionData>;

/** Two fields beside each other from `lg`, or one per row while the column is too narrow for their labels. */
const PAIR_CLASSES = "grid grid-cols-1 gap-[18px] lg:grid-cols-[repeat(auto-fill,minmax(max(200px,40%),1fr))] lg:gap-5";

/** The form's starting values as input text (amounts through `formatMinorForInput`). */
export type CouponEditorValues = Record<CouponInputField, string>;

export type CouponEditorProps = {
  initial: CouponEditorValues;
  /** The store's currency, shown beside the amounts. */
  currency: string;
  /** Present when editing. */
  coupon?: { id: string; version: number; hasOrders: boolean };
};

/**
 * Create or edit a coupon (specs/018-discount-coupons FR-018, FR-020–FR-023, contracts/
 * ui-coupons.md "CouponForm (admin)"). The type is a pair of native radios; CSS `:has()` shows
 * only the chosen type's fields, so it works before hydration and without JavaScript, and the
 * server ignores the other type's values anyway. After an error the typed values come back. The
 * kraft tag beside the fields shows the coupon as it is typed, and holds the buttons.
 */
export function CouponEditorForm({ initial, currency, coupon }: CouponEditorProps) {
  const t = useTranslations("admin.coupons");
  const tCommon = useTranslations("admin.common");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<State, FormData>(saveCouponAction, INITIAL_ADMIN_ACTION_STATE);
  const [shown, setShown] = useState(initial);
  const noticeRef = useRef<HTMLDivElement>(null);
  const typed = state.data?.values;
  const fieldErrors = (state.fieldErrors ?? {}) as Partial<Record<CouponInputField, CouponInputErrorKey>>;
  const locked = coupon?.hasOrders ?? false;

  useEffect(() => {
    if (state.status === "idle") return;
    const first = Object.keys(fieldErrors)[0];
    if (state.status === "invalid" && first) document.getElementById(inputId(first))?.focus();
    else noticeRef.current?.focus();
    // Run once per answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nonce]);

  const notice =
    state.status === "stale"
      ? t("stale")
      : state.status === "invalid"
        ? tCommon("fixErrors")
        : state.status === "forbidden"
          ? tCommon("forbidden")
          : state.status === "error"
            ? tCommon("genericError")
            : null;

  const value = (name: CouponInputField) => typed?.[name] ?? initial[name];
  const kind: CouponKindValue = value("kind") === "FIXED_AMOUNT" ? "FIXED_AMOUNT" : "PERCENTAGE";

  function field(name: CouponInputField, label: string, hint: string, input: (props: FieldProps) => ReactNode, optional = false) {
    const error = fieldErrors[name];
    return (
      <AdminField
        id={inputId(name)}
        label={
          optional ? (
            <>
              {label} <span className="ms-1 text-[13px] font-normal text-muted-foreground">{t("form.optional")}</span>
            </>
          ) : (
            label
          )
        }
        hint={hint}
        error={error ? <span data-slot="coupon-field-error">{t(`errors.${error}`)}</span> : null}
      >
        {input({
          id: inputId(name),
          name,
          defaultValue: value(name),
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${inputId(name)}-hint ${inputId(name)}-error` : `${inputId(name)}-hint`,
        })}
      </AdminField>
    );
  }

  return (
    <form
      key={state.nonce ?? "initial"}
      action={formAction}
      inert={pending}
      noValidate
      onChange={(event) => setShown(readCouponFormValues(new FormData(event.currentTarget)))}
      data-slot="coupon-editor"
      // The staff pages have no header, so the tag stops near the window's top.
      className="group/kind flex flex-col gap-4 [--header-h:0px]"
    >
      <input type="hidden" name="locale" value={locale} />
      {coupon ? (
        <>
          <input type="hidden" name="id" value={coupon.id} />
          {/* The version the form was opened with: a save over a newer one is refused (FR-023). */}
          <input type="hidden" name="version" value={coupon.version} />
        </>
      ) : null}
      {notice ? (
        <AdminNotice ref={noticeRef} tone="error">
          {notice}
        </AdminNotice>
      ) : null}

      <div className={ADMIN_COLUMNS}>
        <div className="flex min-w-0 flex-col gap-4">
          <AdminPanel id="coupon-section-code" title={t("form.sections.code")} line={t("form.codeLine")}>
            {locked ? (
              <p data-slot="coupon-locked" className="text-[15px] text-muted-foreground">
                {t("form.lockedWhenUsed")}
              </p>
            ) : null}
            {field("code", t("form.code"), t("form.codeHint"), (props) => (
              <Input
                type="text"
                dir="ltr"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={64}
                readOnly={locked}
                className="text-start text-xl font-medium tracking-[0.06em] read-only:bg-muted"
                {...props}
              />
            ))}
          </AdminPanel>

          <AdminPanel id="coupon-section-discount" title={t("form.sections.discount")}>
            <fieldset className="min-w-0" aria-describedby={fieldErrors.kind ? `${inputId("kind")}-error` : undefined}>
              <legend className="sr-only">{t("form.kind")}</legend>
              {locked ? <input type="hidden" name="kind" value={kind} /> : null}
              <SegmentedGroup>
                {(["PERCENTAGE", "FIXED_AMOUNT"] as const).map((option) => (
                  <SegmentedRadio
                    key={option}
                    id={option === kind ? inputId("kind") : `${inputId("kind")}-other`}
                    name={locked ? "kindLocked" : "kind"}
                    value={option}
                    defaultChecked={option === kind}
                    disabled={locked}
                    data-kind={option === "FIXED_AMOUNT" ? "fixed" : "percentage"}
                  >
                    {option === "PERCENTAGE" ? t("form.percent") : t("form.amount")}
                  </SegmentedRadio>
                ))}
              </SegmentedGroup>
              {fieldErrors.kind ? (
                <p id={`${inputId("kind")}-error`} className="mt-[6px] text-[13px] font-medium text-destructive">
                  {t(`errors.${fieldErrors.kind}`)}
                </p>
              ) : null}
            </fieldset>

            {/* Shown while "Percent off" is chosen (a CSS `:has()` rule, so no JavaScript needed). */}
            <div data-slot="coupon-percentage-fields" className={cn(PAIR_CLASSES, "group-has-[[data-kind=fixed]:checked]/kind:hidden")}>
              {field("percent", t("form.percent"), t("form.percentHint"), (props) => <UnitInput unit="%" size="lg" inputMode="numeric" {...props} />)}
              {field(
                "maxDiscount",
                t("form.maxDiscount"),
                t("form.maxDiscountHint"),
                (props) => <UnitInput unit={currency} size="lg" inputMode="decimal" {...props} />,
                true,
              )}
            </div>
            <div data-slot="coupon-fixed-fields" className={cn(PAIR_CLASSES, "hidden group-has-[[data-kind=fixed]:checked]/kind:grid")}>
              {field("amount", t("form.amount"), t("form.amountHint"), (props) => <UnitInput unit={currency} size="lg" inputMode="decimal" {...props} />)}
            </div>
          </AdminPanel>

          <AdminPanel id="coupon-section-limits" title={t("form.sections.limits")}>
            <div className={PAIR_CLASSES}>
              {field("minOrder", t("form.minOrder"), t("form.minOrderHint"), (props) => <UnitInput unit={currency} inputMode="decimal" {...props} />, true)}
              {field("expiresOn", t("form.expiresOn"), t("form.expiresOnHint"), (props) => (
                <Input type="date" {...props} />
              ))}
              {field("usageLimit", t("form.usageLimit"), t("form.usageLimitHint"), (props) => (
                <Input type="text" inputMode="numeric" dir="ltr" autoComplete="off" className="text-start" {...props} />
              ))}
              {field("perCustomerLimit", t("form.perCustomerLimit"), t("form.perCustomerLimitHint"), (props) => (
                <NumberStepper
                  min={1}
                  max={COUPON_USAGE_LIMIT_MAX}
                  // The − and + buttons change it without a change event on the form.
                  onValueChange={(next) => setShown((values) => ({ ...values, perCustomerLimit: next }))}
                  {...props}
                />
              ))}
            </div>
          </AdminPanel>
        </div>

        <CouponPreviewTag values={shown} currency={currency}>
          <SubmitButton pendingLabel={tCommon("saving")}>{coupon ? t("form.save") : t("form.create")}</SubmitButton>
          <ButtonLink href="/admin/coupons" variant="outline" arrow={false}>
            {tCommon("cancel")}
          </ButtonLink>
        </CouponPreviewTag>
      </div>
    </form>
  );
}

type FieldProps = {
  id: string;
  name: string;
  defaultValue: string;
  "aria-invalid"?: true;
  "aria-describedby": string;
};

function inputId(name: string): string {
  return `coupon-${name}`;
}
