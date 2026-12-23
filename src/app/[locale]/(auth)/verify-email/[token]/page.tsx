import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { AuthFrame, ResultTick } from "@/components/auth/auth-frame";
import { BackToLogin } from "@/components/auth/back-to-login";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";
import { ButtonLink } from "@/components/layout/button-link";
import { resolveLocale } from "@/i18n/resolve-locale";
import { verifyEmailToken } from "@/lib/auth/verify";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = { params: Promise<{ locale: string; token: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { token } = await params;
  const t = await getTranslations({ locale, namespace: "auth.verifyEmail" });
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    href: `/verify-email/${encodeURIComponent(token)}`,
    noIndex: true,
    noReferrer: true,
  });
}

/**
 * Verifies the email link on load and shows the result (US1, FR-008–FR-010). An expired or
 * invalid link offers a new one; a bad token is a 200 page, not a 404, so the user can recover.
 */
export default async function VerifyEmailPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { token } = await params;
  const t = await getTranslations({ locale, namespace: "auth.verifyEmail" });
  const result = await verifyEmailToken(token);

  const em = (chunks: ReactNode) => <em>{chunks}</em>;

  switch (result.kind) {
    case "verified":
    case "alreadyVerified": {
      const verified = result.kind === "verified";
      return (
        <AuthFrame heading={t.rich(verified ? "verifiedHeading" : "alreadyVerifiedHeading", { em })}>
          <ResultTick />
          <p className="text-center">{t(verified ? "verifiedBody" : "alreadyVerifiedBody")}</p>
          <ButtonLink href="/login" className="mt-6 w-full">
            {t("logIn")}
          </ButtonLink>
          <ButtonLink href="/shop" variant="outline" arrow={false} className="mt-[10px] w-full">
            {t("browseShop")}
          </ButtonLink>
        </AuthFrame>
      );
    }
    case "expired":
    case "invalid": {
      const expired = result.kind === "expired";
      return (
        <AuthFrame heading={t.rich(expired ? "expiredHeading" : "invalidHeading", { em })}>
          <p className="mb-[18px]">{t(expired ? "expiredBody" : "invalidBody")}</p>
          <ResendVerificationForm
            email={result.kind === "expired" ? result.email : undefined}
            showEmailField
            submitLabelKey="submitNewLink"
            variant="primary"
          />
          <BackToLogin label={t("backToLogin")} />
        </AuthFrame>
      );
    }
  }
}
