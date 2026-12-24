"use client";

import { useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";
import { googleLoginAction } from "@/app/[locale]/(auth)/google-actions";
import { Button } from "@/components/ui/button";
import type { GoogleLoginFrom } from "@/lib/auth/google-rules";
import { FormAlert } from "./form-alert";
import { Spinner } from "./spinner";
import { useAuthAction } from "./use-auth-action";
import { useErrorText } from "./use-error-text";

/** Google's own "G", served unaltered (research R15, `src/assets/images/CREDITS.md`). */
const GOOGLE_MARK_SRC = "/images/brand/google-g.svg";

type GoogleLoginButtonProps = {
  from: GoogleLoginFrom;
  /** Already-checked return path, sent back with the form. */
  next: string;
  /** A product a guest chose with a heart, saved after logging in. */
  wishlistProduct?: string;
};

/**
 * "Log in / Sign up with Google" (specs/021-google-login US3, contracts/ui.md). A form posting to
 * the start action, so it works without JavaScript (FR-005); styled as part of the auth card, with
 * only Google's mark taken from Google (FR-002).
 */
export function GoogleLoginButton({ from, next, wishlistProduct }: GoogleLoginButtonProps) {
  const errorText = useErrorText();
  const [state, formAction, , locale] = useAuthAction(googleLoginAction);
  const error = state.status === "error" ? state : null;

  return (
    <form action={formAction} className="flex flex-col gap-5" data-slot="google-login">
      {error?.formError ? (
        <FormAlert focusKey={state.nonce} message={errorText(error.formError, error.retryAfterSeconds)} />
      ) : null}
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="from" value={from} />
      <input type="hidden" name="next" value={next} />
      {wishlistProduct ? <input type="hidden" name="wishlistProduct" value={wishlistProduct} /> : null}
      <GoogleSubmit from={from} />
    </form>
  );
}

function GoogleSubmit({ from }: { from: GoogleLoginFrom }) {
  const t = useTranslations("auth.google");
  const { pending } = useFormStatus();
  return <GoogleButtonView type="submit" pending={pending} label={t(from === "login" ? "login" : "signup")} pendingLabel={t("pending")} />;
}

type GoogleButtonViewProps = {
  label: string;
  pendingLabel: string;
  pending?: boolean;
  type?: "submit" | "button";
};

/**
 * The Google button's look, shared by the form and `/style-guide` (contracts/ui.md): the auth
 * card's full-width button (boards `.gbtn`), theme tokens only, Google's mark unaltered, and a label
 * that wraps rather than clips on narrow phones.
 */
export function GoogleButtonView({ label, pendingLabel, pending = false, type = "submit" }: GoogleButtonViewProps) {
  return (
    <Button
      type={type}
      variant="outline"
      full
      disabled={pending}
      aria-busy={pending}
      className="gap-3 bg-card whitespace-normal"
    >
      {pending ? (
        <Spinner className="size-5" />
      ) : (
        // A static brand file, not a content image: next/image would add nothing here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={GOOGLE_MARK_SRC} alt={""} width={20} height={20} className="size-5 shrink-0" />
      )}
      <span>{pending ? pendingLabel : label}</span>
    </Button>
  );
}
