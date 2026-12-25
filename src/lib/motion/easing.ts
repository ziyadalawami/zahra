/** The small number helpers the moving pieces share. A `share` is 0 to 1. */

export function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function lerp(from: number, to: number, share: number): number {
  return from + (to - from) * share;
}

export function easeOutCubic(share: number): number {
  return 1 - (1 - clamp(share)) ** 3;
}

export function easeOutQuint(share: number): number {
  return 1 - (1 - share) ** 5;
}
