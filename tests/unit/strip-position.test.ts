import { describe, expect, it } from "vitest";
import { slideFromScroll } from "@/lib/home/strip-position";

describe("slideFromScroll (specs/025-home-and-story data-model.md §3)", () => {
  it("goes from the first photo to the last as the row scrolls to its end", () => {
    expect([0, 100, 200, 300].map((offset) => slideFromScroll(offset, 300, 4))).toEqual([0, 1, 2, 3]);
  });

  it("picks the nearest photo", () => {
    expect(slideFromScroll(49, 300, 4)).toBe(0);
    expect(slideFromScroll(51, 300, 4)).toBe(1);
  });

  it("reaches the last photo when the row can only scroll a little (a tablet)", () => {
    expect(slideFromScroll(464, 464, 4)).toBe(3);
  });

  it("ignores the sign, so Arabic's negative offsets work", () => {
    expect(slideFromScroll(-200, 300, 4)).toBe(2);
  });

  it("stays inside the row when a phone overscrolls", () => {
    expect(slideFromScroll(340, 300, 4)).toBe(3);
  });

  it("is 0 when nothing can scroll or there is at most one photo", () => {
    expect(slideFromScroll(0, 0, 4)).toBe(0);
    expect(slideFromScroll(10, -1, 4)).toBe(0);
    expect(slideFromScroll(100, 300, 1)).toBe(0);
    expect(slideFromScroll(100, 300, 0)).toBe(0);
  });
});
