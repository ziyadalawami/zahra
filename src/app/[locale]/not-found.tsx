import { getTranslations } from "next-intl/server";
import { ErrorArch, ErrorScene } from "@/components/error-scene";
import { ButtonLink } from "@/components/layout/button-link";

/**
 * Localized 404 page (FR-008). Rendered inside the `[locale]` layout, so the shared
 * header and footer appear and the language/direction match the URL.
 */
export default async function LocaleNotFound() {
  const t = await getTranslations("notFound");

  return (
    <ErrorScene
      mark={<ErrorArch />}
      label={t("eyebrow")}
      title={t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}
      body={t("description")}
    >
      <ButtonLink href="/shop" variant="paper">
        {t("goToShop")}
      </ButtonLink>
      <ButtonLink href="/" variant="outline" arrow={false}>
        {t("backHome")}
      </ButtonLink>
    </ErrorScene>
  );
}
