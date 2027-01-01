/**
 * Where the five photos of "Made for your moments" stand (specs/030-home-depth-motion FR-020,
 * from the mock's `r3.js`, look A), and how they pass as the page scrolls. Pure.
 */
type MomentPlace = {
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

/**
 * How softly the row answers the page's scroll ("Middle" of three the owner tried, 2026-12-31). Times
 * are the seconds in which most of a change is made, speeds are px/s.
 */
export const SOFTNESS = {
  /** The row's speed for each px/s of the page, while that is slow. */
  gain: 0.7,
  /** The speed it comes near and never passes. */
  top: 560,
  /** Catching up with the page. */
  gather: 0.18,
  /** Losing speed once the page rests. */
  glide: 0.9,
  /** What it also loses each second, so it comes to rest instead of creeping on. */
  settle: 24,
  /** Rounds every change of speed: without it each notch of a mouse wheel is felt as a push. */
  round: 0.22,
} as const;

/** How much more slowly the flowers behind pass on a phone that swipes the row itself (`--far-drift`). */
export const FAR_DRIFT = 0.12;

/** In px/s, below zero on the way back: the page's speed, evened out; the speed the row makes for; its own. */
export type RowMotion = { page: number; aim: number; row: number };

export const STILL: RowMotion = { page: 0, aim: 0, row: 0 };

/** How much of a change that takes `time` is made in `seconds`. */
export const shareIn = (seconds: number, time: number) => 1 - Math.exp(-seconds / time);

/** The row's motion after `seconds` in which the page scrolled by `scrolled` px. */
export function nextRowMotion(motion: RowMotion, scrolled: number, seconds: number): RowMotion {
  const { gain, top, gather, glide, settle, round } = SOFTNESS;
  const page = motion.page + (scrolled / seconds - motion.page) * shareIn(seconds, gather);
  const wanted = top * Math.tanh((gain * page) / top);
  // It glides while the page is slower than the row. Turned round, the page brakes it only as much as
  // it moves: a page that settles back by a pixel mustn't stop the row.
  const speed = Math.abs(motion.aim);
  const pull = wanted * motion.aim > 0 ? Number(Math.abs(wanted) >= speed) : Math.min(1, Math.abs(wanted) / (speed || 1));
  let aim = motion.aim + (wanted - motion.aim) * shareIn(seconds, glide + (gather - glide) * pull);
  if (Math.abs(wanted) < Math.abs(aim)) aim -= Math.sign(aim) * Math.min(Math.abs(aim), settle * seconds);
  return { page, aim, row: motion.row + (aim - motion.row) * shareIn(seconds, round) };
}

/** `value` brought into 0 to `length`, for a row whose end meets its start. */
export function wrap(value: number, length: number): number {
  return ((value % length) + length) % length;
}

/** The lap in which a piece whose middle is at `middle` stands nearest to `centre`. */
export function lapNear(middle: number, centre: number, length: number): number {
  return Math.round((centre - middle) / length);
}
