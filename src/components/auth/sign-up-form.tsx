"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { signUpAction } from "@/app/[locale]/(auth)/signup/actions";
import { TextLink } from "@/components/layout/text-link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { NAME_MAX_LENGTH, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/auth/field-limits";
import { AuthFrame, CardFoot } from "./auth-frame";
import { BackToLogin } from "./back-to-login";
import { FormAlert } from "./form-alert";
import { FormField } from "./form-field";
import { GoogleLoginSection, type GoogleLoginOptions } from "./google-login-section";
import { LetterDrawing } from "./letter-drawing";
import { PasswordField } from "./password-field";
import { ResendVerificationForm } from "./resend-verification-form";
import { SentTo } from "./sent-to";
import { SubmitButton } from "./submit-button";
import { useAuthAction } from "./use-auth-action";
import { useErrorText } from "./use-error-text";

type SignUpFormProps = {
  /** Present when Google login is on (specs/021-google-login FR-006). */
  google?: GoogleLoginOptions & { next: string; wishlistProduct?: string };
};

/**
 * Sign-up form; after success the same frame says "Check your email" (US1, 028 FR-027). When the
 * account was made but its email couldn't be sent, the card holds that error and a way to send it again.
 */
export function SignUpForm({ google }: SignUpFormProps) {
  const t = useTranslations("auth");
  const errorText = useErrorText();
  const [state, formAction, , locale] = useAuthAction(signUpAction);
  const em = (chunks: ReactNode) => <em>{chunks}</em>;

  const sentTo =
    state.status === "success"
      ? state.email
      : state.status === "error" && state.formError === "emailSendFailed"
        ? state.values?.email
        : undefined;

  if (sentTo) {
    const sendFailed = state.status === "error";
    return (
      <AuthFrame
        result={sendFailed ? "error" : "heading"}
        heading={t.rich("checkEmail.heading", { em })}
        lead={t("checkEmail.lead")}
      >
        {sendFailed ? (
          <>
            <FormAlert focusKey={state.nonce} message={errorText("emailSendFailed")} />
            <p className="mt-[18px] text-center">
              <SentTo>{sentTo}</SentTo>
            </p>
          </>
        ) : (
          <>
            <LetterDrawing />
            <p className="text-center">
              {t.rich("checkEmail.sentTo", { email: sentTo, address: (chunks) => <SentTo>{chunks}</SentTo> })}
            </p>
            <Alert icon={null} className="mt-[22px]">
              <AlertDescription>{t("checkEmail.spamTip")}</AlertDescription>
            </Alert>
          </>
        )}
        <div className="mt-[18px]">
          <ResendVerificationForm email={sentTo} submitLabelKey="submit" />
        </div>
        <BackToLogin label={t("checkEmail.backToLogin")} />
      </AuthFrame>
    );
  }

  const error = state.status === "error" ? state : null;
  const fieldError = (field: "name" | "email" | "password") => {
    const key = error?.fieldErrors?.[field];
    return key ? errorText(key) : undefined;
  };

  return (
    <AuthFrame heading={t.rich("signUp.heading", { em })} lead={t("signUp.lead")}>
      {google ? (
        <GoogleLoginSection from="signup" next={google.next} wishlistProduct={google.wishlistProduct} error={google.error} />
      ) : null}

      {error?.formError ? (
        <div className="mb-5">
          <FormAlert focusKey={state.nonce} message={errorText(error.formError, error.retryAfterSeconds)}>
            {error.formError === "emailTaken" ? (
              <>
                <TextLink kind="single" href="/login" className="self-start text-[15px]">
                  {t("signUp.logIn")}
                </TextLink>
                <TextLink kind="single" href="/forgot-password" className="self-start text-[15px]">
                  {t("signUp.resetPassword")}
                </TextLink>
                {error.unverified && error.values?.email ? (
                  <ResendVerificationForm email={error.values.email} submitLabelKey="resendLink" />
                ) : null}
              </>
            ) : null}
          </FormAlert>
        </div>
      ) : null}

      <form action={formAction} className="flex flex-col gap-[18px]" noValidate>
        <input type="hidden" name="locale" value={locale} />
        <FormField
          id="signup-name"
          name="name"
          label={t("fields.name")}
          autoComplete="name"
          required
          maxLength={NAME_MAX_LENGTH}
          defaultValue={error?.values?.name ?? ""}
          error={fieldError("name")}
        />
        <FormField
          id="signup-email"
          name="email"
          type="email"
          label={t("fields.email")}
          autoComplete="email"
          dir="ltr"
          required
          defaultValue={error?.values?.email ?? ""}
          error={fieldError("email")}
        />
        <PasswordField
          id="signup-password"
          name="password"
          label={t("fields.password")}
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          hint={t("fields.passwordRules")}
          error={fieldError("password")}
        />
        <SubmitButton label={t("signUp.submit")} pendingLabel={t("signUp.pending")} />
      </form>

      <CardFoot>
        {t("signUp.haveAccount")}{" "}
        <TextLink kind="inline" href="/login" className="font-medium">
          {t("signUp.logIn")}
        </TextLink>
      </CardFoot>
    </AuthFrame>
  );
}
