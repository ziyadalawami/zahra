# Tasks: Shop and Product Pages

**Input**: Design documents from `specs/026-shop-and-product/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: included, because the project requires them (unit tests for rules, e2e for main flows).

**How to run this list**: one pass from T001 to the end. The phases only set the order; there are no
owner stops between them.

**For every task that builds a page or panel**: copy sizes, spacing and layout from the named file in
`contracts/boards/`; behaviour and `data-slot` names are in `contracts/sections.md`; text is in
`contracts/text.md`, added to both message files, with `/humanizer` run on the English. Phone style
first, `lg:` for desktop, logical sides only, existing motion kept and none added. Tap areas are at least
44 by 44 pixels. Links to pages that render per request keep `PendingLinkIndicator`. Replace the old
styles of a piece, don't add on top of them. After each task run the fast checks in quickstart.md.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: different files from the tasks next to it, and needs none of them
- **[Story]**: the user story in spec.md

---

## Phase 1: Setup

- [ ] T001 Compare `specs/026-shop-and-product/contracts/boards/` with the live canvas (version `1797970114-15fc`). If the canvas is newer, copy the 11 files again and tell the owner what changed.
- [ ] T002 Record today's phone speed for `src/app/[locale]/shop/page.tsx` and `src/app/[locale]/products/[productSlug]/page.tsx` (Tulip Carnival) from a production build, before any page changes: largest contentful paint and layout shift, three runs each, with the setup in quickstart.md, kept in the scratchpad for T042 (SC-009).

---

## Phase 2: Shared pieces (needed by the stories)

- [ ] T003 Make `getShopCatalog()` in `src/lib/catalog/queries.ts` always return the whole catalog, with a new cache key, and pick the category or occasion in memory in `loadListing` in `src/lib/catalog/shop-page.ts` (R2). The products and their order stay the same.
- [ ] T004 [P] Take the path out of `src/components/layout/page-opening.tsx` into `src/components/layout/page-crumbs.tsx`, with a dark and a paper version and optional transition types on a link. Give `PageOpening`'s own `h1` the Arabic line height 1.3 and remove the three copies in `src/components/about/about-hero.tsx`, `src/components/contact/contact-intro.tsx` and `src/app/[locale]/privacy/page.tsx` (FR-009, R19).
- [ ] T005 [P] Create `src/components/ui/chip.tsx` from the boards' `.chip`: a link or a checkbox label, optional colour swatch, rose when chosen, 40px drawn with a 44px tap area, visible keyboard focus.
- [ ] T006 [P] Restyle `src/components/catalog/listing-pagination.tsx` to the boards' 44px squares with named arrows, and `src/components/catalog/listing-sort.tsx` to show its label and the boards' field. The page-number gap rule, the five sorts and the no-JavaScript button stay (FR-012, FR-018).

---

## Phase 3: User Story 1 - Browse and narrow the shop (P1) 🎯 MVP

**Goal**: the shop and category pages from `ShopShop`, `ShopCategory`, `ShopFilters` and `ArShop`.

**Independent test**: open the shop and a category in both languages, on a phone and a desktop, beside their boards. Switch categories, filter, sort, page forward and clear the filters.

- [ ] T007 [US1] Write the tests in `tests/unit/shop-query.test.ts`, then add to `src/lib/catalog/shop-query.ts`: `countByCategory(allFacets, query, currency)`, `countByOccasion(scopeFacets, query, currency)` and `showSameDayTile(...)` (R3, R7). Rules: "A tab's number equals the total on the page it opens with the same filters"; "`occasionCounts` ignores the chosen occasions but not the search, colours or prices"; "Counts include sold-out products"; the tile shows only on the main shop, page 1, nothing active, default sort, at least six products, at least one delivery slot turned on.
- [ ] T008 [US1] Return `categoryCounts`, `occasionCounts` and `showSameDayTile` from `loadListing` in `src/lib/catalog/shop-page.ts` (data-model.md §1), reading the slots with `readDeliveryConfig()` only when the tile's other rules pass; `facets` still holds only the open category's or occasion's products. Uses T003, T007.
- [ ] T009 [US1] Replace the `editorial` look of `src/components/catalog/category-nav.tsx` with the boards' `tabs` look on dark ground, with an optional count per entry that screen readers hear as "Bouquets, 4 products", and give `src/components/catalog/category-tabs-scroll.tsx` arrows whose colours follow their ground. The `quiet` look (account, admin) and its light arrows don't change (R4, FR-011).
- [ ] T010 [US1] Add `side="responsive"` to `src/components/ui/sheet.tsx`, with its CSS in `src/app/globals.css`: from the bottom below `lg` (48px from the top, 14px top corners), at the inline end and 24rem wide from `lg`; it slides from the edge it sits on with today's times, and fades with reduced motion (R6).
- [ ] T011 [US1] Rebuild `src/components/catalog/shop-filters.tsx`: occasion checkboxes with counts, colour chips (all eight, as checkboxes) and the two price fields with today's rules and errors. `instant` mode applies each change at once and shows its button only without JavaScript; `draft` mode recounts occasions from the unapplied choices. An occasion at 0 shows 0 in lighter text (still WCAG AA) and can be chosen (FR-014, FR-015, R5). Uses T005, T007.
- [ ] T012 [US1] Rename `src/components/catalog/mobile-filters.tsx` to `src/components/catalog/filter-sheet.tsx` and rebuild it: the sheet of T010 with the draft form, "Clear all" and "Show N products". Closing it any other way drops the draft and returns focus. Without JavaScript the button is a `<details>` with the form in the page. Uses T010, T011.
- [ ] T013 [P] [US1] Restyle `src/components/catalog/active-filters.tsx` and `src/components/catalog/listing-summary.tsx` to the boards: the search and each filter removable, "Clear all", the sort kept (FR-016).
- [ ] T014 [US1] Give `src/components/catalog/product-grid.tsx` and `src/components/catalog/product-grid-list.tsx` a `columns` of 3 or 4 and an optional `tile` after the sixth product, two columns wide. Set matching photo widths in `src/components/catalog/product-card.tsx`; nothing else on the card changes.
- [ ] T015 [US1] Create `src/components/catalog/same-day-tile.tsx`: hours from `SAME_DAY_LEAD_MINUTES`, its button to `/about#delivery-times`, and add that id (landing below the header) to `src/components/about/about-delivery.tsx` (FR-017).
- [ ] T016 [P] [US1] Create `src/components/catalog/few-matches.tsx`, shown "when `countActive(query) > 0` and `window.total` is 1 to 3", with "Clear all filters".
- [ ] T017 [US1] Rebuild `src/components/catalog/shop-view.tsx`, `src/app/[locale]/shop/page.tsx` and `src/app/[locale]/shop/[categorySlug]/page.tsx`: `PageOpening` with heading accent, lead and tabs (and the path on a category); the shop with a "Filters" button at every width and four products a row from `lg`; a category with a sticky, self-scrolling side column and three a row from `lg`, and the button below `lg`. Keep the pending state, the no-result words, the metadata and the redirect past the last page (FR-006, FR-010 to FR-013). Uses T008 to T016.
- [ ] T018 [US1] Update `tests/e2e/shop.spec.ts`, `tests/e2e/filters.spec.ts`, `tests/e2e/shop-sort.spec.ts` and `tests/e2e/shop-pagination.spec.ts`: each tab's number equals the products behind it, with and without filters; the sheet on a phone and on the desktop shop keeps a draft until its button, and drops it on Escape; the side column applies at once; the tile is on the plain first page only and leads to the delivery times; the few-matches panel; an occasion at 0 can still be chosen; everything still works with JavaScript off; no sideways scrolling at 320, 820 and 1024.

