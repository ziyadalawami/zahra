import { expect, test } from "./helpers/users";
import {
  BOARD_VALUES,
  DESKTOP_WIDTHS,
  GROUP_PAGES,
  PHONE_WIDTHS,
  expectedFor,
  type BoardValue,
  type Locale,
} from "./helpers/board-values";

// specs/024-brand-foundation research R2, FR-001, FR-004, SC-001, SC-004: every piece measured on
// the running site against its board's values, at phone and desktop widths, in both languages.

const GROUPS = {
  1: "group 1: colours, type, buttons, links",
  2: "group 2: logo, header, footer",
  3: "group 3: page opening, kraft tag, product card",
  4: "group 4: emails, previews, style guide",
} as const;

const WIDTHS = [...PHONE_WIDTHS, ...DESKTOP_WIDTHS];

type Rgba = [number, number, number, number];

/** sRGB channels (0–255) and alpha from `rgb()`/`rgba()` or the `oklab()` Tailwind's opacity
 * modifiers compute to, so a colour is compared by value, not by how the browser writes it. */
function parseColor(value: string): Rgba | null {
  const numbers = (value.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
  if (/^rgba?\(/.test(value)) {
    const [r = 0, g = 0, b = 0, a = 1] = numbers;
    return [r, g, b, a];
  }
  if (value.startsWith("oklab(")) {
    const [lightness = 0, a = 0, b = 0, alpha = 1] = numbers;
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const linear = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    const [r = 0, g = 0, bl = 0] = linear.map((c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
    return [r, g, bl, alpha];
  }
  return null;
}

function sameValue(property: string, actual: string, expected: string): boolean {
  if (actual === expected) return true;
  // A zero letter spacing computes to "normal" (CSS Text 4); the board writes it as 0.
  if (property === "letter-spacing" && [actual, expected].every((v) => v === "normal" || v === "0px")) return true;
  const a = parseColor(actual);
  const e = parseColor(expected);
  if (!a || !e) return false;
  return a.every((channel, i) => Math.abs(channel - (e[i] ?? 0)) <= (i === 3 ? 0.005 : 1));
}
const LOCALES: Locale[] = ["en", "ar"];

async function measure(page: import("@playwright/test").Page, entry: BoardValue): Promise<string> {
  const element = page.locator(entry.selector).first();
  await expect(element, `${entry.piece}: ${entry.selector}`).toBeAttached();
  return element.evaluate((node, property) => {
    if (property === "box-width" || property === "box-height") {
      const box = node.getBoundingClientRect();
      const size = property === "box-width" ? box.width : box.height;
      return `${Math.round(size * 100) / 100}px`;
    }
    return getComputedStyle(node).getPropertyValue(property);
  }, entry.property);
}

for (const [group, title] of Object.entries(GROUPS)) {
  const entries = BOARD_VALUES[Number(group) as 1 | 2 | 3 | 4];
  const pages = GROUP_PAGES[Number(group) as 1 | 2 | 3 | 4];

  test.describe(title, () => {
    for (const locale of LOCALES) {
      for (const width of WIDTHS) {
        const onPage = entries.filter((entry) => !entry.diff);
        if (onPage.length === 0) continue;

        test(`matches the boards at ${width}px (${locale})`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 });
          const byPage = new Map<string, BoardValue[]>();
          for (const entry of onPage) byPage.set(entry.page, [...(byPage.get(entry.page) ?? []), entry]);
          const misses: string[] = [];
          for (const [path, pageEntries] of byPage) {
            await page.goto(`/${locale}${path}`);
            for (const entry of pageEntries) {
              const expected = expectedFor(entry, width, locale);
              if (expected === undefined) continue;
              const actual = (await measure(page, entry)).trim();
              const ok =
                typeof expected === "string"
                  ? sameValue(entry.property, actual, expected)
                  : actual.includes(expected.contains);
              if (!ok) {
                misses.push(
                  `${entry.piece} ${entry.property}: board ${JSON.stringify(expected)}, site ${JSON.stringify(actual)} (${entry.selector})`,
                );
              }
            }
          }
          expect(misses, misses.join("\n")).toEqual([]);
        });
      }
    }

    for (const entry of entries.filter((item) => item.diff)) {
      test.skip(`${entry.piece} ${entry.property} is listed as ${entry.diff}`, () => {});
    }

    test("no page scrolls sideways from 320 to 1440 px (SC-004)", async ({ page }) => {
      // Two languages, six widths and every page of the group: one page load each.
      test.setTimeout(30_000 + pages.length * 2 * 6 * 5_000);
      for (const locale of LOCALES) {
        for (const width of [320, ...WIDTHS]) {
          await page.setViewportSize({ width, height: 900 });
          for (const path of pages) {
            await page.goto(`/${locale}${path}`);
            const overflow = await page.evaluate(
              () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
            );
            expect(overflow, `/${locale}${path} at ${width}px`).toBeLessThanOrEqual(0);
          }
        }
      }
    });
  });
}
