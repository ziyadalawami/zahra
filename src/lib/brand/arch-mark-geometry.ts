/**
 * The arch mark (specs/024-brand-foundation research R6, contracts/board-css/logo.js): an arched
 * window with a flowering sprig cut out of it, three blossoms that open from buds. The numbers
 * reproduce the board's script, so the same drawing comes out for every `p`. Pure, so it is
 * tested and drawn on the server; the header's logo redraws it while it opens.
 */

/** The arch, cut by the mask below. */
export const ARCH_PATH = "M20 98V46A30 30 0 0 1 80 46V98Z";
export const ARCH_VIEW_BOX = "16 10 68 90";
export const ARCH_BOX_WIDTH = 68;
export const ARCH_BOX_HEIGHT = 90;
/** The sprig sits 5 units lower than its own coordinates. */
export const SPRIG_TRANSFORM = "translate(0 5)";
export const STEM_STROKE_WIDTH = 3.2;
/** The main stem and its two side shoots. */
export const STEM_PATHS = [
  "M50 99C50 80 48 62 52 42C53 36 55 32 57 29",
  "M50 70C45 64 41 60 37 58",
  "M51 52C56 48 60 46 64 45",
] as const;

/** Each blossom: centre x, centre y, radius, and how late it starts opening (lowest first). */
export const SPRIG = [
  [35, 55, 3.2, 0],
  [66, 43, 3.2, 0.08],
  [58, 26, 3.6, 0.16],
] as const;

/** Each blossom opens over this share of the whole movement. */
const BLOSSOM_SPAN = 0.84;
const OPEN_MS = 900;
const CLOSE_MS = 700;

/** One circle of the mask: `cut` removes the arch there, `fill` puts it back (the light eye). */
export type MarkCircle = { cx: string; cy: string; r: string; kind: "cut" | "fill" };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const fixed = (value: number) => value.toFixed(2);

export function easeOutCubic(t: number): number {
  return 1 - (1 - clamp(t)) ** 3;
}

/** One blossom at openness `q` (0 bud, 1 open): five petals, a centre and, once opening, an eye. */
export function blossomShapes(cx: number, cy: number, r: number, q: number): MarkCircle[] {
  const distance = r * 1.15 * lerp(0.36, 1, q);
  const petal = fixed(r * lerp(0.86, 1, q));
  const turn = lerp(-30, 0, q);
  const shapes: MarkCircle[] = [];
  for (let k = 0; k < 5; k += 1) {
    const angle = ((k * 72 + turn) * Math.PI) / 180;
    shapes.push({
      cx: fixed(cx + distance * Math.sin(angle)),
      cy: fixed(cy - distance * Math.cos(angle)),
      r: petal,
      kind: "cut",
    });
  }
  shapes.push({ cx: String(cx), cy: String(cy), r: fixed(r * 0.95), kind: "cut" });
  if (q > 0.02) shapes.push({ cx: String(cx), cy: String(cy), r: fixed(r * 0.55 * q), kind: "fill" });
  return shapes;
}

/** Every blossom's circles for the whole mark at openness `p` (0 to 1). */
export function markShapes(p: number): MarkCircle[] {
  return SPRIG.flatMap(([cx, cy, r, offset]) => blossomShapes(cx, cy, r, clamp((p - offset) / BLOSSOM_SPAN)));
}

/** How long a move from `from` to `to` takes: opening is slower than closing, short moves faster. */
export function durationFor(from: number, to: number): number {
  return (to > from ? OPEN_MS : CLOSE_MS) * Math.max(0.35, Math.abs(to - from));
}
