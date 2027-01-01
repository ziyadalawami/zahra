import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FlowerGallery } from "@/components/home/flower-gallery";
import { HomeHero } from "@/components/home/home-hero";
import { NoteBand } from "@/components/home/note-band";
import { ShopByOccasion } from "@/components/home/shop-by-occasion";
import { StudioShelf } from "@/components/home/studio-shelf";
import { StudioSteps } from "@/components/home/studio-steps";
import { SwayOnce } from "@/components/home/sway-once";
import { PhoneThreadToCard } from "@/components/home/thread-to-card";
import { WindowCover } from "@/components/home/window-cover";
import { resolveLocale } from "@/i18n/resolve-locale";
import { localizeName, localizeOccasion } from "@/lib/catalog/localize";
import { getOccasions } from "@/lib/catalog/queries";
import { shelfPlaces } from "@/lib/home/shelf-places";
import { getShelfProducts } from "@/lib/home/shelf-products";
import { buildPageMetadata } from "@/lib/page-metadata";

type PageProps = { params: Promise<{ locale: string }> };

// The shelf's products and the occasions come from the database; refreshed every five minutes like
// the catalog pages (004 research R6).
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale });
  // The layout's title template only applies to child segments, and this page shares
  // the layout's segment, so the template is applied here explicitly (FR-007).
  return buildPageMetadata({
    // A descriptive line rather than "Home", so search results say what the store is (SEO round
    // 2026-12-02).
    title: { absolute: t("metadata.titleTemplate").replace("%s", t("home.metaTitle")) },
    description: t("home.description"),
    href: "/",
  });
}

/**
 * The home page (specs/005-shop-discovery US4; specs/025-home-and-story US1;
 * specs/030-home-depth-motion): the studio photo, which holds still while the garden of moments
 * slides over it, the occasions, the studio shelf, how a bouquet is made, and the gift envelope that
 * opens as it scrolls past, with the thread that leads to it.
 */
export default async function HomePage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const [shelfProducts, occasions] = await Promise.all([getShelfProducts(), getOccasions()]);
  return (
    <>
      <WindowCover>
        <HomeHero />
        <FlowerGallery />
      </WindowCover>
      <ShopByOccasion occasions={occasions.map((occasion) => localizeOccasion(occasion, locale))} />
      <StudioShelf places={shelfPlaces(shelfProducts.map((row) => ({ ...row, name: localizeName(row, locale) })))} />
      <StudioSteps />
      <PhoneThreadToCard />
      <NoteBand />
      <SwayOnce />
    </>
  );
}
