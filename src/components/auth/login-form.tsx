"use client";

import type { LoginReason } from "@/lib/auth/login-reason";
import { LockIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { loginAction } from "@/app/[locale]/(auth)/login/actions";
import { TextLink } from "@/components/layout/text-link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { PASSWORD_MAX_LENGTH } from "@/lib/auth/field-limits";
import { AuthFrame, CardFoot } from "./auth-frame";
import { FormAlert } from "./form-alert";
import { FormField } from "./form-field";
import { GoogleLoginSection, type GoogleLoginOptions } from "./google-login-section";
import { PasswordField } from "./password-field";
import { ResendVerificationForm } from "./resend-verification-form";
import { SubmitButton } from "./submit-button";
import { useAuthAction } from "./use-auth-action";
import { useErrorText } from "./use-error-text";

type LoginFormProps = {
  /** Already-checked return path (`returnPathSchema`), sent back with the form. */
  next: string;
  /** Why the visitor was sent to log in (specs/007-checkout FR-002); shows a short note. */
  reason?: LoginReason;
  /** A product a guest chose with a heart, saved after logging in (specs/016-wishlist research R5). */
  wishlistProduct?: string;
  /** Present when Google login is on (specs/021-google-login FR-006). */
  google?: GoogleLoginOptions;
};

/** Login form (US2). On success it refreshes the header session, then returns the user. */
export function LoginForm({ next, reason, wishlistProduct, google }: LoginFormProps) {
  const t = useTranslations("auth");
  const errorText = useErrorText();
  const router = useRouter();
  const { refetch } = useSession();
  const [state, formAction, , locale] = useAuthAction(loginAction);

  useEffect(() => {
    if (state.status !== "success" || !state.redirectTo) return;
    const { redirectTo, redirectLocale } = state;
    let cancelled = false;
    void (async () => {
      await refetch();
      if (!cancelled) router.replace(redirectTo, { locale: redirectLocale });
    })();
    return () => {
      cancelled = true;
    };
  }, [state, refetch, router]);

  const error = state.status === "error" ? state : null;
  const fieldError = (field: "email" | "password") => {
    const key = error?.fieldErrors?.[field];
    return key ? errorText(key) : undefined;
  };
  const forgotPasswordLink = (
    <TextLink kind="single" href="/forgot-password" className="self-start text-[15px]">
      {t("login.forgotPassword")}
    </TextLink>
  );

  return (
    <AuthFrame heading={t.rich("login.heading", { em: (chunks) => <em>{chunks}</em> })} lead={t("login.lead")}>
      {reason ? (
        <Alert role="status" data-slot="login-reason" icon={LockIcon} className="mb-5">
          <AlertDescription>{t(`login.reasons.${reason}`)}</AlertDescription>
        </Alert>
      ) : null}

      {google ? <GoogleLoginSection from="login" next={next} wishlistProduct={wishlistProduct} error={google.error} /> : null}

      {error?.formError ? (
        <div className="mb-5">
          <FormAlert focusKey={state.nonce} message={errorText(error.formError, error.retryAfterSeconds)}>
            {error.formError === "invalidCredentials" || error.formError === "tooManyAttempts"
              ? forgotPasswordLink
              : null}
            {error.formError === "emailNotVerified" && error.values?.email ? (
              <ResendVerificationForm email={error.values.email} submitLabelKey="resendLink" />
            ) : null}
          </FormAlert>
        </div>
      ) : null}

      <form action={formAction} className="flex flex-col gap-[18px]" noValidate>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="next" value={next} />
        {wishlistProduct ? <input type="hidden" name="wishlistProduct" value={wishlistProduct} /> : null}
        <FormField
          id="login-email"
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
          id="login-password"
          name="password"
          label={t("fields.password")}
          autoComplete="current-password"
          maxLength={PASSWORD_MAX_LENGTH}
          error={fieldError("password")}
        />
        {forgotPasswordLink}
        <SubmitButton label={t("login.submit")} pendingLabel={t("login.pending")} />
      </form>

      <CardFoot>
        {t("login.newHere")}{" "}
        <TextLink kind="inline" href="/signup" className="font-medium">
          {t("login.createAccount")}
        </TextLink>
      </CardFoot>
    </AuthFrame>
  );
}
