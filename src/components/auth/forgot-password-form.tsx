"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { requestPasswordResetAction } from "@/app/[locale]/(auth)/forgot-password/actions";
import { AuthFrame } from "./auth-frame";
import { BackToLogin } from "./back-to-login";
import { CooldownSubmit } from "./cooldown-submit";
import { FormAlert } from "./form-alert";
import { FormField } from "./form-field";
import { LetterDrawing } from "./letter-drawing";
import { SentTo } from "./sent-to";
import { useAuthAction } from "./use-auth-action";
import { useErrorText } from "./use-error-text";

/**
 * "Forgot your password?" form (US4). Success shows the same neutral panel for every address
 * (FR-023, FR-035); a request within 60 seconds shows a live countdown.
 */
export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const errorText = useErrorText();
  const [state, formAction, , locale] = useAuthAction(requestPasswordResetAction);

  const em = (chunks: ReactNode) => <em>{chunks}</em>;
  const backToLogin = <BackToLogin label={t("forgotPassword.backToLogin")} />;

  if (state.status === "success") {
    return (
      <AuthFrame result="heading" heading={t.rich("forgotPassword.sentHeading", { em })}>
        <LetterDrawing />
        <p className="text-center">
          {t.rich("forgotPassword.sentBody", {
            email: state.email ?? "",
            address: (chunks) => <SentTo>{chunks}</SentTo>,
          })}
        </p>
        {backToLogin}
      </AuthFrame>
    );
  }

  const error = state.status === "error" ? state : null;
  const emailError = error?.fieldErrors?.email ? errorText(error.fieldErrors.email) : undefined;

  return (
    <AuthFrame heading={t.rich("forgotPassword.heading", { em })} lead={t("forgotPassword.intro")}>
      {error?.formError && error.formError !== "resendTooSoon" ? (
        <div className="mb-5">
          <FormAlert focusKey={state.nonce} message={errorText(error.formError, error.retryAfterSeconds)} />
        </div>
      ) : null}

      <form action={formAction} className="flex flex-col gap-[18px]" noValidate>
        <input type="hidden" name="locale" value={locale} />
        <FormField
          id="forgot-password-email"
          name="email"
          type="email"
          label={t("fields.email")}
          autoComplete="email"
          dir="ltr"
          required
          defaultValue={error?.values?.email ?? ""}
          error={emailError}
        />
        <CooldownSubmit
          state={state}
          label={t("forgotPassword.submit")}
          pendingLabel={t("forgotPassword.pending")}
        />
      </form>

      {backToLogin}
    </AuthFrame>
  );
}
