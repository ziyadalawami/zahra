"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { saveCouponAction, type CouponFormActionData } from "@/app/[locale]/admin/coupons/actions";
import { ButtonLink } from "@/components/layout/button-link";
import { ChipRadio } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { INITIAL_ADMIN_ACTION_STATE, type AdminActionState } from "@/lib/admin/action-state";
import type { CouponKindValue } from "@/lib/coupons/coupon-rules";
import type { CouponInputErrorKey, CouponInputField } from "@/lib/coupons/coupon-schemas";
import { AdminField } from "./admin-field";
import { AdminNotice } from "./admin-notice";
import { AdminPanel } from "./admin-panel";
import { SubmitButton } from "./submit-button";

type State = AdminActionState<CouponFormActionData>;

/** The form's starting values as input text (amounts through `formatMinorForInput`). */
export type CouponEditorValues = Record<CouponInputField, string>;

export type CouponEditorProps = {
  initial: CouponEditorValues;
  /** Present when editing. */
  coupon?: { id: string; version: number; hasOrders: boolean };
};

/**
 * Create or edit a coupon (specs/018-discount-coupons FR-018, FR-020–FR-023, contracts/
 * ui-coupons.md "CouponForm (admin)"). The type is a pair of native radios; CSS `:has()` shows
 * only the chosen type's fields, so it works before hydration and without JavaScript, and the
 * server ignores the other type's values anyway. After an error the typed values come back.
 */
export function CouponEditorForm({ initial, coupon }: CouponEditorProps) {
  const t = useTranslations("admin.coupons");
  const tCommon = useTranslations("admin.common");
  const locale = useLocale();
  const [state, formAction] = useActionState<State, FormData>(saveCouponAction, INITIAL_ADMIN_ACTION_STATE);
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

  function field(name: CouponInputField, label: string, hint: string | null, input: (props: FieldProps) => ReactNode) {
    const error = fieldErrors[name];
    const describedBy = [hint ? `${inputId(name)}-hint` : null, error ? `${inputId(name)}-error` : null].filter(Boolean).join(" ");
    return (
      <AdminField
        id={inputId(name)}
        label={label}
        hint={hint}
        hintId={`${inputId(name)}-hint`}
        error={error ? <span data-slot="coupon-field-error">{t(`errors.${error}`)}</span> : null}
        errorId={`${inputId(name)}-error`}
      >
        {input({
          id: inputId(name),
          name,
          defaultValue: value(name),
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describedBy || undefined,
        })}
      </AdminField>
    );
  }

  // Plain text inputs for `field` (a helper called inside its render callbacks, not a component).
  const text = (props: FieldProps, extra: Partial<ComponentProps<typeof Input>> = {}) => (
    <Input type="text" dir="ltr" autoComplete="off" className="text-start" {...props} {...extra} />
  );

  return (
    <form
      key={state.nonce ?? "initial"}
      action={formAction}
      noValidate
      data-slot="coupon-editor"
      className="group/kind flex max-w-[880px] flex-col gap-4"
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

      <AdminPanel id="coupon-section-code" title={t("form.sections.code")}>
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
            className="text-start tracking-[0.04em] read-only:bg-muted"
            {...props}
          />
        ))}

        <fieldset className="min-w-0" aria-describedby={fieldErrors.kind ? `${inputId("kind")}-error` : undefined}>
          <legend className="mb-2 text-sm font-medium text-ink">{t("form.kind")}</legend>
          {locked ? <input type="hidden" name="kind" value={kind} /> : null}
          <div className="flex flex-wrap gap-2">
            {(["PERCENTAGE", "FIXED_AMOUNT"] as const).map((option) => (
              <ChipRadio
                key={option}
                id={option === kind ? inputId("kind") : `${inputId("kind")}-other`}
                name={locked ? "kindLocked" : "kind"}
                value={option}
                defaultChecked={option === kind}
                disabled={locked}
                data-kind={option === "FIXED_AMOUNT" ? "fixed" : "percentage"}
              >
                {option === "PERCENTAGE" ? t("form.percentage") : t("form.fixedAmount")}
              </ChipRadio>
            ))}
          </div>
          {fieldErrors.kind ? (
            <p id={`${inputId("kind")}-error`} className="mt-[6px] text-[13px] font-medium text-destructive">
              {t(`errors.${fieldErrors.kind}`)}
            </p>
          ) : null}
        </fieldset>

        {/* Shown while "Percentage" is chosen (a CSS `:has()` rule, so no JavaScript needed). */}
        <div data-slot="coupon-percentage-fields" className="grid grid-cols-1 gap-[18px] lg:grid-cols-2 lg:gap-5 group-has-[[data-kind=fixed]:checked]/kind:hidden">
          {field("percent", t("form.percent"), t("form.percentHint"), (props) => text(props, { inputMode: "numeric" }))}
          {field("maxDiscount", t("form.maxDiscount"), t("form.maxDiscountHint"), (props) => text(props, { inputMode: "decimal" }))}
        </div>
        <div data-slot="coupon-fixed-fields" className="hidden grid-cols-1 gap-[18px] lg:grid-cols-2 lg:gap-5 group-has-[[data-kind=fixed]:checked]/kind:grid">
          {field("amount", t("form.amount"), t("form.amountHint"), (props) => text(props, { inputMode: "decimal" }))}
        </div>
      </AdminPanel>

      <AdminPanel id="coupon-section-limits" title={t("form.sections.limits")}>
        <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-2 lg:gap-5">
          {field("minOrder", t("form.minOrder"), t("form.minOrderHint"), (props) => text(props, { inputMode: "decimal" }))}
          {field("expiresOn", t("form.expiresOn"), t("form.expiresOnHint"), (props) => (
            <Input type="date" {...props} />
          ))}
          {field("usageLimit", t("form.usageLimit"), t("form.usageLimitHint"), (props) => text(props, { inputMode: "numeric" }))}
          {field("perCustomerLimit", t("form.perCustomerLimit"), null, (props) => text(props, { inputMode: "numeric" }))}
        </div>
      </AdminPanel>

      <div className="flex flex-wrap gap-[10px]">
        <SubmitButton pendingLabel={tCommon("saving")}>{coupon ? t("form.save") : t("form.create")}</SubmitButton>
        <ButtonLink href="/admin/coupons" variant="outline" arrow={false}>
          {tCommon("cancel")}
        </ButtonLink>
      </div>
    </form>
  );
}

type FieldProps = {
  id: string;
  name: string;
  defaultValue: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

function inputId(name: string): string {
  return `coupon-${name}`;
}
