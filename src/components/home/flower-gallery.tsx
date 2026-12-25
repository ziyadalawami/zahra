import Image, { type StaticImageData } from "next/image";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import bicycle from "@/assets/images/gallery/bicycle.jpg";
import gardenBench from "@/assets/images/gallery/garden-bench.jpg";
import kitchen from "@/assets/images/gallery/kitchen.jpg";
import picnic from "@/assets/images/gallery/picnic.jpg";
import windowSeat from "@/assets/images/gallery/window-seat.jpg";
import { MOMENT_PLACES } from "@/lib/home/moments-flow";
import { softPlaceholder } from "@/lib/soft-placeholder";
import { cn } from "@/lib/utils";
import { MomentsRow } from "./moments-row";
import { SectionHeading } from "./section-heading";
import { PlantRow, WallLeaf } from "./wall-decor";

type GalleryPhotoId = "bicycle" | "gardenBench" | "kitchen" | "windowSeat" | "picnic";

type GalleryPhoto = {
  /** Also the message key: `home.gallery.photos.<id>` and `home.gallery.labels.<id>`. */
  id: GalleryPhotoId;
  image: StaticImageData;
  /** Which part of the photo stays in view when its frame crops it. */
  focus: string;
};

/** In the order they pass; each stands at the same number in `MOMENT_PLACES`. */
const PHOTOS: readonly GalleryPhoto[] = [
  { id: "windowSeat", image: windowSeat, focus: "object-[50%_55%]" },
  { id: "bicycle", image: bicycle, focus: "object-[70%_62%]" },
  { id: "gardenBench", image: gardenBench, focus: "object-[50%_60%]" },
  { id: "kitchen", image: kitchen, focus: "object-[45%_45%]" },
  { id: "picnic", image: picnic, focus: "object-[50%_60%]" },
];

/**
 * "Made for your moments" (specs/030-home-depth-motion FR-011, FR-020 to FR-022, mock look A): the
 * wall that rises in front of the shop window, a sill with plants along its top, and five everyday
 * scenes with flowers standing in a drawn garden. Sources are in src/assets/images/CREDITS.md; the
 * photos show no people (constitution VII). Each one drifts a little closer on hover
 * (`photo-zoom`). The space above the plants is clear, so the window shows through it and its
 * button still works there.
 */
export async function FlowerGallery() {
  const t = await getTranslations("home.gallery");
  return (
    <section
      data-slot="home-gallery"
      aria-labelledby="home-gallery-title"
      className="skip-offscreen pointer-events-none relative z-1 overflow-x-clip pt-[calc(150*var(--u)+60px)] [--section-height:930px]"
    >
      <div className="relative z-2 flex items-end justify-between px-[max(14px,5vw)]">
        <PlantRow
          plants={[
            { plant: "evergreen", phone: 236, desktop: 250 },
            { plant: "crimson", desktop: 236 },
          ]}
        />
        <PlantRow
          className="flex-row-reverse lg:flex-row"
          plants={[
            { plant: "harvest", phone: 190, desktop: 214 },
            { plant: "haworthia", phone: 172, desktop: 196 },
          ]}
        />
      </div>
      <div aria-hidden="true" className="wall-sill relative z-1" />
      <div className="pointer-events-auto relative isolate bg-accent pt-[104px] lg:pt-[136px]">
        <WallLeaf side="end" className="end-0 top-10 -z-1 w-[min(64vw,760px)]" />
        <WallLeaf side="start" className="start-[-3vw] top-[52%] -z-1 w-[min(60vw,640px)] opacity-10" />
        <div className="page-wrap">
          <SectionHeading
            id="home-gallery-title"
            title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
            body={t("body")}
            align="center"
          />
        </div>
        <MomentsRow label={t("rowLabel")}>
          <ul>
            {PHOTOS.map((photo, index) => {
              const place = MOMENT_PLACES[index];
              return (
                <li
                  key={photo.id}
                  className="moment group"
                  style={
                    {
                      "--x-phone": place.phoneX,
                      "--x-desktop": place.desktopX,
                      "--w-phone": place.phoneWidth,
                      "--w-desktop": place.desktopWidth,
                      "--h": place.height,
                      "--b": place.bottom,
                    } as CSSProperties
                  }
                >
                  <div className="moment-photo relative isolate z-1 size-full overflow-hidden rounded-lg bg-photo-ground">
                    <Image
                      src={photo.image}
                      alt={t(`photos.${photo.id}`)}
                      fill
                      sizes="(min-width: 1024px) 600px, 320px"
                      placeholder={softPlaceholder(photo.image)}
                      className={cn("object-cover photo-zoom", photo.focus)}
                    />
                  </div>
                  <span className={cn("moment-label", index % 2 === 1 ? "start-[62%]" : "start-[12%]")}>
                    {t(`labels.${photo.id}`)}
                  </span>
                </li>
              );
            })}
          </ul>
        </MomentsRow>
      </div>
    </section>
  );
}
