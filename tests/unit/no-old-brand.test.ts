import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Replace, don't layer (specs/024-brand-foundation research R18, FR-003, SC-003): the old brand's
 * colours, classes and pieces are gone from the code once their replacement is in.
 */
const ROOT = join(import.meta.dirname, "..", "..");
const SCANNED_DIRS = ["src", "scripts"];
const SOURCE_FILE = /\.(ts|tsx|css|mjs|js)$/;

/** The old palette's values that have no place in the new one (data-model.md §1). */
const OLD_COLOURS = ["#74625f", "#eee1dc", "#f8e7e4", "#7d3a45", "#5f7357", "#f5eeea", "#b42318", "#3f4c3d"];

/** Classes and button variants the new pieces removed. */
const OLD_CLASSES = /(?<![\w-])(text-leaf|bg-leaf|border-leaf|fill-leaf|stroke-leaf)(?![\w-])|variant="(secondary|link)"/;

/**
 * Old pieces, each switched on (`removed: true`) by the task that deletes it. Until then the name
 * is still in use and its check is skipped.
 */
const REMOVED_COMPONENTS: { name: string; removed: boolean; task: string }[] = [
  { name: "PageIntro", removed: true, task: "T044" },
  { name: "PageEyebrow", removed: true, task: "T044" },
  { name: "PAGE_TITLE_CLASSES", removed: true, task: "T044" },
  { name: "TwinWord", removed: true, task: "T034" },
  { name: "getTwinLocale", removed: true, task: "T034" },
  { name: "BloomMark", removed: true, task: "T033" },
  { name: "AnimatedBloomMark", removed: true, task: "T033" },
  { name: "BloomShape", removed: true, task: "T033" },
  { name: "bloom-geometry", removed: true, task: "T033" },
  // specs/025-home-and-story T029: the old steps drawings and their scroll and hover helpers.
  { name: "InViewStage", removed: true, task: "025 T029" },
  { name: "StepsHover", removed: true, task: "025 T029" },
  { name: "step-illustrations", removed: true, task: "025 T029" },
  { name: "flower-drawings", removed: true, task: "025 T029" },
  { name: "arch-window-reveal", removed: true, task: "025 T029" },
  // specs/026-shop-and-product T041: the old listing and occasion pieces and the menu's shade.
  { name: "OccasionHeader", removed: true, task: "026 T041" },
  { name: "MobileFilters", removed: true, task: "026 T041" },
  { name: "ListingResultsBar", removed: true, task: "026 T041" },
  { name: "mobile-menu-shade", removed: true, task: "026 T041" },
  // specs/027-cart-and-checkout T029: the date popover and the ids the address picker wrote to.
  { name: "PopoverContent", removed: true, task: "027 T029" },
  { name: "popover-content", removed: true, task: "027 T029" },
  { name: "ADDRESS_SOURCE_INPUT_ID", removed: true, task: "027 T029" },
  { name: "SAVE_ADDRESS_ROW_ID", removed: true, task: "027 T029" },
  // specs/028-account-auth-errors T031: the old login panel, error page and wishlist card.
  { name: "AuthPanel", removed: true, task: "028 T031" },
  { name: "AUTH_HEADING_CLASSES", removed: true, task: "028 T031" },
  { name: "AUTH_LINK_CLASSES", removed: true, task: "028 T031" },
  { name: "ResetLinkInvalidPanel", removed: true, task: "028 T031" },
  { name: "PageSection", removed: true, task: "028 T031" },
  { name: "localizeWishlistItem", removed: true, task: "028 T031" },
  { name: "WishlistItemView", removed: true, task: "028 T031" },
  // specs/029-admin-pages T033: the old admin row and heading, the shadcn badge, the quiet tabs.
  { name: '/admin-nav"', removed: true, task: "029 T033" },
  { name: "AdminPageHeader", removed: true, task: "029 T033" },
  { name: "badgeVariants", removed: true, task: "029 T033" },
  { name: "@utility text-link {", removed: true, task: "029 T033" },
  { name: 'look="quiet"', removed: true, task: "029 T033" },
  // specs/030-home-depth-motion T024: the home picks, their growing tag and the arched doorway.
  { name: "FeaturedProducts", removed: true, task: "030 T024" },
  { name: "PickCard", removed: true, task: "030 T024" },
  { name: "PickPhotos", removed: true, task: "030 T024" },
  { name: "pick-photos", removed: true, task: "030 T024" },
  { name: 'size="growing"', removed: true, task: "030 T024" },
  { name: "arch-door", removed: true, task: "030 T024" },
];

function sourceFiles(): { path: string; text: string }[] {
  return SCANNED_DIRS.flatMap((dir) =>
    readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" })
      .filter((file) => SOURCE_FILE.test(file))
      .map((file) => ({ path: `${dir}/${file.replaceAll("\\", "/")}`, text: readFileSync(join(ROOT, dir, file), "utf8") })),
  );
}

describe("no old brand (024 FR-003, SC-003)", () => {
  const files = sourceFiles();

  it("uses none of the old colours", () => {
    const hits = files.flatMap(({ path, text }) =>
      OLD_COLOURS.filter((hex) => text.toLowerCase().includes(hex)).map((hex) => `${path} → ${hex}`),
    );
    expect(hits).toEqual([]);
  }, 30_000);

  it("uses none of the removed classes or button variants", () => {
    const hits = files.flatMap(({ path, text }) =>
      text.split("\n").flatMap((line, index) => {
        const match = OLD_CLASSES.exec(line);
        return match ? [`${path}:${index + 1} → "${match[0]}"`] : [];
      }),
    );
    expect(hits).toEqual([]);
  }, 30_000);

  for (const { name, removed, task } of REMOVED_COMPONENTS) {
    it.skipIf(!removed)(`no longer uses ${name} (removed by ${task})`, () => {
      const hits = files.filter(({ text }) => text.includes(name)).map(({ path }) => path);
      expect(hits).toEqual([]);
    });
  }
});
