import Image from "next/image";
import { ArrowUpRightIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { ArchWindow } from "@/components/arch-window";
import { ButtonLink } from "@/components/layout/button-link";
import { PendingLinkIndicator } from "@/components/layout/pending-link-indicator";
import { OCCASION_PHOTOS } from "@/components/occasions/occasion-photos";
import { Link } from "@/i18n/navigation";
import type { OccasionView } from "@/lib/catalog/localize";
import { formatStepNumber } from "@/lib/locale-format";
import { softPlaceholder } from "@/lib/soft-placeholder";
import { OccasionIndex } from "./occasion-index";
import { OccasionStrip } from "./occasion-strip";
import { SectionHeading } from "./section-heading";
import { PlantRow, WallLeaf } from "./wall-decor";

type ShopByOccasionProps = { occasions: readonly OccasionView[] };

/** How many occasions the home page shows; the rest are one link away. */
const HOME_OCCASION_COUNT = 4;

/**
 * "Shop by occasion" on the home page (specs/005-shop-discovery FR-032; specs/025-home-and-story
 * FR-013 to FR-015, board `Final`): the first four occasions on the gallery's sage ground,
 * with two plants at its foot (030 FR-011). Phones
 * and tablets get a row of arched photos to swipe (`OccasionStrip`); from `lg` the occasions are
 * large rows beside one arched window that shows the photo of the row under the pointer or focus
 * (`OccasionIndex`, CSS in globals.css under "occasion index"). Only one of the two is displayed,
 * so the other is neither read out nor focusable and its photos don't load.
 */
export async function ShopByOccasion({ occasions }: ShopByOccasionProps) {
  const shown = occasions.slice(0, HOME_OCCASION_COUNT);
  if (shown.length === 0) return null;
  const t = await getTranslations("home.occasions");
  const format = await getFormatter();

  return (
    <section
      data-slot="home-occasions"
      aria-labelledby="home-occasions-title"
      className="skip-offscreen relative isolate overflow-x-clip bg-accent pt-[72px] pb-[calc(210*var(--u)+24px)] [--section-height:970px] lg:pt-[104px]"
    >
      <WallLeaf side="end" className="end-0 top-[34%] -z-1 w-[min(60vw,700px)] opacity-[.09]" />
      <div className="page-wrap">
        <SectionHeading
          id="home-occasions-title"
          title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
          body={t("body")}
          action={
            <ButtonLink href="/occasions" variant="outline">
              {t("viewAll")}
            </ButtonLink>
          }
        />
      </div>

      <div className="lg:hidden">
        <OccasionStrip
          namesLabel={t("namesLabel")}
          shopLabel={t("shopThese")}
          occasions={shown.map((occasion) => ({
            slug: occasion.slug,
            name: occasion.name,
            description: occasion.description,
            photo: (
              <Image
                src={OCCASION_PHOTOS[occasion.slug]}
                // The link around it is named after the occasion.
                alt={""}
                fill
                sizes="300px"
                placeholder={softPlaceholder(OCCASION_PHOTOS[occasion.slug])}
                className="object-cover"
              />
            ),
          }))}
        >
          <ButtonLink href="/occasions" variant="ghost" className="fit-button h-11 px-0 hover:bg-transparent">
            {t("viewAll")}
          </ButtonLink>
        </OccasionStrip>
      </div>

      <OccasionIndex className="page-wrap mt-16 hidden grid-cols-[5fr_7fr] items-center gap-[72px] lg:grid">
        <ArchWindow decorative>
          {shown.map((occasion, index) => (
            <Image
              key={occasion.slug}
              src={OCCASION_PHOTOS[occasion.slug]}
              alt={""}
              fill
              sizes="(min-width: 1024px) 560px, 1px"
              placeholder={softPlaceholder(OCCASION_PHOTOS[occasion.slug])}
              data-occasion-photo={index}
              data-current={index === 0 ? "" : undefined}
              className="occasion-index-photo object-cover"
            />
          ))}
        </ArchWindow>

        <ul className="min-w-0 border-t border-border">
          {shown.map((occasion, index) => (
            <li key={occasion.slug} className="border-b border-border">
              <Link
                href={`/occasions/${occasion.slug}`}
                data-slot="occasion-tile"
                data-occasion-row={index}
                data-current={index === 0 ? "" : undefined}
                className="occasion-index-row relative flex items-center gap-6 py-[26px] text-inherit no-underline"
              >
                <span aria-hidden="true" className="w-8 shrink-0 font-display text-base font-light text-primary [&:lang(en)]:tracking-[-0.025em]">
                  {formatStepNumber(format, index)}
                </span>
                <span className="occasion-index-text flex min-w-0 flex-1 flex-col gap-[14px]">
                  <h3 className="text-[48px] leading-[1.1] break-words [&:lang(ar)]:leading-[1.2]">{occasion.name}</h3>
                  <span className="text-base leading-[1.25] text-muted-foreground">{occasion.description}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="occasion-index-arrow grid size-12 shrink-0 place-items-center rounded-full border border-border"
                >
                  {/* Mirrored for Arabic by its own transform, so the turn in CSS stays a plain `rotate`. */}
                  <ArrowUpRightIcon strokeWidth={1.25} className="size-[18px] rtl:-scale-x-100" />
                </span>
                <PendingLinkIndicator />
              </Link>
            </li>
          ))}
        </ul>
      </OccasionIndex>
      {/* Standing on the edge of the shelf's dark wall below. */}
      <PlantRow
        className="absolute end-[max(16px,6vw)] bottom-0 gap-[calc(6*var(--u))]"
        plants={[
          { plant: "haworthia", phone: 168, desktop: 168 },
          { plant: "harvest", phone: 206, desktop: 206 },
        ]}
      />
    </section>
  );
}
