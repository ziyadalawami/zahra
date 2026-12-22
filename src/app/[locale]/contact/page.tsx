import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactHelp } from "@/components/contact/contact-help";
import { ContactIntro } from "@/components/contact/contact-intro";
import { ContactWays } from "@/components/contact/contact-ways";
import { resolveLocale } from "@/i18n/resolve-locale";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "contact" });
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    href: "/contact",
  });
}

/**
 * Contact (specs/025-home-and-story US3, board `StoryContact`): the opening with its arched still
 * life, the four ways to reach the studio, then quick answers to the questions customers ask most.
 * There is no contact form; the details are stand-ins kept in `src/lib/store-contact.ts`.
 */
export default async function ContactPage({ params }: PageProps) {
  await resolveLocale(params);
  return (
    <>
      <ContactIntro />
      <ContactWays />
      <ContactHelp />
    </>
  );
}
