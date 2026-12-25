import { getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import { ButtonLink } from "@/components/layout/button-link";
import { SHELF_PLACES } from "@/lib/home/shelf-flowers";
import type { FilledShelfPlace } from "@/lib/home/shelf-places";
import { SectionHeading } from "./section-heading";
import { ShelfPause } from "./shelf-pause";
import { ShelfPlace } from "./shelf-place";
import { WindowLight } from "./wall-decor";

export type ShelfProduct = { slug: string; name: string; priceMinor: number };

type StudioShelfProps = { places: readonly FilledShelfPlace<ShelfProduct>[] };

/**
 * "On the studio shelf" on the home page (specs/030-home-depth-motion FR-030 to FR-039, mock
 * `.shelfroom`): products from the shop standing in vases on a dark wooden shelf, four in a row on
 * desktop and two shelves of two on phones. The last shelf is where the dark wall ends; its tags
 * hang in front of the light one below. Left out entirely when nothing can stand on it.
 */
export async function StudioShelf({ places }: StudioShelfProps) {
  if (places.length === 0) return null;
  const t = await getTranslations("home.shelf");

  return (
    <section
      data-slot="home-shelf"
      data-ground="dark"
      aria-labelledby="home-shelf-title"
      className="skip-offscreen relative isolate overflow-x-clip bg-pomegranate text-paper [--section-height:965px]"
    >
      <div className="absolute inset-0 -z-1 overflow-clip">
        <WindowLight className="start-[18%] top-[-6%] w-[min(110vw,860px)]" />
      </div>
      <div className="page-wrap pt-16 lg:flex lg:items-end lg:justify-between lg:gap-12 lg:pt-[88px]">
        <SectionHeading
          id="home-shelf-title"
          title={t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
          body={t("body")}
          bodyClassName="max-w-[420px]"
        />
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 lg:mt-0 lg:shrink-0">
          <ShelfPause pauseLabel={t("pause")} playLabel={t("play")} />
          <ButtonLink href="/shop" variant="outline">
            {t("viewAll")}
          </ButtonLink>
        </div>
      </div>
      <ul className="shelf lg:page-wrap">
        {places.map(({ place, flowers }, order) => (
          <ShelfPlace
            key={place}
            place={place}
            order={order}
            vase={SHELF_PLACES.find(({ id }) => id === place)?.vase ?? null}
            items={flowers.map(({ product, flower }) => ({
              slug: product.slug,
              name: product.name,
              price: <Price amountMinor={product.priceMinor} />,
              swapLabel: t("swap", { name: product.name }),
              nowLabel: t("now", { name: product.name }),
              flower,
            }))}
          />
        ))}
      </ul>
    </section>
  );
}
