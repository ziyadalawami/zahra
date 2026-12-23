import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/layout/button-link";

/** In the card for a used, replaced, expired or malformed reset link (FR-024): why, and a new one. */
export function ResetLinkInvalid() {
  const t = useTranslations("auth");
  return (
    <>
      <p className="text-center">{t("errors.linkInvalid")}</p>
      <ButtonLink href="/forgot-password" className="mt-6 w-full">
        {t("resetPassword.requestNew")}
      </ButtonLink>
    </>
  );
}
