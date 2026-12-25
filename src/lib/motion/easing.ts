/** The small number helpers the moving pieces share (specs/030-home-depth-motion, `mock.js`). */

export function clamp(value: number, low = 0, high = 1): number {
  return Math.min(high, Math.max(low, value));
}

/** How far `value` is from `start` to `end`, 0 to 1. */
export function between(value: number, start: number, end: number): number {
  return clamp((value - start) / (end - start));
}

export function lerp(from: number, to: number, share: number): number {
  return from + (to - from) * share;
}

export function easeOutCubic(share: number): number {
  return 1 - (1 - share) ** 3;
}

export function easeOutQuint(share: number): number {
  return 1 - (1 - share) ** 5;
}
