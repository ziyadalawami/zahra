import { ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ErrorArch, ErrorScene } from "@/components/error-scene";
import { Button } from "@/components/ui/button";
import { routing } from "@/i18n/routing";
import "./globals.css";

/**
 * Fallback 404 for requests that never reach a valid `[locale]` segment.
 * The root layout is a pass-through, so this renders its own document.
 */
const FALLBACK_LOCALE = routing.defaultLocale;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({ locale: FALLBACK_LOCALE, namespace: "notFound" });
  return { title: t("title") };
}

export default async function RootNotFound() {
  const t = await getTranslations({ locale: FALLBACK_LOCALE, namespace: "notFound" });

  return (
    <html lang={FALLBACK_LOCALE} dir="ltr">
      <body className="min-h-dvh antialiased">
        <main>
          <ErrorScene
            fullWindow
            mark={<ErrorArch />}
            label={t("eyebrow")}
            title={t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}
            body={t("description")}
          >
            {/* Plain links: there is no locale layout here for the site's own `Link`. */}
            <Button asChild variant="paper">
              <a href={`/${FALLBACK_LOCALE}/shop`}>
                {t("goToShop")}
                <ArrowRightIcon aria-hidden="true" strokeWidth={1.5} className="size-[18px]" />
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={`/${FALLBACK_LOCALE}`}>{t("backHome")}</a>
            </Button>
          </ErrorScene>
        </main>
      </body>
    </html>
  );
}
