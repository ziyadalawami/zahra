import { getTranslations } from "next-intl/server";
import { Price } from "@/components/catalog/price";
import { DrawnGarden } from "@/components/garden/drawn-garden";
import { ShelfPlace } from "@/components/home/shelf-place";
import { PickDrawing } from "@/components/home/step-drawings";
import { StepStage } from "@/components/home/step-stage";
import { SHELF_FLOWERS, SHELF_PLACES } from "@/lib/home/shelf-flowers";

/** Sample prices, in minor units. */
const PRICE_MINOR = 1200;

/**
 * The home page's studio shelf, a step drawing and a drawn garden (specs/030-home-depth-motion), for
 * the style guide: tap a flower, and point at the drawing and the garden.
 */
export async function ShelfSample() {
  const [t, tGuide] = await Promise.all([getTranslations("home"), getTranslations("styleGuide")]);
  const name = tGuide("cartSample.productName");
  return (
    <div className="space-y-10">
      <div data-ground="dark" className="relative isolate overflow-clip bg-pomegranate pt-8 text-paper">
        <ul className="shelf lg:page-wrap">
          {SHELF_PLACES.slice(0, 2).map(({ id, vase }, order) => (
            <ShelfPlace
              key={id}
              place={id}
              vase={vase}
              order={order}
              items={SHELF_FLOWERS.filter(({ place }) => place === id).map((flower) => ({
                slug: flower.slug,
                name,
                price: <Price amountMinor={PRICE_MINOR} />,
                swapLabel: t("shelf.swap", { name }),
                nowLabel: t("shelf.now", { name }),
                flower,
              }))}
            />
          ))}
        </ul>
      </div>
      <ol className="max-w-[300px]">
        <StepStage order={0} className="">
          <PickDrawing />
        </StepStage>
      </ol>
      <div data-garden-area="" className="relative h-[220px] overflow-clip bg-accent">
        <DrawnGarden
          layer="front"
          className="h-[200px]"
          seed={43}
          kinds={["blossom", "tulip", "rose", "cosmos", "spike", "bud", "daisy", "billy", "sprig", "grass"]}
          phone={{ density: 5, size: 0.95, tall: [132, 84] }}
          desktop={{ density: 2.7, size: 1.2, tall: [180, 110] }}
          open={0.42}
          push={0.5}
          reach={150}
          startAt={0.2}
        />
      </div>
    </div>
  );
}
