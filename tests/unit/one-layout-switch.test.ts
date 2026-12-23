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
  // 026 shop and product pages, search panel and phone menu
  "src/app/[locale]/shop/page.tsx",
  "src/app/[locale]/shop/[categorySlug]/page.tsx",
  "src/app/[locale]/occasions/page.tsx",
  "src/app/[locale]/occasions/[occasionSlug]/page.tsx",
  "src/app/[locale]/products/[productSlug]/page.tsx",
  "src/app/[locale]/products/[productSlug]/reviews/page.tsx",
  "src/components/cart/add-to-cart-form.tsx",
  "src/components/cart/card-add-form.tsx",
  "src/components/cart/quantity-stepper.tsx",
  "src/components/catalog/active-filters.tsx",
  "src/components/catalog/category-nav.tsx",
  "src/components/catalog/category-tabs-scroll.tsx",
  "src/components/catalog/few-matches.tsx",
  "src/components/catalog/filter-sheet.tsx",
  "src/components/catalog/flower-info.tsx",
  "src/components/catalog/listing-pagination.tsx",
  "src/components/catalog/listing-sort.tsx",
  "src/components/catalog/listing-summary.tsx",
  "src/components/catalog/product-delivery-facts.tsx",
  "src/components/catalog/product-gallery.tsx",
  "src/components/catalog/product-grid.tsx",
  "src/components/catalog/product-occasions.tsx",
  "src/components/catalog/related-products.tsx",
  "src/components/catalog/same-day-tile.tsx",
  "src/components/catalog/shop-filters.tsx",
  "src/components/catalog/shop-view.tsx",
  "src/components/layout/header-account.tsx",
  "src/components/layout/menu-foot.tsx",
  "src/components/layout/page-crumbs.tsx",
  "src/components/layout/recent-searches.tsx",
  "src/components/layout/search-box.tsx",
  "src/components/layout/search-occasions.tsx",
  "src/components/layout/search-results.tsx",
  "src/components/occasions/occasion-grid.tsx",
  "src/components/occasions/occasion-tile.tsx",
  "src/components/occasions/occasions-close.tsx",
  "src/components/occasions/other-occasions.tsx",
  "src/components/reviews/product-reviews.tsx",
  "src/components/reviews/rating-spread.tsx",
  "src/components/reviews/review-card.tsx",
  "src/components/ui/chip.tsx",
  // 027 cart and checkout
  "src/app/[locale]/cart/page.tsx",
  "src/app/[locale]/checkout/page.tsx",
  "src/app/[locale]/checkout/review/page.tsx",
  "src/app/[locale]/orders/[orderNumber]/page.tsx",
  "src/components/cart/cart-empty.tsx",
  "src/components/cart/cart-line-shell.tsx",
  "src/components/cart/cart-line.tsx",
  "src/components/cart/cart-notices.tsx",
  "src/components/cart/cart-summary.tsx",
  "src/components/checkout/address-fields.tsx",
  "src/components/checkout/checkout-address-notice.tsx",
  "src/components/checkout/checkout-cart-list.tsx",
  "src/components/checkout/checkout-details-form.tsx",
  "src/components/checkout/checkout-empty.tsx",
  "src/components/checkout/checkout-steps.tsx",
  "src/components/checkout/coupon-fields.tsx",
  "src/components/checkout/coupon-form.tsx",
  "src/components/checkout/delivery-charges.tsx",
  "src/components/checkout/delivery-date-field.tsx",
  "src/components/checkout/delivery-parts.tsx",
  "src/components/checkout/delivery-slot-field.tsx",
  "src/components/checkout/form-section.tsx",
  "src/components/checkout/gift-envelope.tsx",
  "src/components/checkout/gift-message-field.tsx",
  "src/components/checkout/order-limit-notice.tsx",
  "src/components/checkout/order-summary.tsx",
  "src/components/checkout/place-order-form.tsx",
  "src/components/checkout/saved-address-picker.tsx",
  "src/components/checkout/summary-tag.tsx",
  "src/components/checkout/two-columns.ts",
  "src/components/empty-state.tsx",
  "src/components/orders/cancel-order-form.tsx",
  "src/components/orders/order-confirmation.tsx",
  "src/components/orders/order-payment.tsx",
  "src/components/orders/order-timeline.tsx",
  "src/components/orders/payment-forms.tsx",
  "src/components/ui/alert.tsx",
  "src/components/ui/calendar.tsx",
  "src/components/ui/choice-card.tsx",
  "src/components/ui/input.tsx",
  "src/components/ui/textarea.tsx",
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
