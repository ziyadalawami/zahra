import Image, { type StaticImageData } from "next/image";
import { getTranslations } from "next-intl/server";
import bicycle from "@/assets/images/gallery/bicycle.jpg";
import gardenBench from "@/assets/images/gallery/garden-bench.jpg";
import kitchen from "@/assets/images/gallery/kitchen.jpg";
import picnic from "@/assets/images/gallery/picnic.jpg";
import windowSeat from "@/assets/images/gallery/window-seat.jpg";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

type GalleryPhotoId = "bicycle" | "gardenBench" | "kitchen" | "windowSeat" | "picnic";

type GalleryPhoto = {
  /** Also the message key: `home.gallery.photos.<id>`. */
  id: GalleryPhotoId;
  image: StaticImageData;
  /** The photo's named place in the grid below. */
  area: string;
  /** Which part of the photo stays in view when the tile crops it. */
  focus: string;
  sizes: string;
};

// The tiles keep their heights (200 px, then 280 px) and crop their photos (object-cover), so the
// sizes are the photo's width inside its tile. The middle photo is cropped deeply: on phones it is
// drawn 731 px wide, and 400 px keeps a 3x phone on the 1200 px file, sharp enough at that size.
const SMALL = "(min-width: 1024px) 336px, 262px";
const TALL = "(min-width: 1024px) 1032px, 400px";

/*
 * The board's grid: one tall photo in the middle, two on each side. In Arabic it is mirrored.
 *   [ n ][ w ][ k ]
 *   [ b ][ w ][ p ]
 */
const PHOTOS: readonly GalleryPhoto[] = [
  { id: "windowSeat", image: windowSeat, area: "[grid-area:w]", focus: "object-[62%_50%]", sizes: TALL },
  { id: "bicycle", image: bicycle, area: "[grid-area:b]", focus: "object-[80%_60%]", sizes: SMALL },
  { id: "gardenBench", image: gardenBench, area: "[grid-area:n]", focus: "object-[50%_45%]", sizes: SMALL },
  { id: "kitchen", image: kitchen, area: "[grid-area:k]", focus: "object-[45%_55%]", sizes: SMALL },
  { id: "picnic", image: picnic, area: "[grid-area:p]", focus: "object-[45%_55%]", sizes: SMALL },
];

/**
 * The gallery, seen through an arched doorway (specs/025-home-and-story FR-012, board `Final`): a
 * sage door in the pomegranate wall, with a centred heading and five everyday scenes with flowers.
 * Sources are in src/assets/images/CREDITS.md; the photos show no people (constitution VII). Each
 * one drifts a little closer on hover (`photo-zoom`).
 */
export async function FlowerGallery() {
  const t = await getTranslations("home.gallery");
  return (
    <section data-slot="home-gallery" aria-labelledby="home-gallery-title" className="skip-offscreen bg-pomegranate pt-12 [--section-height:750px]">
      <div className="arch-door bg-accent pt-[104px] pb-12 lg:pt-[136px] lg:pb-[88px]">
        <div className="page-wrap">
          <SectionHeading
            id="home-gallery-title"
            title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
            body={t("body")}
            align="center"
          />
          <ul className="mt-8 grid grid-cols-[1fr_1.7fr_1fr] grid-rows-[200px_200px] gap-2 [grid-template-areas:'n_w_k'_'b_w_p'] lg:mt-14 lg:grid-cols-[1fr_1.9fr_1fr] lg:grid-rows-[280px_280px] lg:gap-4">
            {PHOTOS.map((photo) => (
              <li
                key={photo.id}
                className={cn("group relative isolate overflow-hidden rounded-lg bg-photo-ground", photo.area)}
              >
                <Image
                  src={photo.image}
                  alt={t(`photos.${photo.id}`)}
                  fill
                  sizes={photo.sizes}
                  placeholder={"blur"}
                  className={cn("object-cover photo-zoom", photo.focus)}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
