/**
 * Where the five photos of "Made for your moments" stand (specs/030-home-depth-motion FR-020,
 * from the mock's `r3.js`, look A). Pure. How they flow past is in globals.css, "Moments".
 */
export type MomentPlace = {
  /** From the row's start edge, in the mock's units (`--wz`, globals.css "Moments"). */
  phoneX: number;
  desktopX: number;
  phoneWidth: number;
  desktopWidth: number;
  height: number;
  /** Its foot above the ground. */
  bottom: number;
};

export const MOMENT_PLACES: readonly MomentPlace[] = [
  { phoneX: 42, desktopX: 60, phoneWidth: 470, desktopWidth: 600, height: 390, bottom: 84 },
  { phoneX: 582, desktopX: 735, phoneWidth: 330, desktopWidth: 330, height: 460, bottom: 66 },
  { phoneX: 982, desktopX: 1135, phoneWidth: 350, desktopWidth: 350, height: 340, bottom: 96 },
  { phoneX: 1402, desktopX: 1555, phoneWidth: 330, desktopWidth: 330, height: 430, bottom: 72 },
  { phoneX: 1802, desktopX: 1955, phoneWidth: 470, desktopWidth: 430, height: 370, bottom: 88 },
];

/** The whole row's width in the same units; on desktop it is never less than 140% of the window. */
export const MOMENTS_WIDTH = { phone: 2314, desktop: 2450 } as const;
/** The drawn gardens' height in the same units. */
export const MOMENTS_GARDEN_HEIGHT = 480;

/** Whether a flower `x` px from the row's start edge stands in front of a photo, and so stays low. */
export function isBeforePhoto(x: number, rowWidth: number, unit: number, layout: "phone" | "desktop"): boolean {
  return MOMENT_PLACES.some((place) => {
    const start = ((layout === "phone" ? place.phoneX : place.desktopX) / MOMENTS_WIDTH[layout]) * rowWidth;
    const width = (layout === "phone" ? place.phoneWidth : place.desktopWidth) * unit;
    return x > start + 14 && x < start + width - 14;
  });
}
