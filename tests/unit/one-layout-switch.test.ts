import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The boards switch from phone to desktop once; the site does it at Tailwind's `lg` (1024 px)
 * (specs/024-brand-foundation research R3, FR-002). Every file this feature creates or rewrites
 * uses only the phone style and `lg:`. Other steps are what broke tablet widths in the first try.
 * Pages not yet redesigned keep their old steps until their feature (025–029), so this lists the
 * rebuilt files, group by group.
 */
const NEW_PIECE_FILES = [
  // Group 1
  "src/components/ui/button.tsx",
  "src/components/ui/icon-button.tsx",
  "src/components/brand/link-stem.tsx",
  "src/components/layout/nav-link.tsx",
  "src/components/layout/text-link.tsx",
  // Group 2 (the footer keeps today's sizes, D-07, so it is not listed)
  "src/components/brand/arch-mark.tsx",
  "src/components/brand/animated-arch-mark.tsx",
  "src/components/brand/site-logo.tsx",
  "src/components/layout/site-header.tsx",
  "src/components/layout/main-nav.tsx",
  "src/components/layout/language-switch.tsx",
  "src/components/layout/header-search-toggle.tsx",
  "src/components/layout/mobile-menu.tsx",
  "src/components/cart/header-cart-link.tsx",
  // Group 3
  "src/components/layout/page-opening.tsx",
  "src/components/catalog/kraft-tag.tsx",
  "src/components/catalog/product-card.tsx",
  "src/components/catalog/product-grid-list.tsx",
  // 025 home and story pages
  "src/components/arch-window.tsx",
  "src/components/layout/button-link.tsx",
  "src/components/home/featured-products.tsx",
  "src/components/home/flower-gallery.tsx",
  "src/components/home/home-hero.tsx",
  "src/components/home/note-band.tsx",
  "src/components/home/occasion-index.tsx",
  "src/components/home/occasion-strip.tsx",
  "src/components/home/pick-card.tsx",
  "src/components/home/pick-photos.tsx",
  "src/components/home/section-heading.tsx",
  "src/components/home/shop-by-occasion.tsx",
  "src/components/home/step-drawings.tsx",
  "src/components/home/studio-steps.tsx",
  "src/components/about/about-close.tsx",
  "src/components/about/about-delivery.tsx",
  "src/components/about/about-hero.tsx",
  "src/components/about/about-journey.tsx",
  "src/components/contact/contact-help.tsx",
  "src/components/contact/contact-intro.tsx",
  "src/components/contact/contact-ways.tsx",
  "src/components/privacy/privacy-contents.tsx",
  "src/app/[locale]/privacy/page.tsx",
];

/** A Tailwind breakpoint prefix (`sm:px-4`), not an object key (`sm: "h-11"`). */
const OTHER_STEP = /(?<![\w-])(sm|md|xl|2xl|max-sm|max-md|max-lg|max-xl):(?=[\w[!&-])/;

describe("one layout switch (024 FR-002)", () => {
  it.each(NEW_PIECE_FILES)("%s uses only the phone style and lg:", (file) => {
    const lines = readFileSync(join(import.meta.dirname, "..", "..", file), "utf8").split("\n");
    const hits = lines.flatMap((line, index) => {
      const match = OTHER_STEP.exec(line);
      return match ? [`${file}:${index + 1} → "${match[0]}"`] : [];
    });
    expect(hits).toEqual([]);
  });
});
