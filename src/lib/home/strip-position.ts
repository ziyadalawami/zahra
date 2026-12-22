/**
 * Which photo a sideways row is on (specs/025-home-and-story data-model.md §3, research R4): the
 * share of the way scrolled, mapped onto `count` evenly spread positions. On a tablet the row can't
 * scroll far enough to bring its last photo to the start, so photo widths alone would never reach
 * the last one. Arabic rows scroll to negative offsets, so only the distance counts.
 */
export function slideFromScroll(offset: number, maxOffset: number, count: number): number {
  if (count <= 1 || maxOffset <= 0) return 0;
  const share = Math.min(1, Math.abs(offset) / maxOffset);
  return Math.round(share * (count - 1));
}
