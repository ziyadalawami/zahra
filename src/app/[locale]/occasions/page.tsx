import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { OccasionGrid } from "@/components/occasions/occasion-grid";
import { OccasionsClose } from "@/components/occasions/occasions-close";
import { PageOpening } from "@/components/layout/page-opening";
import { resolveLocale } from "@/i18n/resolve-locale";
import { localizeOccasion } from "@/lib/catalog/localize";
import { getOccasionProductCounts, getOccasions } from "@/lib/catalog/queries";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = { params: Promise<{ locale: string }> };

// Prerendered from the database and refreshed every five minutes (004 research R6).
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "occasions" });
  return buildPageMetadata({
    title: t("title"),
    description: t("description"),
    href: "/occasions",
  });
}

/**
 * Every occasion (specs/005-shop-discovery US1, FR-005; specs/026-shop-and-product FR-019, board
 * `ShopOccasions`): the page opening, the eight occasions, each with its own studio photo
 * (constitution VII: real flowers lead) and its number of products, then the way to the whole shop.
 */
export default async function OccasionsPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "occasions" });
  const [rows, counts] = await Promise.all([getOccasions(), getOccasionProductCounts()]);
  const occasions = rows.map((occasion) => localizeOccasion(occasion, locale));
  const countLabels = new Map(
    occasions.map((occasion) => [occasion.slug, t("productCount", { count: counts.get(occasion.slug) ?? 0 })]),
  );

  return (
    <>
      <PageOpening
        id="occasions-title"
        slot="occasions-intro"
        title={t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}
        lead={t("intro")}
      />
      <div className="bg-accent">
        <div className="page-wrap pt-14 pb-24">
          <OccasionGrid occasions={occasions} label={t("listLabel")} countLabels={countLabels} />
        </div>
      </div>
      <OccasionsClose />
    </>
  );
}
