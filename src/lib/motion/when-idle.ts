/**
 * Runs `run` when the browser has nothing better to do, so it doesn't hold up the page while it
 * loads. Returns a function that calls it off. Safari has no `requestIdleCallback`.
 */
export function whenIdle(run: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const idle = window.requestIdleCallback(run, { timeout: 2000 });
    return () => window.cancelIdleCallback(idle);
  }
  const timer = setTimeout(run, 300);
  return () => clearTimeout(timer);
}
