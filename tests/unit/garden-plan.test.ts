import { describe, expect, it } from "vitest";
import { planGarden, type GardenPlanInput } from "@/lib/garden/garden-plan";

// specs/030-home-depth-motion data-model.md §5.
const INPUT: GardenPlanInput = {
  seed: 23,
  width: 1440,
  height: 300,
  density: 2.7,
  kinds: ["cosmos", "rose", "grass", "sprig"],
  size: 1.3,
  tall: [238, 92],
  open: 0.5,
};

describe("planGarden", () => {
  it("gives the same garden for the same input, and another for another seed", () => {
    expect(planGarden(INPUT)).toEqual(planGarden(INPUT));
    expect(planGarden({ ...INPUT, seed: 24 })).not.toEqual(planGarden(INPUT));
  });

  it("never stands a stem outside its width", () => {
    for (const width of [320, 390, 1024, 2560]) {
      for (let seed = 1; seed <= 40; seed++) {
        const stems = planGarden({ ...INPUT, seed, width });
        expect(stems.length).toBeGreaterThan(0);
        for (const { x } of stems) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(width);
        }
      }
    }
  });

  it("follows the height given for each place, tallest first", () => {
    const stems = planGarden({ ...INPUT, tall: (share) => (share < 0.5 ? 200 : 0) });
    expect(stems.length).toBeGreaterThan(0);
    expect(stems.every(({ x }) => x < INPUT.width / 2)).toBe(true);
    expect(stems.map(({ height }) => height)).toEqual(stems.map(({ height }) => height).sort((a, b) => b - a));
  });

  it("opens every flower or none by itself when asked", () => {
    expect(planGarden({ ...INPUT, open: 1 }).every((stem) => stem.opensAlone)).toBe(true);
    expect(planGarden({ ...INPUT, open: 0 }).some((stem) => stem.canOpen && stem.opensAlone)).toBe(false);
  });
});
