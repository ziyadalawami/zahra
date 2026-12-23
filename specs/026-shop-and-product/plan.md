# Implementation Plan: Shop and Product Pages

**Branch**: `026-shop-and-product` | **Date**: 2026-12-22 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/026-shop-and-product/spec.md`

## Summary

Rebuild the shop, category, occasion, product and reviews pages, the filters, the search panel and the
phone menu from their boards, on the pieces from 024 and 025. The boards' own files are in
[contracts/boards/](contracts/boards/), [contracts/sections.md](contracts/sections.md) maps them to
components, and [contracts/text.md](contracts/text.md) holds the changed text in both languages. The new
parts are worked out from data the site already has: counts, suggestions and the rating spread. Live
search adds one small read-only address. It is built in one pass, and each page is compared once with
its board.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node >= 24

**Primary Dependencies**: Next.js 16.4.6 (App Router), React 19.3.0, Tailwind CSS 4.3.3, next-intl 4,
radix-ui 1.8.1 (the sheet), lucide-react 1.73.0, Zod 4. No new package.

**Storage**: PostgreSQL through Prisma, reads only; no schema change. Recent searches stay in the
browser's `localStorage`.

**Testing**: Vitest for the pure rules and guard tests; Playwright (Chromium) with axe for the pages.

**Target Platform**: the web store on Vercel, phones first.

**Project Type**: web application (one Next.js project).

**Performance Goals**: shop and product pages no slower than today on a phone (SC-009); search results
within one second of the last letter (SC-003).

**Constraints**: one layout switch at 1024px; no sideways scrolling from 320px; everything except live
results and recent searches works without JavaScript; no `loading.tsx` on these routes; product and
occasions pages stay prerendered; logical sides only; WCAG 2.2 AA; no new motion.

**Scale/Scope**: 7 page types, 3 panels, 2 languages; about 20 components rebuilt and 13 new.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* Constitution v1.6.0.

| Principle | How this plan meets it | Status |
|-----------|------------------------|--------|
| I. Bilingual by default | Every new line is in contracts/text.md in both languages, with six Arabic plural forms. Logical sides; arrows, sheet and gallery mirror. Search works on both names. | Pass |
| II. Type safety & server validation | The search address checks its input with Zod. Filters keep `parseShopQuery`. What `localStorage` holds is checked before use. | Pass |
| III. Mobile-first, clear UX | The phone layout is the base. Search says when it is loading, empty or failed; links keep `PendingLinkIndicator`. Everything works with the keyboard. | Pass |
| IV. Tested commerce logic | No price, stock or delivery rule changes. Counts, suggestions, spread, match and tile rules are pure tested functions. | Pass |
| V. Build only what is specified | Only the spec's parts. The board's "made to order" line and board-only motion are left out. | Pass |
| VI. Secure by default | The search address is read-only, returns only public product facts, never a stock number, and doesn't log the text. Buying, wishlist and review actions keep their checks. | Pass |
| VII. Visual design & content rules | Real product and occasion photos lead. No faces or religious content. | Pass |
| VIII. One currency, integer prices | Prices use `Price` or `formatStorePrice`, in search results too. | Pass |

**Re-check after Phase 1**: still passes, with nothing to justify.

## Project Structure

### Documentation (this feature)

```text
specs/026-shop-and-product/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1-R21
├── data-model.md        # counts, search, recent searches, spread
├── quickstart.md        # how to check the pages
├── contracts/
│   ├── sections.md      # board section -> component, behaviour, test hooks
│   ├── text.md          # changed and new text, English and Arabic
│   ├── search-api.md    # GET /api/search
│   └── boards/          # the boards' own files (canvas version 1797970114-15fc)
├── checklists/requirements.md
└── tasks.md             # next step (/speckit-tasks)
```

### Source Code (repository root)

```text
src/app/
├── globals.css                          # tabs, sheet, menu, search panel; old blocks removed
├── api/search/route.ts                  # new
└── [locale]/
    ├── shop/{page,[categorySlug]/page}.tsx
    ├── occasions/{page,[occasionSlug]/page}.tsx
    └── products/[productSlug]/{page,reviews/page}.tsx
