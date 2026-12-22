import type { Metadata } from "next";
import { InfoIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { PageOpening } from "@/components/layout/page-opening";
import { PRIVACY_SECTIONS, PrivacyContents } from "@/components/privacy/privacy-contents";
import { resolveLocale } from "@/i18n/resolve-locale";
import { env } from "@/lib/env";
import { formatCount, formatDate } from "@/lib/locale-format";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = { params: Promise<{ locale: string }> };

/** When the text below last changed; update it with the messages. */
const LAST_UPDATED = new Date("2026-12-03T12:00:00Z");

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "privacy" });
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    href: "/privacy",
  });
}

/**
 * Privacy (deployment, 2026-12-03; specs/025-home-and-story US4, board `StoryPrivacy`): what the
 * store keeps and who helps handle it, linked from the footer. Google asks for it before a login app
 * can be published. The dark opening carries the date the text last changed; the demonstration
 * notice comes first in its own box, then six numbered sections beside "On this page".
 */
export default async function PrivacyPage({ params }: PageProps) {
  await resolveLocale(params);
  const t = await getTranslations("privacy");
  const format = await getFormatter();

  return (
    <>
      <PageOpening
        id="privacy-title"
        slot="privacy-intro"
        title={<span className="block [&:lang(ar)]:pb-2 [&:lang(ar)]:leading-[1.3]">{t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}</span>}
        lead={t("body")}
      >
        <p data-slot="privacy-updated" className="label-text mt-5 text-paper/[.72]">
          {t("updated", { date: formatDate(format, LAST_UPDATED, env.STORE_TIME_ZONE) })}
        </p>
      </PageOpening>
      <div className="page-wrap pt-12 pb-[104px] lg:grid lg:grid-cols-[4fr_8fr] lg:items-start lg:gap-[72px]">
        <PrivacyContents />
        <div className="max-w-[680px]">
          <section
            data-slot="privacy-demo"
            aria-labelledby="privacy-demo-title"
            className="flex items-start gap-3 rounded-lg bg-kraft-light px-[22px] py-5"
          >
            <InfoIcon aria-hidden="true" strokeWidth={1.25} className="size-[22px] shrink-0 text-primary" />
            <div>
              <h2 id="privacy-demo-title" className="text-xl leading-[1.3] font-normal">
                {t("sections.demo.title")}
              </h2>
              <p className="mt-[6px] text-[15px] leading-normal">{t("sections.demo.body")}</p>
            </div>
          </section>
          {PRIVACY_SECTIONS.map((id, index) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-title`}
              className="mt-11 border-t border-border pt-11"
            >
              <p aria-hidden="true" className="font-display text-[15px] font-light text-primary [&:lang(en)]:tracking-[-0.025em]">
                {formatCount(format, index + 1).padStart(2, "0")}
              </p>
              <h2 id={`${id}-title`} className="mt-[6px] text-[30px] leading-[1.15] break-words [&:lang(ar)]:leading-[1.3]">
                {t(`sections.${id}.title`)}
              </h2>
              <p className="mt-[14px] text-[17px] leading-[1.7]">{t(`sections.${id}.body`)}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
