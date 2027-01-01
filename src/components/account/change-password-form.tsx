"use client";

import { useLocale, useTranslations } from "next-intl";
import { UnfoldScope } from "@/components/ui/unfold";
import { useActionState, useEffect } from "react";
import { changePasswordAction } from "@/app/[locale]/account/actions";
import { PasswordField } from "@/components/auth/password-field";
import { TextLink } from "@/components/layout/text-link";
import { INITIAL_ACCOUNT_ACTION_STATE, type AccountActionState } from "@/lib/account/action-state";
import { useSession } from "@/lib/auth/auth-client";
import { PASSWORD_MAX_LENGTH } from "@/lib/auth/field-limits";
import { retryAfterMinutes } from "@/lib/auth/throttle";
import { AccountFormError, AccountStatus, AccountSubmitButton } from "./account-form-parts";

const FIELD_ORDER = ["currentPassword", "newPassword"] as const;
type Field = (typeof FIELD_ORDER)[number];

const FIELD_IDS: Record<Field, string> = {
  currentPassword: "password-current",
  newPassword: "password-new",
};

/** Keys that live under `account.errors`; the rest are `auth.errors`. */
const ACCOUNT_ERROR_KEYS = new Set(["passwordUnchanged", "currentPasswordWrong"]);

/**
 * Change password (specs/009-user-profile US4, FR-020–FR-025, contracts/ui-account.md
 * "ChangePasswordForm"). The password fields never take a value back, so every answer clears them
 * (FR-024). On success Better Auth has replaced this browser's session, so the session is
 * refetched; other devices are logged out (research R8).
 */
export function ChangePasswordForm() {
  const t = useTranslations("account");
  const tAuth = useTranslations("auth.errors");
  const locale = useLocale();
  const { refetch } = useSession();
  const [state, formAction, pending] = useActionState<AccountActionState, FormData>(changePasswordAction, INITIAL_ACCOUNT_ACTION_STATE);
  const fieldErrors = state.status === "error" ? (state.fieldErrors ?? {}) : {};

  useEffect(() => {
    if (state.status === "success") void refetch();
    if (state.status === "error") {
      const first = FIELD_ORDER.find((field) => fieldErrors[field]);
      if (first) document.getElementById(FIELD_IDS[first])?.focus();
    }
    // Run once per answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.nonce]);

  function errorText(field: Field): string | undefined {
    const key = fieldErrors[field];
    if (!key) return undefined;
    if (ACCOUNT_ERROR_KEYS.has(key)) return t(`errors.${key as "passwordUnchanged" | "currentPasswordWrong"}`);
    if (key === "passwordRequired" || key === "passwordTooShort" || key === "passwordTooLong") return tAuth(key);
    return t("errors.unexpected");
  }

  return (
    <UnfoldScope>
      <form key={state.nonce ?? "initial"} action={formAction} inert={pending} noValidate className="flex max-w-[460px] flex-col gap-[18px]">
        <input type="hidden" name="locale" value={locale} />

        {state.status === "success" ? <AccountStatus focusKey={state.nonce}>{t("password.changed")}</AccountStatus> : null}
        {state.status === "error" && state.formError ? (
          <AccountFormError focusKey={state.nonce}>
            {state.formError === "tooManyAttempts"
              ? t("errors.tooManyAttempts", { minutes: retryAfterMinutes(state.retryAfterSeconds ?? 60) })
              : t("errors.unexpected")}
          </AccountFormError>
        ) : null}

        <PasswordField
          id={FIELD_IDS.currentPassword}
          name="currentPassword"
          label={t("password.current")}
          autoComplete="current-password"
          maxLength={PASSWORD_MAX_LENGTH}
          error={errorText("currentPassword")}
        />
        <PasswordField
          id={FIELD_IDS.newPassword}
          name="newPassword"
          label={t("password.new")}
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          hint={t("password.rules")}
          error={errorText("newPassword")}
        />

        <TextLink kind="single" href="/forgot-password" className="self-start text-[15px]">
          {t("password.forgotLink")}
        </TextLink>
        <AccountSubmitButton label={t("password.submit")} pendingLabel={t("password.submitting")} variant="outline" />
      </form>
    </UnfoldScope>
  );
}
