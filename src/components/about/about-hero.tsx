import Image from "next/image";
import { getTranslations } from "next-intl/server";
import intro from "@/assets/images/about/intro.jpg";
import { PageOpening } from "@/components/layout/page-opening";
import { softPlaceholder } from "@/lib/soft-placeholder";

/**
 * The About page's opening (specs/025-home-and-story FR-020, board `StoryAbout`): the dark page
 * opening, and the studio table's photo starting in the band and ending on the paper below. The
 * words and the photo keep their entrance.
 */
export async function AboutHero() {
  const t = await getTranslations("about");
  return (
    <div data-slot="about-hero">
      <PageOpening
        id="about-title"
        title={<span className="block max-w-[15ch]">{t.rich("heading", { em: (chunks) => <em>{chunks}</em> })}</span>}
        lead={<span className="block max-w-[520px] pt-[2px]">{t("body")}</span>}
        flush
        slow
      />
      <div className="bg-linear-to-b from-pomegranate from-55% to-background to-55%">
        <div className="page-wrap pt-9 lg:pt-14">
          <div className="relative aspect-[4/5] max-h-[492px] w-full overflow-hidden rounded-lg bg-photo-ground lg:aspect-[2/1] lg:max-h-none">
            <Image
              src={intro}
              alt={t("heroAlt")}
              fill
              preload
              // On phones the tall frame shows a middle slice of the wide photo.
              sizes="(min-width: 1440px) 1312px, (min-width: 1024px) 100vw, 220vw"
              placeholder={softPlaceholder(intro)}
              className="hero-photo-enter object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
