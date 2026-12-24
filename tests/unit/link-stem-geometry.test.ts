import { describe, expect, it } from "vitest";
import { STEM_WIDTH, stemDrawing, stemY } from "@/lib/brand/link-stem-geometry";
import board from "./fixtures/link-stem-board.json";

// specs/024-brand-foundation research R8, FR-012: the link stem is the board's drawing.

describe("link stem geometry", () => {
  const drawing = stemDrawing();

  it("draws exactly the board's stem, leaf and blossom", () => {
    expect(drawing.path).toBe(board.path);
    expect(drawing.leafTransform).toBe(board.leafTransform);
    expect(drawing.petals).toEqual(board.petals);
    expect(drawing.eye).toEqual(board.eye);
  });

  it("runs from x 0 to three units before the stem's length", () => {
    const points = drawing.path.slice(1).split(" L");
    expect(points[0]?.startsWith("0 ")).toBe(true);
    expect(points.at(-1)?.startsWith(`${STEM_WIDTH - 3} `)).toBe(true);
  });

  it("never waves more than 0.8 from the middle, and calms toward the tip", () => {
    const end = STEM_WIDTH - 3;
    for (let x = 0; x <= end; x += 1) {
      expect(Math.abs(stemY(x, end) - 6)).toBeLessThanOrEqual(0.8);
    }
    // Over the last 18 units the wave is held to between 45% and 100% of its height.
    for (let x = end - 18; x <= end; x += 1) {
      expect(Math.abs(stemY(x, end) - 6)).toBeLessThanOrEqual(0.8 * (0.45 + (0.55 * (end - x)) / 18) + 1e-9);
    }
  });

  it("has one leaf and a five-petal blossom", () => {
    expect(drawing.petals).toHaveLength(5);
    expect(drawing.leafPath).toMatch(/^M0 0Q/);
  });
});
