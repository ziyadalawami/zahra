"use client";

import { CheckIcon, LoaderCircleIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { Ref } from "react";
import { useFormStatus } from "react-dom";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { TextLink } from "@/components/layout/text-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Unfold } from "@/components/ui/unfold";
import { retryAfterMinutes } from "@/lib/auth/throttle";
import type { AppliedCoupon, CouponPageNotice, CouponRefusal } from "@/lib/coupons/action-state";
import { formatStorePrice } from "@/lib/money";

type CouponFieldsProps = {
  currency: string;
  /** The coupon that applies now, with the discount it gives on this cart. */
  applied: AppliedCoupon | null;
  /** The code of a draft coupon that no longer applies, so it can still be removed (018 FR-012). */
  removable?: string | null;
  notice: CouponPageNotice | null;
  refusal: CouponRefusal | null;
  /** The details were saved, but the carried code was refused (specs/027-cart-and-checkout R8). */
  detailsSaved?: boolean;
  /** The review step shows the field only while no code is applied (FR-027). */
  fieldOnlyWithoutCode?: boolean;
  /** The code as typed, given back after an answer. */
  typed?: string;
  inputRef?: Ref<HTMLInputElement>;
  appliedRef?: Ref<HTMLParagraphElement>;
};

/**
 * The coupon field, the applied code and the reasons, inside whichever form uses them: the first
 * step's, or `CouponForm` on the review step (specs/018-discount-coupons FR-007–FR-011;
 * specs/027-cart-and-checkout research R7, R8). Enter in the field presses "Apply".
 */
export function CouponFields({
  currency,
  applied,
  removable = null,
  notice,
  refusal,
  detailsSaved = false,
  fieldOnlyWithoutCode = false,
  typed = "",
  inputRef,
  appliedRef,
}: CouponFieldsProps) {
  const t = useTranslations("checkout.coupon");
  const format = useFormatter();
  const price = (minor: number | undefined) => formatStorePrice(format, minor ?? 0, currency);

  const showField = !(fieldOnlyWithoutCode && applied && !refusal);
  const error = refusal ? (refusal.fieldError ?? refusal.formError) : undefined;
  const errorText =
    error === "belowMinimum"
      ? t("errors.belowMinimum", { minimum: price(refusal?.minimumMinor), shortfall: price(refusal?.shortfallMinor) })
      : error === "tooManyAttempts"
        ? t("errors.tooManyAttempts", { minutes: retryAfterMinutes(refusal?.retryAfterSeconds ?? 0) })
        : error
          ? t(`errors.${error}`)
          : null;

  return (
    <div data-slot="coupon-fields" className="mt-4 flex flex-col">
      <Unfold id="coupon-field">
        {showField ? (
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
            <div className="flex min-w-0 flex-col gap-[6px]">
              <Label htmlFor="coupon-code">{t("label")}</Label>
              <Input
                ref={inputRef}
                id="coupon-code"
                name="code"
                size="sm"
                dir="ltr"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                maxLength={64}
                defaultValue={typed}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                  const apply = event.currentTarget.form?.querySelector<HTMLButtonElement>('[data-slot="coupon-apply"]');
                  if (!apply) return;
                  event.preventDefault();
                  if (!apply.disabled) event.currentTarget.form?.requestSubmit(apply);
                }}
                aria-invalid={refusal?.fieldError ? true : undefined}
                aria-describedby={errorText ? "coupon-error" : notice ? "coupon-notice" : undefined}
                className="border-muted-foreground"
              />
            </div>
            <ApplyCoupon label={t("apply")} pendingLabel={t("applying")} />
          </div>
        ) : null}
      </Unfold>

      {/* Errors and notices are announced, with or without JavaScript (018 contracts/ui-coupons.md). */}
      <div aria-live="polite">
        <Unfold id="coupon-message">
          {errorText ? (
            <div className="flex flex-col items-start *:mt-2">
              <p id="coupon-error" className="text-[13px] font-medium text-destructive">
                <span data-slot="coupon-error">{errorText}</span>
                {detailsSaved ? (
                  <span data-slot="coupon-not-added" className="mt-1 block text-foreground">
                    {t("notAdded")}
                  </span>
                ) : null}
              </p>
              {error === "belowMinimum" ? (
                <TextLink kind="single" href="/shop" data-slot="coupon-keep-shopping">
                  {t("keepShopping")}
                  <PendingLinkIndicator />
                </TextLink>
              ) : null}
            </div>
          ) : notice ? (
            <p id="coupon-notice" data-slot="coupon-notice" className="mt-2 text-[13px] text-muted-foreground">
              {t(`notice.${notice}`)}
            </p>
          ) : null}
        </Unfold>
      </div>

      <Unfold id="coupon-code-in-use">
        {applied ? (
          <div
            data-slot="coupon-applied"
            className="mt-[14px] flex items-center gap-[10px] rounded-md bg-accent px-3 text-sm text-foreground"
          >
            <CheckIcon strokeWidth={1.25} className="size-[18px] shrink-0 text-success" aria-hidden="true" />
            <p ref={appliedRef} tabIndex={-1} className="min-w-0 flex-1 rounded-sm py-[10px] break-words">
              {t.rich("applied", {
                code: () => (
                  <bdi dir="ltr" className="font-medium">
                    {applied.code}
                  </bdi>
                ),
                amount: price(applied.amountMinor),
              })}
            </p>
            <RemoveCoupon label={t("remove")} pendingLabel={t("removing")} />
          </div>
        ) : removable ? (
          <div data-slot="coupon-stale" className="mt-[14px] flex items-center justify-between gap-3 text-sm">
            <bdi dir="ltr" className="min-w-0 font-medium break-words text-muted-foreground line-through">
              {removable}
            </bdi>
            <RemoveCoupon label={t("remove")} pendingLabel={t("removing")} />
          </div>
        ) : null}
      </Unfold>
    </div>
  );
}

/** Off while any of the form's buttons is waiting; only the pressed one shows it. */
function ApplyCoupon({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending, data } = useFormStatus();
  const mine = pending && data?.get("intent") === "applyCoupon";
  return (
    <Button
      type="submit"
      name="intent"
      value="applyCoupon"
      variant="outline"
      size="sm"
      disabled={pending}
      aria-busy={mine}
      data-slot="coupon-apply"
      className="relative border-muted-foreground bg-card"
    >
      {/* The label keeps its place under the spinner, so the button and the field keep their width. */}
      <span className={mine ? "invisible" : undefined}>{label}</span>
      {mine ? (
        <span className="absolute inset-0 grid place-items-center">
          <LoaderCircleIcon strokeWidth={1.25} className="animate-spin" aria-hidden="true" />
          <span className="sr-only">{pendingLabel}</span>
        </span>
      ) : null}
    </Button>
  );
}

function RemoveCoupon({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending, data } = useFormStatus();
  const mine = pending && data?.get("intent") === "removeCoupon";
  return (
    <button
      type="submit"
      name="intent"
      value="removeCoupon"
      disabled={pending}
      aria-busy={mine}
      data-slot="coupon-remove"
      className="min-h-11 shrink-0 underline decoration-ink/35 underline-offset-[5px] transition-colors duration-200 hover:text-primary hover:decoration-current disabled:opacity-55"
    >
      {mine ? pendingLabel : label}
    </button>
  );
}
