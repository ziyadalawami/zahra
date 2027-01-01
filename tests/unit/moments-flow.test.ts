import { describe, expect, it } from "vitest";
import { isBeforePhoto, lapNear, MOMENT_PLACES, MOMENTS_WIDTH, nextRowMotion, SOFTNESS, STILL, wrap, type RowMotion } from "@/lib/home/moments-flow";

// specs/030-home-depth-motion FR-020: the flowers stay low in front of the photos.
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

// The animation round (2026-12-31): the row passes without an end and glides on when the page rests.
describe("nextRowMotion", () => {
  const FRAME = 1 / 60;
  const run = (from: RowMotion, scrolls: readonly number[]) =>
    scrolls.reduce((motion, scrolled) => nextRowMotion(motion, scrolled, FRAME), from);
  const rest = (frames: number) => Array<number>(frames).fill(0);

  it("goes with the page, down one way and up the other", () => {
    expect(run(STILL, [100]).row).toBeGreaterThan(0);
    expect(run(STILL, [-100]).row).toBeCloseTo(-run(STILL, [100]).row);
  });

  it("never passes its top speed, however fast the page goes", () => {
    expect(run(STILL, Array<number>(120).fill(400)).row).toBeLessThanOrEqual(SOFTNESS.top);
  });

  it("glides on when the page rests, longer after a fast scroll, and comes to rest", () => {
    const slow = run(STILL, [...Array<number>(30).fill(4), ...rest(30)]).row;
    const fast = run(STILL, [...Array<number>(30).fill(40), ...rest(30)]).row;
    expect(slow).toBeGreaterThan(20);
    expect(fast).toBeGreaterThan(slow);
    expect(run(STILL, [...Array<number>(30).fill(40), ...rest(400)]).row).toBeLessThan(3);
  });

  it("evens out the notches of a slow mouse wheel", () => {
    const notch = [...Array<number>(9).fill(100 / 9), ...rest(12)];
    let motion = run(STILL, Array.from({ length: 6 }, () => notch).flat());
    const speeds = notch.map((scrolled) => (motion = nextRowMotion(motion, scrolled, FRAME)).row);
    expect(Math.max(...speeds) / Math.min(...speeds)).toBeLessThan(1.1);
  });

  it("isn't stopped by a page that settles back by a pixel, but turns with a real scroll back", () => {
    const moving = run(STILL, [...Array<number>(30).fill(20), ...rest(20)]);
    expect(run(moving, [-1, ...rest(30)]).row).toBeGreaterThan(run(moving, rest(31)).row * 0.85);
    expect(run(moving, Array<number>(30).fill(-20)).row).toBeLessThan(0);
  });
});

describe("lapNear", () => {
  it("stands a piece within half a row of the middle of the screen, whichever way it is swiped", () => {
    for (const centre of [-5000, -701, 0, 195, 1400, 9000]) {
      for (const middle of [20, 700, 1410]) {
        expect(Math.abs(middle + lapNear(middle, centre, 1435) * 1435 - centre)).toBeLessThanOrEqual(1435 / 2);
      }
    }
  });
});

describe("wrap", () => {
  it("brings the end of the row round to its start, both ways", () => {
    expect(wrap(2130, 2125)).toBe(5);
    expect(wrap(-5, 2125)).toBe(2120);
  });
});