src/components/
├── layout/
│   ├── page-opening.tsx                 # Arabic title height in one place
│   ├── page-crumbs.tsx                  # new, taken out of page-opening
│   ├── site-header.tsx, mobile-menu.tsx, header-account.tsx, nav-link.tsx
│   ├── header-search-toggle.tsx, search-box.tsx
│   ├── search-results.tsx, recent-searches.tsx   # new (client)
│   └── use-page-behind.ts               # new (client hook)
├── ui/{sheet.tsx, chip.tsx}             # sheet gains `side`; chip is new
├── catalog/
│   ├── shop-view, category-nav, category-tabs-scroll, shop-filters, active-filters,
│   │   listing-summary, listing-sort, listing-pagination, product-grid, product-grid-list,
│   │   product-card (photo widths only), product-gallery, product-delivery-facts, flower-info
│   ├── filter-sheet.tsx                 # was mobile-filters.tsx
│   └── same-day-tile, few-matches, product-occasions, related-products   # new
├── occasions/{occasion-grid,occasion-tile}.tsx, occasions-close.tsx, other-occasions.tsx
├── cart/add-to-cart-form.tsx, wishlist/wishlist-heart-form.tsx           # one buying row
├── reviews/{product-reviews,review-card,review-prompt,rating-summary}.tsx, rating-spread.tsx
└── about/{about-hero,about-delivery}.tsx, contact/contact-intro.tsx      # R7 and R19 only
                                         # privacy/page.tsx: R19 and one sentence (R11)
src/lib/
├── catalog/{shop-query,shop-page,queries,localize,search-text,product-morph}.ts
├── catalog/related-products.ts          # new pure rule
├── search/{search-products,recent-searches,log}.ts   # new
└── reviews/{review-queries,review-rules}.ts      # the spread
messages/en.json, messages/ar.json
tests/unit/   # shop-query, search-text, related-products, recent-searches, review-rules, guard lists
tests/e2e/    # the specs in quickstart.md, updated in place
CLAUDE.md, docs/plan.md                  # updated at the end
```

**Structure Decision**: the existing one-project layout. The only new folders are `src/lib/search/` and
`src/app/api/search/`.

## Build order

One pass, with no groups and no owner stops:

1. measure today's speed; pure rules with their unit tests; shared pieces (crumbs, chip, sheet, paging)
2. shop and category, then occasions
3. product, then all reviews
4. search, then the phone menu
5. remove what is no longer used, then tests, speed and docs

## Differences from the boards, kept on purpose

These go in the final report (FR-002), with anything else found while building.

| What | Why |
|------|-----|
| 24 products a page, all eight colours, no "made to order" line | Spec, Assumptions |
| Category pages have no side column: the same button and sheet as the shop, four a row | Owner, 2026-12-23, FR-013 |
| Product cards have a basket on the price tag's tear-off end (024 had taken the add button away) | Owner, 2026-12-23, FR-012a |
| The desktop shop's filter sheet and search card have no board | Clarified: FR-013, FR-029 |
| Menu and search keep Log in, Log out, Admin and "Clear", and all eight occasions | FR-031, FR-032, FR-035 |
| The header bar stays above the open menu, with search and basket | The way out and the basket stay in reach |
| Sticky columns sit 24px under the header, not under the window's edge | The site's header stays on screen |
| Colour chips are checkboxes | They work without JavaScript |
| The photo bars follow the swipe; the small photos work | On the board they don't move |
| Below 1024px, devices with a mouse also get previous and next arrows on the photo | A mouse can't swipe |
| "How long it lasts", not "Lasts in the vase" | Plants don't stand in a vase |
| "See all in Bouquets", not "See all bouquets" | One line that fits every category |
| "2 hours", not "two" | The number comes from the store's own rule |
| No "this week" on the occasions close, no added sentence under an occasion | FR-005: the site's facts and the staff's text stay |
| Suggestions put products in stock first | FR-026 |

## Complexity Tracking

No violations.
