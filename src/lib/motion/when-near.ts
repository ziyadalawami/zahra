/**
 * Runs `run` once, when the element comes within `margin` (an observer's `rootMargin`) of the screen,
 * with its place at that moment. Returns a function that calls it off.
 */
export function whenNear(element: Element, margin: string, run: (box: DOMRectReadOnly) => void): () => void {
  const near = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry?.isIntersecting) return;
      near.disconnect();
      run(entry.boundingClientRect);
    },
    { rootMargin: margin },
  );
  near.observe(element);
  return () => near.disconnect();
}
