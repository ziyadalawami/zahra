/** What the two movers of "Made for your moments" share (`useEndlessRow`, `useSwipedRow`). */

/** The row's parts that move; undefined when one is missing. */
export function findLayers(row: HTMLElement | null) {
  const track = row?.querySelector<HTMLElement>(".moments-track");
  const far = track?.querySelector<HTMLElement>(".moments-far");
  const near = track?.querySelector<HTMLElement>(".moments-near");
  return row && track && far && near ? { row, track, far, near } : undefined;
}

/**
 * Stands a photo or a canvas of flowers `lap` rows further on; 0 is its own place. A photo takes a
 * margin: a transform would shut its label in with it, behind the flowers in front.
 */
export function standInLap(element: HTMLElement, lap: number, isRtl: boolean) {
  const { style } = element;
  if (element instanceof HTMLCanvasElement) style.translate = lap ? `calc(${isRtl ? -lap : lap} * var(--row)) 0` : "";
  else style.marginInlineStart = lap ? `calc(${lap} * var(--row))` : "";
}

/** Measures again when the row changes size or its flowers are drawn. Returns a function that stops it. */
export function watchLayers(track: HTMLElement, measure: () => void): () => void {
  const sizes = new ResizeObserver(measure);
  const drawings = new MutationObserver(measure);
  sizes.observe(track);
  for (const garden of track.querySelectorAll(".drawn-garden")) drawings.observe(garden, { childList: true });
  return () => {
    sizes.disconnect();
    drawings.disconnect();
  };
}
