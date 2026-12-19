import { getLocale, getTranslations } from "next-intl/server";
import { getDirection, getOtherLocale } from "@/i18n/locale-config";
import { cn } from "@/lib/utils";
import { AnimatedArchMark } from "./animated-arch-mark";

/**
 * The Zahra logo (specs/024-brand-foundation FR-019, the logo board): the gold arch mark beside
 * "Zahra" and "زهرة", both in Alexandria 400 at 22px and 8px apart, the page's own language
 * first. The mark's buds open while the pointer is on the logo link. Colour comes from the
 * ground (paper on the pomegranate header). The drawn parts are hidden from assistive tech, which
 * reads the full store name instead.
 */
export async function SiteLogo({ className }: { className?: string }) {
  const locale = await getLocale();
  const twinLocale = getOtherLocale(locale === "ar" ? "ar" : "en");
  const [t, tTwin] = await Promise.all([
    getTranslations("common"),
    getTranslations({ locale: twinLocale, namespace: "common" }),
  ]);

  return (
    <span data-slot="site-logo" className={cn("inline-flex items-center gap-2", className)}>
      <span className="sr-only">{t("storeName")}</span>
      <AnimatedArchMark height={26} className="text-gold" />
      <span aria-hidden="true" className="flex items-center gap-2 font-display text-[22px] leading-none font-normal">
        <span className="[&:lang(en)]:tracking-[-0.01em]">{t("logoWord")}</span>
        <span lang={twinLocale} dir={getDirection(twinLocale)} className="[&:lang(en)]:tracking-[-0.01em]">
          {tTwin("logoWord")}
        </span>
      </span>
    </span>
  );
}
