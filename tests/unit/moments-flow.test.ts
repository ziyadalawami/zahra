import { describe, expect, it } from "vitest";
import { isBeforePhoto, MOMENT_PLACES, MOMENTS_WIDTH } from "@/lib/home/moments-flow";

// specs/030-home-depth-motion FR-020: the flowers stay low in front of the photos. How the row
// flows past is CSS, so it is checked in the browser (tests/e2e/home.spec.ts).
describe("isBeforePhoto", () => {
  it.each(["phone", "desktop"] as const)("is true in the middle of every photo and false between two (%s)", (layout) => {
    const width = MOMENTS_WIDTH[layout];
    const spans = MOMENT_PLACES.map((place) => {
      const start = layout === "phone" ? place.phoneX : place.desktopX;
      return { start, end: start + (layout === "phone" ? place.phoneWidth : place.desktopWidth) };
    });
    spans.forEach(({ start, end }, index) => {
      expect(isBeforePhoto((start + end) / 2, width, 1, layout)).toBe(true);
      const next = spans[index + 1];
      if (next) expect(isBeforePhoto((end + next.start) / 2, width, 1, layout)).toBe(false);
    });
  });
});
