import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/layout/button-link";
import { AuthFrame } from "./auth-frame";

/**
 * The page for a used, replaced, expired or malformed reset link (FR-024): why, and a new one.
 * `result` is set when it answers the form, so it is announced and takes the focus.
 */
export function ResetLinkInvalid({ result }: { result?: "heading" }) {
  const t = useTranslations("auth");
  return (
    <AuthFrame result={result} heading={t.rich("resetPassword.invalidHeading", { em: (chunks) => <em>{chunks}</em> })}>
      <p className="text-center">{t("errors.linkInvalid")}</p>
      <ButtonLink href="/forgot-password" className="mt-6 w-full">
        {t("resetPassword.requestNew")}
      </ButtonLink>
    </AuthFrame>
  );
}
