import { getTranslations } from "next-intl/server";
import { ErrorArch, ErrorScene } from "@/components/error-scene";
import { ButtonLink } from "@/components/layout/button-link";

/**
 * An admin page whose entry doesn't exist (specs/029-admin-pages research R2, FR-012). Only staff
 * reach it, because each page checks the role before it calls `notFound()`. It fills the window
 * without the admin frame or the shop's header, and reads nothing.
 */
export default async function AdminNotFound() {
  const t = await getTranslations("notFound");
  const tNav = await getTranslations("admin.nav");

  return (
    <main id="main-content">
      <ErrorScene
        fullWindow
        still
        mark={<ErrorArch />}
        label={t("eyebrow")}
        title={t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}
        body={t("description")}
      >
        <ButtonLink href="/admin" variant="paper">
          {tNav("dashboard")}
        </ButtonLink>
        <ButtonLink href="/shop" variant="outline" arrow={false}>
          {t("goToShop")}
        </ButtonLink>
      </ErrorScene>
    </main>
  );
}
