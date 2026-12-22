import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COLOR_TOKENS, CONTRAST_PAIRS } from "@/lib/design-tokens";

const CSS = readFileSync(join(import.meta.dirname, "..", "..", "src", "app", "globals.css"), "utf8");

/** Colour values declared in the first `:root { … }` block of globals.css (hex or rgba). */
function readRootColors(): Map<string, string> {
  const root = /:root\s*\{([^}]*)\}/.exec(CSS)?.[1] ?? "";
  const colors = new Map<string, string>();
  for (const [, name, value] of root.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6}|rgba\([^)]*\))\s*;/g)) {
    colors.set(name, value);
  }
  return colors;
}

type Rgb = [number, number, number];

function rgbOf(hex: string): Rgb {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as Rgb;
}

/** A see-through colour drawn over a solid one, as the browser does. */
function mix(foreground: Rgb, alpha: number, background: Rgb): Rgb {
  return foreground.map((channel, i) => channel * alpha + background[i] * (1 - alpha)) as Rgb;
}

function relativeLuminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("theme tokens (specs/024-brand-foundation data-model.md, FR-007, SC-005)", () => {
  const cssColors = readRootColors();

  it("design-tokens.ts matches globals.css", () => {
    for (const token of COLOR_TOKENS) {
      expect(cssColors.get(token.name)?.toLowerCase(), token.name).toBe(token.value.toLowerCase());
    }
  });

  it.each(CONTRAST_PAIRS)(
    "$foreground (alpha $alpha) on $background meets $minRatio:1",
    ({ foreground, alpha, background, minRatio }) => {
      const fg = cssColors.get(foreground);
      const bg = cssColors.get(background);
      expect(fg, foreground).toMatch(/^#/);
      expect(bg, background).toMatch(/^#/);
      const bgRgb = rgbOf(bg ?? "");
      const fgRgb = alpha === undefined ? rgbOf(fg ?? "") : mix(rgbOf(fg ?? ""), alpha, bgRgb);
      expect(contrastRatio(fgRgb, bgRgb)).toBeGreaterThanOrEqual(minRatio);
    },
  );

  it("the known black/white pair is 21:1 (sanity check of the formula)", () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
  });
});
