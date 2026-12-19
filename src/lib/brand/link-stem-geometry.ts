/**
 * The stem under header, footer and single links (specs/024-brand-foundation research R8, the
 * "Decided details" board, contracts/board-css/links-z3.css): a fine wavy line that calms toward
 * its tip, one leaf near the tip, and a five-petal blossom at the tip. The numbers reproduce the
 * board's drawing point for point. Pure, so it is tested and drawn once on the server.
 */

/** The drawing's box: the stem is `STEM_WIDTH` long, and the blossom overhangs it. */
export const STEM_VIEW_BOX = "0 0 328 12";
export const STEM_BOX_WIDTH = 328;
export const STEM_BOX_HEIGHT = 12;
export const STEM_WIDTH = 320;

const MID = 6;
const WAVE_LENGTH = 90;
const WAVE_HEIGHT = 0.8;
/** The wave's phase, so the first crest falls where the board's does. */
const PHASE = -2;
/** Over this many units before the tip the wave calms to 45% of its height. */
const CALM = 18;
const LEAF_BEFORE_TIP = 11;
const LEAF_TURN = -38;
const BLOSSOM_FROM_TIP = 3.2;
const PETAL_RADIUS = 1.05;
const PETAL_DISTANCE = 1.75;
const EYE_RADIUS = 0.7;

const round = (value: number) => value.toFixed(2);

/** The stem's height at `x`, for a stem whose tip is at `end`. */
export function stemY(x: number, end: number): number {
  const calm = 0.45 + 0.55 * Math.min(1, (end - x) / CALM);
  return MID + WAVE_HEIGHT * calm * Math.sin((2 * Math.PI * (x + PHASE)) / WAVE_LENGTH);
}

export type StemDrawing = {
  /** The line, one point per unit from 0 to the tip. */
  path: string;
  /** Where the leaf sits and how it turns. */
  leafTransform: string;
  /** The leaf's own shape, drawn along +x from its foot. */
  leafPath: string;
  petals: { cx: string; cy: string; r: string }[];
  eye: { cx: string; cy: string; r: string };
};

export function stemDrawing(width: number = STEM_WIDTH): StemDrawing {
  const end = width - 3;
  const points: string[] = [];
  for (let x = 0; x <= end; x += 1) {
    points.push(`${x} ${round(stemY(x, end))}`);
  }
  const leafX = end - LEAF_BEFORE_TIP;
  const tipX = end + BLOSSOM_FROM_TIP;
  const petals = Array.from({ length: 5 }, (_, i) => {
    const angle = ((-90 + 72 * i) * Math.PI) / 180;
    return {
      cx: round(tipX + PETAL_DISTANCE * Math.cos(angle)),
      cy: round(MID + PETAL_DISTANCE * Math.sin(angle)),
      r: String(PETAL_RADIUS),
    };
  });
  return {
    path: `M${points.join(" L")}`,
    leafTransform: `translate(${leafX} ${round(stemY(leafX, end))}) rotate(${LEAF_TURN})`,
    leafPath: "M0 0Q3 -2 6.2 0Q3 2 0 0",
    petals,
    eye: { cx: round(tipX), cy: round(MID), r: String(EYE_RADIUS) },
  };
}
