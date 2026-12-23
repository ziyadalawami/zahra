"use client";

import { useTranslations } from "next-intl";
import { useEffect, type ReactNode } from "react";
import { resetPasswordAction } from "@/app/[locale]/(auth)/reset-password/[token]/actions";
import { ButtonLink } from "@/components/layout/button-link";
import { useSession } from "@/lib/auth/auth-client";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/auth/field-limits";
import { AuthFrame, ResultTick } from "./auth-frame";
import { FormAlert } from "./form-alert";
import { PasswordField } from "./password-field";
import { ResetLinkInvalid } from "./reset-link-invalid";
import { SubmitButton } from "./submit-button";
import { useAuthAction } from "./use-auth-action";
import { useErrorText } from "./use-error-text";

type ResetPasswordFormProps = {
  /** Already-checked reset token; the action checks it again. */
  token: string;
};

/** "Choose a new password" form (US4). Both fields clear after any rejected attempt (FR-028). */
export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const t = useTranslations("auth");
  const errorText = useErrorText();
  const { refetch } = useSession();
  const [state, formAction, , locale] = useAuthAction(resetPasswordAction);

  // A reset logs the account out everywhere (FR-026), so the header must stop showing it.
  useEffect(() => {
    if (state.status === "success") void refetch();
  }, [state, refetch]);

  const em = (chunks: ReactNode) => <em>{chunks}</em>;

  if (state.status === "success") {
    return (
      <AuthFrame result="heading" heading={t.rich("resetPassword.changedHeading", { em })}>
        <ResultTick />
        <p className="text-center">{t("resetPassword.changedBody")}</p>
        <ButtonLink href="/login" className="mt-6 w-full">
          {t("resetPassword.logIn")}
        </ButtonLink>
      </AuthFrame>
    );
  }

  const error = state.status === "error" ? state : null;
  if (error?.formError === "linkInvalid") {
    return (
      <AuthFrame result="heading" heading={t.rich("resetPassword.invalidHeading", { em })}>
        <ResetLinkInvalid />
      </AuthFrame>
    );
  }

  const fieldError = (field: "password" | "confirmPassword") => {
    const key = error?.fieldErrors?.[field];
    return key ? errorText(key) : undefined;
  };

  return (
    <AuthFrame heading={t.rich("resetPassword.heading", { em })}>
      {error?.formError ? (
        <div className="mb-5">
          <FormAlert focusKey={state.nonce} message={errorText(error.formError)} />
        </div>
      ) : null}

      <form action={formAction} className="flex flex-col gap-[18px]" noValidate>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="token" value={token} />
        <PasswordField
          id="reset-password"
          name="password"
          label={t("fields.newPassword")}
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          hint={t("fields.passwordRules")}
          error={fieldError("password")}
        />
        <PasswordField
          id="reset-confirm-password"
          name="confirmPassword"
          label={t("fields.confirmPassword")}
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          error={fieldError("confirmPassword")}
        />
        <SubmitButton label={t("resetPassword.submit")} pendingLabel={t("resetPassword.pending")} />
      </form>
    </AuthFrame>
  );
}
