import type { StaticImageData } from "next/image";
import blushRosePosy from "@/assets/images/shelf/blush-rose-posy.webp";
import blushRosePosyShadow from "@/assets/images/shelf/blush-rose-posy-shadow.webp";
import coralGardenRose from "@/assets/images/shelf/coral-garden-rose.webp";
import coralGardenRoseShadow from "@/assets/images/shelf/coral-garden-rose-shadow.webp";
import crimsonBloomBasket from "@/assets/images/shelf/crimson-bloom-basket.webp";
import crimsonBloomBasketShadow from "@/assets/images/shelf/crimson-bloom-basket-shadow.webp";
import evergreenDeskPlant from "@/assets/images/shelf/evergreen-desk-plant.webp";
import evergreenDeskPlantShadow from "@/assets/images/shelf/evergreen-desk-plant-shadow.webp";
import flameTulip from "@/assets/images/shelf/flame-tulip.webp";
import flameTulipShadow from "@/assets/images/shelf/flame-tulip-shadow.webp";
import ranunculusStems from "@/assets/images/shelf/ranunculus-stems.webp";
import ranunculusStemsShadow from "@/assets/images/shelf/ranunculus-stems-shadow.webp";
import sunsetTulips from "@/assets/images/shelf/sunset-tulips.webp";
import sunsetTulipsShadow from "@/assets/images/shelf/sunset-tulips-shadow.webp";
import tulipCarnival from "@/assets/images/shelf/tulip-carnival.webp";
import tulipCarnivalShadow from "@/assets/images/shelf/tulip-carnival-shadow.webp";
import vaseBudBack from "@/assets/images/shelf/vase-bud-back.webp";
import vaseBudFront from "@/assets/images/shelf/vase-bud-front.webp";
import vaseJarBack from "@/assets/images/shelf/vase-jar-back.webp";
import vaseJarFront from "@/assets/images/shelf/vase-jar-front.webp";
import vaseWideBack from "@/assets/images/shelf/vase-wide-back.webp";
import vaseWideFront from "@/assets/images/shelf/vase-wide-front.webp";
import vintageRoseGarden from "@/assets/images/shelf/vintage-rose-garden.webp";
import vintageRoseGardenShadow from "@/assets/images/shelf/vintage-rose-garden-shadow.webp";
import zebraHaworthiaPot from "@/assets/images/shelf/zebra-haworthia-pot.webp";
import zebraHaworthiaPotShadow from "@/assets/images/shelf/zebra-haworthia-pot-shadow.webp";

/**
 * What can stand on the home page's studio shelf (specs/030-home-depth-motion data-model.md §1).
 * Only products with a cut-out picture made for one of the four places are listed; which of them
 * show depends on stock (`shelf-places.ts`). Sizes are in the mock's units, which the CSS turns
 * into px (`--u`, globals.css "Studio shelf").
 */
export type ShelfVase = {
  back: StaticImageData;
  front: StaticImageData;
  width: number;
  height: number;
  /** From the vase's top down to the middle of its mouth. */
  mouth: number;
};

/** Without the blurred preview, which the shelf never shows but would send with the page. */
const plain = ({ src, width, height }: StaticImageData): StaticImageData => ({ src, width, height });

export const SHELF_PLACES = [
  { id: "bud", vase: { back: plain(vaseBudBack), front: plain(vaseBudFront), width: 119, height: 182, mouth: 7 } },
  { id: "wide", vase: { back: plain(vaseWideBack), front: plain(vaseWideFront), width: 199.5, height: 206, mouth: 14 } },
  // Plants and baskets stand in their own pots.
  { id: "pot", vase: null },
  { id: "jar", vase: { back: plain(vaseJarBack), front: plain(vaseJarFront), width: 178.5, height: 213.5, mouth: 12 } },
] as const satisfies readonly { id: string; vase: ShelfVase | null }[];

export type ShelfPlaceId = (typeof SHELF_PLACES)[number]["id"];

export type ShelfFlower = {
  /** The product it belongs to. */
  slug: string;
  /** The one place it fits. */
  place: ShelfPlaceId;
  picture: StaticImageData;
  shadow: StaticImageData;
  height: number;
  /** How much of it stands inside the vase. */
  dip: number;
  /** Where its stem is, as a share of the picture's width. */
  axis: number;
};

export const SHELF_FLOWERS: readonly ShelfFlower[] = [
  { slug: "coral-garden-rose", place: "bud", picture: plain(coralGardenRose), shadow: plain(coralGardenRoseShadow), height: 350, dip: 98, axis: 0.6 },
  { slug: "flame-tulip", place: "bud", picture: plain(flameTulip), shadow: plain(flameTulipShadow), height: 334, dip: 104, axis: 0.4 },
  { slug: "ranunculus-stems", place: "bud", picture: plain(ranunculusStems), shadow: plain(ranunculusStemsShadow), height: 318, dip: 122, axis: 0.51 },
  { slug: "tulip-carnival", place: "wide", picture: plain(tulipCarnival), shadow: plain(tulipCarnivalShadow), height: 334, dip: 170, axis: 0.49 },
  { slug: "sunset-tulips", place: "wide", picture: plain(sunsetTulips), shadow: plain(sunsetTulipsShadow), height: 346, dip: 120, axis: 0.51 },
  { slug: "evergreen-desk-plant", place: "pot", picture: plain(evergreenDeskPlant), shadow: plain(evergreenDeskPlantShadow), height: 262, dip: 0, axis: 0.52 },
  { slug: "crimson-bloom-basket", place: "pot", picture: plain(crimsonBloomBasket), shadow: plain(crimsonBloomBasketShadow), height: 252, dip: 0, axis: 0.51 },
  { slug: "zebra-haworthia-pot", place: "pot", picture: plain(zebraHaworthiaPot), shadow: plain(zebraHaworthiaPotShadow), height: 236, dip: 0, axis: 0.49 },
  { slug: "blush-rose-posy", place: "jar", picture: plain(blushRosePosy), shadow: plain(blushRosePosyShadow), height: 290, dip: 122, axis: 0.495 },
  { slug: "vintage-rose-garden", place: "jar", picture: plain(vintageRoseGarden), shadow: plain(vintageRoseGardenShadow), height: 316, dip: 116, axis: 0.49 },
];