**Checkpoint**: the shop is complete on its own.

---

## Phase 4: User Story 2 - Decide on a product and add it to the basket (P1)

**Goal**: the product page from `ShopProduct` and `ArProduct`.

**Independent test**: open a product in stock, a sold-out one, one with reviews and one without, in both languages, on a phone and a desktop, beside the board. Add one to the basket.

- [ ] T019 [US2] Write `tests/unit/related-products.test.ts`, then `src/lib/catalog/related-products.ts`: `relatedProducts(product, catalog, limit = 4)` leaves out the product itself, puts products in stock before sold-out ones, then same category, then a shared occasion, then the rest, each in shop order (FR-026, R15).
- [ ] T020 [US2] Read the product's occasions, in occasion order, in `getProductBySlug` in `src/lib/catalog/queries.ts` and add `occasions: { slug, name }[]` to `ProductDetailView` in `src/lib/catalog/localize.ts`.
- [ ] T021 [US2] Rebuild `src/components/catalog/product-gallery.tsx` (R13): one swipe strip at every size; position bars on phones that follow the swipe; an 88px column of small photos from `lg`, the current one marked; today's arrow buttons only below `lg` on devices with a mouse; no bars, small photos or arrows with one photo. Keep the photo moving from its card, the photo under the first one, the arrow keys, the announcements and the `#photo-n` links. Update `PRODUCT_PHOTO_SIZES` in `src/lib/catalog/product-morph.ts`.
- [ ] T022 [US2] Lay out quantity, "Add to cart" and the 52px heart as one row in `src/components/cart/add-to-cart-form.tsx` and `src/components/wishlist/wishlist-heart-form.tsx` (two forms side by side, R14). Sold out: no quantity, a disabled button that says "Sold out" (`catalog.soldOut`, not today's "Out of stock") and a working heart. It wraps at 320px. Actions and messages don't change (FR-023).
- [ ] T023 [P] [US2] Restyle `src/components/catalog/product-delivery-facts.tsx` to the board's three rows and write `product.delivery.sameDay` with full plural forms in `messages/en.json` and `messages/ar.json` ("ساعتين" for two, FR-027).
- [ ] T024 [P] [US2] Create `src/components/catalog/product-occasions.tsx`: "For" and a chip link per occasion, left out when there are none (FR-024). Uses T005, T020.
- [ ] T025 [P] [US2] Rebuild `src/components/catalog/flower-info.tsx`: scent, how long it lasts and meaning as three cards, then numbered care steps, on the sage ground (FR-025).
- [ ] T026 [US2] Add `look="panel"` to `src/components/reviews/review-card.tsx` (R17; "My reviews" keeps today's look) and rebuild `src/components/reviews/product-reviews.tsx`, `src/components/reviews/review-prompt.tsx` and `src/components/reviews/rating-summary.tsx`: heading beside the list from `lg`, the average or "No reviews yet", today's invitation in every state, and the link to all reviews when there are more than ten. The other users of `RatingSummary` don't change.
- [ ] T027 [US2] Create `src/components/catalog/related-products.tsx`: dark ground, up to four `ProductCard`, "See all in {category}", left out when empty. Uses T014, T019.
- [ ] T028 [US2] Rebuild `src/app/[locale]/products/[productSlug]/page.tsx` in the order of FR-021: paper path whose category link carries the photo home (it replaces the back link), the 7/5 grid with both columns sticky 24px under the header so the shorter stays in view, category, name, price tag, rating or "No reviews yet" linking to `#reviews`, description, buying row, facts, occasions, then flower information, reviews and other products with `skip-offscreen`. Keep it prerendered with `revalidate = 300`, the metadata and the product data for search engines. Uses T004, T019 to T027.
- [ ] T029 [US2] Update `tests/e2e/product.spec.ts`, `tests/e2e/product-gallery.spec.ts`, `tests/e2e/reviews.spec.ts`, `tests/e2e/reviews-moderation.spec.ts` and `tests/e2e/stock-availability.spec.ts` (it expects today's "Out of stock" badge and button; now the button says `catalog.soldOut` in both languages): section order; swiping moves the bars; a small photo changes the large one; the arrows work at 800 wide with a mouse and are missing on a phone; one photo has none of these; add to the basket and save with the heart; sold out; "No reviews yet"; occasion links; related products never include the product; "قبل ساعتين"; adding works with JavaScript off; no sideways scrolling at 320, 820 and 1024.

**Checkpoint**: a shopper can go from the shop to the basket on the new pages.

---

## Phase 5: User Story 3 - Find flowers by name (P2)

**Goal**: the search panel from `ShopSearch`, full screen on phones and a card on desktop.

**Independent test**: on a phone and a desktop, in both languages, open search from the home page, type part of a name, open a result, then search again and use a recent search.

- [ ] T030 [P] [US3] Extend `tests/unit/search-text.test.ts`, then add `findMatch(name, query)` to `src/lib/catalog/search-text.ts`: where the match starts and ends in the name as written, or `null` (R9). Cover Arabic marks, letter forms, repeated spaces and a match only in the other language.
- [ ] T031 [P] [US3] Write `tests/unit/recent-searches.test.ts`, then `src/lib/search/recent-searches.ts` (data-model.md §3): key `zahra-recent-searches`; "5 texts at most, each 1 to 100 letters after trimming"; "The same text (compared with `normalizeSearchText`) appears once; searching it again moves it first"; "Anything that isn't a list of texts is read as an empty list"; storage errors are ignored.
- [ ] T032 [US3] Create `src/lib/search/search-products.ts` and `src/app/api/search/route.ts` as in `contracts/search-api.md`: `locale` is `en` or `ar`; `q` is "trimmed, 1 to 100 letters, and at least 2 after `normalizeSearchText`"; checked with Zod; total and first five from the shop's own functions; formatted price; `private, no-store`; a failed read logged through a new `src/lib/search/log.ts` with its reason, never the search text. Uses T003, T030.
- [ ] T033 [US3] Create `src/components/layout/use-page-behind.ts`: while open, the page doesn't scroll and `main`, the footer and the "Skip to content" link are `inert`; everything is put back on close, on a new page and at desktop width. The phone search also passes the rest of the header row to make `inert`, since its panel covers it (FR-036, R18).
- [ ] T034 [US3] Create `src/components/layout/search-results.tsx` (waits 200 ms, cancels the request before it, shows only the answer for the current text; searching, count, no match and failure in one status line that screen readers hear; up to five links with photo, marked name, category and price; "See all results") and `src/components/layout/recent-searches.tsx` (links and "Clear", hidden when empty). A search is saved when it is submitted or a result is opened. Add the sentence about it to the Privacy text in both message files and update `LAST_UPDATED` in `src/app/[locale]/privacy/page.tsx` (FR-031). Uses T031, T032.
- [ ] T035 [US3] Rebuild `src/components/layout/header-search-toggle.tsx` and `src/components/layout/search-box.tsx`, with the CSS in `src/app/globals.css` (R10): a full-screen panel on phones, below the offline notice, with the control moved to the end of the field's bar, and the 560px card on desktop with its own scroll, closing when pressed outside. Keep `<details>`, focus on opening, Escape, closing on a new page or when the menu opens, and the unroll. Render the eight occasion chips in `src/components/layout/site-header.tsx` from `getShopOccasions()`, left out if that read fails. Uses T005, T033, T034.
- [ ] T036 [US3] Update `tests/e2e/search.spec.ts`: results while typing in both languages, in the shop's order with the same total; the marked part; fast typing shows only the last text; no match; a failed request still lets Enter open the shop; recent searches saved, reused and cleared; keyboard only; Escape returns focus; on a phone the page behind doesn't scroll and Tab never reaches the hidden header, page or footer; the offline notice stays in view above the panel; pressing outside closes the desktop card; with JavaScript off the form and occasion links work; bad input to `/api/search` gets 400; no serious axe findings.

**Checkpoint**: search works from every page.

---

## Phase 6: User Story 4 - Choose flowers for an occasion (P2)

**Goal**: the occasions and one occasion from `ShopOccasions` and `ShopOccasion`.

**Independent test**: open the occasions and one occasion in both languages, on a phone and a desktop, beside their boards. Open an occasion, sort its products and go to another occasion.

- [ ] T037 [P] [US4] Rebuild `src/components/occasions/occasion-grid.tsx` and `src/components/occasions/occasion-tile.tsx` (photo, name, number, count or "Coming soon", description from `lg`), create `src/components/occasions/occasions-close.tsx`, and set the order in `src/app/[locale]/occasions/page.tsx` (FR-019). Keep it prerendered.
- [ ] T038 [US4] Create `src/components/occasions/other-occasions.tsx` and rebuild `src/app/[locale]/occasions/[occasionSlug]/page.tsx` (FR-020, R12): `PageOpening` with path, the occasion's own heading, description, count and `ArchWindow`; count and sort; products four a row; paging; then the seven others, also when there are no products. Remove the tabs and `src/components/occasions/occasion-header.tsx`. Update `tests/e2e/occasions.spec.ts` for both pages in both languages, including an occasion without products and JavaScript off. Uses T006, T014.

**Checkpoint**: the way in by occasion is complete.

---

## Phase 7: User Story 5 - Get around from the phone menu (P2)

**Goal**: the menu from `ShopMenu`.

**Independent test**: on a phone, open the menu as a guest, a customer and a staff member, in both languages, beside the board. Follow each link, change the language and log out.

- [ ] T039 [US5] Rebuild `src/components/layout/mobile-menu.tsx`, the `panel` variant in `src/components/layout/header-account.tsx`, the `menu` tone in `src/components/layout/nav-link.tsx` and the menu's foot in `src/components/layout/site-header.tsx`, with the CSS in `src/app/globals.css` (FR-034 to FR-036, R18): full width, pomegranate, under the header bar, scrolling when tall; four large links with the open page marked; Log in for guests (back to the same page), four account links and Log out for customers, Admin for staff; area and hours from `src/lib/store-contact.ts` and the Contact messages; the language switch. Use `use-page-behind.ts` in place of the menu's own scroll lock. Keep the slide, focus, Escape and prefetch behaviour. Update the menu tests in `tests/e2e/layout.spec.ts`, `tests/e2e/responsive.spec.ts`, `tests/e2e/login.spec.ts` and `tests/e2e/logout.spec.ts`, including a 320 x 568 screen. Uses T033.

**Checkpoint**: the phone menu is complete.

---

## Phase 8: User Story 6 - Read every review of a product (P3)

**Goal**: all reviews from `ShopReviewsAll`.

**Independent test**: open the reviews of a product with more than ten published reviews, in both languages, on a phone and a desktop, beside the board.

- [ ] T040 [US6] Extend `tests/unit/review-rules.test.ts`, then add the rating spread to `src/lib/reviews/review-rules.ts` and return it from `getReviewPage` in `src/lib/reviews/review-queries.ts` under the key `review-page-v2` (R16): published reviews only, five rows from 5 stars to 1, count 0 when none, "The five counts add up to the total shown". Create `src/components/reviews/rating-spread.tsx` (average, bars, each row read as "5 stars: 12 reviews", with `ReviewPrompt`) and rebuild `src/app/[locale]/products/[productSlug]/reviews/page.tsx`: `PageOpening` with the four-step path and the product's photo, the summary (sticky from `lg`), the list newest first, ten a page, the paging and the way back. Keep `noIndex`. Extend `tests/e2e/reviews.spec.ts` for this page. Uses T004, T006, T026.

**Checkpoint**: every page and panel is built.

---

## Phase 9: Clean up and check

- [ ] T041 Remove what only the old pages used (FR-007): components (look at `listing-results-bar.tsx` and `stock-badge.tsx` in `src/components/catalog/`), CSS blocks in `src/app/globals.css` and unread keys in `messages/en.json` and `messages/ar.json`. Search for users before each removal. Add removed components to `tests/unit/no-old-brand.test.ts`, every rebuilt or new file to `tests/unit/one-layout-switch.test.ts`, and the new text and ground pairs (data-model.md §6) to `tests/unit/theme-contrast.test.ts`. Show the chip, tabs, paging, sheet and tile in `src/app/[locale]/style-guide/page.tsx`.
- [ ] T042 Look at each page and panel once beside its board at 390 and 1440, in both languages, and go through "Things to try" in `specs/026-shop-and-product/quickstart.md`. Check that addresses, titles, descriptions, link previews and search-engine rules are unchanged (FR-006). Fix what differs and note what stays different on purpose. Repeat T002's speed runs and compare (SC-009), and time the search on the same connection (SC-003).
- [ ] T043 [P] Update `CLAUDE.md` (the 026 row, `/api/search`, whole-catalog read, tabs look, sheet, search panel, menu, product page, removed pieces) and tick 026, with its Arabic plural note, in `docs/plan.md`.
- [ ] T044 Run `npm run typecheck`, `npm run lint`, the unit tests and the e2e list in `specs/026-shop-and-product/quickstart.md`. Free the port afterwards. Report the differences kept, then show the commit message and ask before committing.

---

## Dependencies & Execution Order

- **Phase 1, then Phase 2**: T002 runs before any page changes. Phase 2 comes before the stories.
- **Order**: US1, US2, US3, US4, US5, US6.
- **Between stories**: US2 and US4 use the grid from US1 (T014); US5 uses the page lock from US3 (T033); US6 uses the review panel from US2 (T026). Everything else in a story stands alone.
- **Inside US1**: T007 before T008 and T011; T010 and T011 before T012; T017 after them all; T018 last.
- **Inside US2**: T019 and T020 before T024, T027 and T028; T028 after all sections; T029 last.
- **Inside US3**: T030 before T032; T031 and T032 before T034; T033 and T034 before T035; T036 last.
- **Phase 9**: after all stories. T041 before T042 and T044.
- **Shared files**: most tasks touch `src/app/globals.css` or the message files, so tasks marked [P] still add their text and CSS one after the other.

## Parallel Examples

```text
Phase 2: T004 page-crumbs, T005 chip and T006 paging and sort (separate files)
US1:     T013 active-filters and T016 few-matches
US2:     T023 delivery facts, T024 product occasions and T025 flower info
US3:     T030 search-text and T031 recent-searches
US4:     T037 beside any US3 task except T035
```

## Implementation Strategy

The shop (US1) is the smallest part worth showing on its own, and US1 with US2 is the whole way to the
basket. The feature is still built and committed as one piece, because half-rebuilt pages aren't merged.
`/simplify` and the full test suite come after this list, before the merge into `redesign`.
