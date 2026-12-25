import { describe, expect, it } from "vitest";
import { blossomShapes, durationFor, markShapes, SPRIG } from "@/lib/brand/arch-mark-geometry";
import { easeOutCubic } from "@/lib/motion/easing";
import board from "./fixtures/arch-mark-board.json";

/** The board's script writes black (cut) and white (eye) circles; ours names them. */
const asBoard = (p: number) =>
  markShapes(p).map(({ cx, cy, r, kind }) => ({ cx, cy, r, fill: kind === "cut" ? "black" : "white" }));

describe("arch mark geometry (024 research R6)", () => {
  it("draws exactly the board's circles closed, half open and open", () => {
    expect(asBoard(0)).toEqual(board.p0);
    expect(asBoard(0.5)).toEqual(board.p05);
    expect(asBoard(1)).toEqual(board.p1);
  });

  it("has no eye and the smallest petals when closed", () => {
    const shapes = markShapes(0);
    expect(shapes.some((shape) => shape.kind === "fill")).toBe(false);
    const [, , r] = SPRIG[0];
    expect(blossomShapes(0, 0, r, 0)[0]?.r).toBe((r * 0.86).toFixed(2));
  });

  it("gives every blossom an eye and full petals when open", () => {
    const shapes = markShapes(1);
    expect(shapes.filter((shape) => shape.kind === "fill")).toHaveLength(SPRIG.length);
    expect(shapes[0]?.r).toBe(SPRIG[0][2].toFixed(2));
  });

  it("opens the lowest blossom first", () => {
    const shapes = markShapes(0.1);
    // Blossom 1 (lowest) has started, so it has an eye; blossom 3 (top) has not.
    expect(shapes.slice(0, 7).some((shape) => shape.kind === "fill")).toBe(true);
    expect(shapes.slice(-6).some((shape) => shape.kind === "fill")).toBe(false);
  });

  it("times opening and closing like the board", () => {
    expect(durationFor(0, 1)).toBe(900);
    expect(durationFor(1, 0)).toBe(700);
    expect(durationFor(0.9, 1)).toBeCloseTo(315);
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(2)).toBe(1);
  });
});
