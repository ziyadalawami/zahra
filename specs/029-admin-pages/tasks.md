# Tasks: Admin Pages

**Input**: Design documents from `specs/029-admin-pages/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: included, because the project requires them (unit tests for rules, e2e for main flows).

**How to run this list**: one pass from T001 to the end. The phases only set the order; there are no
owner stops between them.

**For every task that builds a page or piece**: copy sizes, spacing and layout from the named file in
`contracts/boards/`; behaviour and `data-slot` names are in `contracts/sections.md`; text is in
`contracts/text.md`, added to both message files, with `/humanizer` run on the English (FR-004). Phone
style first, `lg:` for desktop, logical sides only (FR-001). No entrances and no moving decoration (FR-003).
Where a board states a fact differently, the site's fact stays (FR-005). Every rule, question, error and
notice of today stays (FR-006), and so do addresses, filter names and values, browser titles and `noIndex`
(FR-007). A link on its own line is a stem link; links in tables and rows look as on the boards (FR-009).
Borders and shapes stand out at least 3 to 1, and states differ by words, not only colour (FR-010). Tap areas
are at least 44 by 44 pixels and text has 4.5 to 1 contrast (FR-011). Every page still calls `requireAdmin`
first. Links to pages that render per request keep `PendingLinkIndicator`. Everything works without
JavaScript. Long text wraps, customers' text keeps its own direction, and numbers, codes, emails and phones
run left to right. Replace the old styles of a piece, don't add on top of them. After each task run the fast
checks in quickstart.md.

**"The page checks" in a test task**: no sideways scrolling at 320, 820, 1024 and 1440 and no serious axe
findings, in both languages.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: different files from the tasks next to it, and needs none of them
- **[Story]**: the user story in spec.md

---

## Phase 1: Setup

- [X] T001 Compare `specs/029-admin-pages/contracts/boards/` with the live canvas (version `1797998775-fa74`). If the canvas is newer, copy the 14 files again and tell the owner what changed.
- [X] T002 Record today's phone speed for `/en/admin`, `/en/admin/orders`, `/en/admin/products` and one product's page from a production build, before any page changes: largest contentful paint and layout shift, three runs each, with the setup in `specs/029-admin-pages/quickstart.md`, kept in the scratchpad for T035 (SC-009). Use the same account and data both times.

---

## Phase 2: Shared pieces (needed by the stories)

- [X] T003 [P] Write `tests/unit/admin-payment-label.test.ts`, `tests/unit/order-history.test.ts` and `tests/unit/greeting.test.ts`, then `src/lib/admin/admin-payment-label.ts`, `src/lib/admin/order-history.ts` and `src/lib/admin/greeting.ts` as in `data-model.md`. The label is the first that applies: refund needed, refunded, paid, failed, cash on delivery, unpaid (FR-022). The history is "one list, oldest first", with "Paid by card" for "card orders only, and only when set" (FR-027). Greeting: morning "5:00 to 11:59", afternoon "12:00 to 16:59", evening "17:00 to 4:59" (FR-023).
- [X] T004 Add the colours the boards use and the site lacks to `src/app/globals.css` and `src/lib/design-tokens.ts`, with their text pairs at 4.5 to 1 in `tests/unit/theme-contrast.test.ts`. Create `src/components/ui/switch.tsx` from `.sw`: a native checkbox drawn as a switch, still a checkbox to screen readers (R10). Labels use `StatusPill` with the kinds in `data-model.md`, "Label colours". Add `ChipRadio` to `src/components/ui/chip.tsx`; the shop's chips don't change (FR-037).
- [X] T005 Create `src/components/admin/admin-panel.tsx` (`.cardp`, `.fsec`), `admin-table.tsx` (`.tw`, `.tbl`; from `lg`; when it scrolls it can be focused and has a name), `admin-card.tsx` (`.mrow`; one link), `filter-links.tsx` (`.chip`; links with `aria-current` in a named `<nav>`, which keep the other filters and drop the page), `admin-history.tsx` (`.hist`) and `save-bar.tsx` (`.savebar`) in that folder (R5, R6, R10, FR-018, FR-019). Restyle `src/components/admin/pagination-links.tsx` to the board's page links, and `src/components/admin/admin-notice.tsx` if it differs from the 027 notice. Uses T004.

---

## Phase 3: User Story 1 - Move around the admin pages (P1) 🎯 MVP

**Goal**: the frame that every board shares, on all 18 admin pages.

**Independent test**: open each section from the menu in both languages, on a phone and a desktop, next to the boards. Then open an admin address as a customer and as a guest.

- [X] T006 [US1] Create `src/components/layout/shop-chrome.tsx` and use it in `src/app/[locale]/layout.tsx`: with `admin` as the first segment it renders only the page, otherwise header, `<main id="main-content">` and footer as today (R1, FR-012). Check that home and a product page are still prerendered in the build output.
- [X] T007 [US1] Create `src/lib/admin/admin-sections.ts` (nine sections in the order Dashboard, Orders, Customers, Products, Categories, Occasions, Delivery, Reviews, Coupons, each with address and icon) and `src/lib/admin/admin-counts.ts` (`readAdminCounts`: the overdue sweep, then both counts together, in React's `cache`) (R3, R4, FR-014). `requireAdmin` in `src/lib/admin/access.ts` starts the read once its check has passed, without waiting, and the started read handles its own failure (SC-009).
- [X] T008 [US1] Create `src/components/admin/admin-side-menu.tsx`, `admin-top-bar.tsx`, `admin-tabs.tsx`, `admin-foot.tsx`, `admin-heading.tsx` and `admin-page.tsx` in that folder (R4, FR-013 to FR-015, FR-017): the menu stays in view and scrolls inside itself; the phone row keeps the current section in view; counts of 0 don't show and the others are read out in words; the logo is the arch at rest; `OfflineNotice` on top with the sticky menu below it. "Log out" uses `useLogOut`, with its waiting text and error. Add the `row` tone to `src/components/layout/language-switch.tsx`. Uses T007.
- [X] T009 [US1] Put all 18 `page.tsx` files under `src/app/[locale]/admin/` in `AdminPage` with their section, the session from `requireAdmin` and `AdminHeading`: accent headings, the link back above pages inside a section, one line and the main action. Leave only the text provider in `src/app/[locale]/admin/layout.tsx`. Nothing of the frame may render before the check (FR-016). Delete `src/components/admin/admin-nav.tsx` and `src/components/admin/admin-page-header.tsx`. Uses T006, T008.
- [X] T010 [US1] Create `src/app/[locale]/admin/not-found.tsx` ("Dashboard" first, then today's link to the shop) and `src/app/[locale]/admin/error.tsx`, which shares its scenes with `src/app/[locale]/error.tsx`. Both fill the window with their own `<main>`, without the frame or the shop's header (FR-012). Give `src/components/error-scene.tsx` an option to stand still (R2, FR-003). Uses T006.
- [X] T011 [US1] Update `tests/e2e/admin-access.spec.ts` and `tests/e2e/admin-actions-replay.spec.ts`: guests and customers get today's answer with no frame, number or name in the response (SC-007); each section opens with one press and is marked, phone and desktop; the numbers show and go; language link on a filtered list; "Log out"; a missing order shows "Page not found" and an unknown address keeps the shop's header; the page checks on every admin page. Run `tests/e2e/layout.spec.ts` and `tests/e2e/routing.spec.ts` unchanged.

**Checkpoint**: staff can reach every page in the new frame.

---

## Phase 4: User Story 2 - Handle an order (P1)

**Goal**: the pages from `AdminOrders` and `AdminOrder`.

**Independent test**: find orders by status, number, date, time slot, payment and coupon. Change a status with and without the customer email, restore a cancelled order and mark a refund, in both languages, next to the boards.

- [X] T012 [US2] Create `src/components/admin/admin-payment-label.tsx` on `StatusPill` and rebuild `src/components/admin/admin-order-table.tsx`: table and cards with one payment label and no method or coupon, and a shorter form with order, placed, total and status for a customer's orders (R7, FR-018, FR-022). Uses T003, T005.
- [X] T013 [US2] Rebuild `src/components/admin/order-list-filters.tsx` and `src/app/[locale]/admin/orders/page.tsx`: status links, number search, and "More filters" as a native `<details>` in the same form with date, time slot, payment and coupon, open when one of them is in use; "Clear these filters" drops those four only. A chosen status travels in a hidden field. Coupon chip, count, wrong-number error and both empty texts as today (R6, FR-019 to FR-021). Uses T012.
- [X] T014 [US2] Rebuild `src/components/admin/order-status-form.tsx`: panel with a `<select>` named `newStatus`, an empty first choice, "Review change", then today's question with the email choice and every warning; focus as today (R8, FR-026). The action doesn't change. Uses T005.
- [X] T015 [US2] Rebuild `src/components/admin/admin-order-detail.tsx`, `src/components/admin/admin-order-payment.tsx`, `src/components/admin/mark-refunded-form.tsx` and `src/app/[locale]/admin/orders/[orderNumber]/page.tsx` in two columns: products and charges, history from `orderHistory`, delivery with phone and notes, the gift on kraft only when there is a message, customer, and payment with reference, time limit, attempts and refund (FR-027, FR-028). Uses T003, T012, T014.
- [X] T016 [US2] Update `setOrderStatus` in `tests/e2e/helpers/orders.ts`, and `tests/e2e/admin-orders.spec.ts`, `tests/e2e/admin-order-slot-filter.spec.ts`, `tests/e2e/admin-payments.spec.ts`, `tests/e2e/admin-no-js.spec.ts`, `tests/e2e/admin-access.spec.ts` and `tests/e2e/admin-actions-replay.spec.ts` for the select, the links and "More filters" (R15). Change the same button name in `tests/e2e/order-cancel-race.spec.ts`, `tests/e2e/order-emails.spec.ts`, `tests/e2e/coupons-limits.spec.ts`, `tests/e2e/shop-pagination.spec.ts`, `tests/e2e/slot-capacity.spec.ts` and `tests/e2e/stock-orders.spec.ts`. In `tests/e2e/order-cancel.spec.ts`, look for "by the customer" in the "Pending → Cancelled" entry itself. New checks: a status link keeps the date and drops the page; "More filters" is closed, open and cleared; the history starts with "Placed" and has "Paid by card"; the payment method is on the order's page; a card opens its order on a phone.

**Checkpoint**: staff can do the daily order work.

---

## Phase 5: User Story 3 - See how the shop is doing (P2)

**Goal**: the page from `AdminDashboard`.

**Independent test**: open the dashboard with and without things to attend to, for each period and a custom range, in both languages, next to the boards.

- [X] T017 [US3] Add the category name and first photo to `readTopProducts`, "both null for a deleted product", and the first photo to `readStockAlerts`, in `src/lib/admin/dashboard-store.ts` and `src/lib/admin/dashboard-rules.ts`; update `tests/unit/dashboard-rules.test.ts` for the new fields.
- [X] T018 [US3] Create `src/components/admin/dashboard/dashboard-attention.tsx` (`.att`): out of stock, refunds, reviews, each only from 1 up, each leading to its list; no strip when all are 0 (R9, FR-024). Uses T007.
- [X] T019 [US3] Rebuild `dashboard-period-picker.tsx`, `dashboard-custom-range-form.tsx`, `dashboard-summary-cards.tsx`, `dashboard-orders-chart.tsx`, `dashboard-top-products.tsx`, `dashboard-status-counts.tsx` and `dashboard-stock-alerts.tsx` in `src/components/admin/dashboard/`, and `src/app/[locale]/admin/page.tsx` with the greeting, store date and the board's side-by-side panels. The chart keeps its hover box, peak number, long-period labels and table; stock alerts keep both totals (FR-023, FR-025). Uses T003, T005, T017, T018.
- [X] T020 [US3] Update `tests/e2e/admin-dashboard.spec.ts`, `tests/e2e/admin-dashboard-stock.spec.ts` and the heading in `tests/e2e/admin-access.spec.ts`: greeting with the name and the browser title unchanged, the strip with and without things to attend to, photos in the rows.

**Checkpoint**: the dashboard is done.

---

## Phase 6: User Story 4 - Keep the products right (P2)

**Goal**: the pages from `AdminProducts` and `AdminProduct`.

**Independent test**: search and filter the list. Add a product with photos, change every part of it, then delete it, in both languages, next to the boards.

- [X] T021 [US4] Rebuild `src/components/admin/admin-product-table.tsx` and `src/app/[locale]/admin/products/page.tsx`: category, stock and name filters, count, table with "Edit", cards on phones. Stock shows 0 as "Out of stock", "1 to 5" as "{n} left", "6 or more" as the number (FR-018, FR-020, FR-021). Uses T005.
- [X] T022 [P] [US4] Rebuild the view of `src/components/admin/photo-manager.tsx` from `.ph-grid`: icon buttons "Move photo {n} earlier", "later" and "Remove photo {n}", "Add photos" as a tile, and under each photo the main and hover choices and both descriptions. Uploading, order, announcements, focus and the `<noscript>` parts don't change (R10, FR-029). Uses T004.
- [X] T023 [US4] Rebuild `src/components/admin/product-form.tsx`, `src/components/admin/care-tips-fields.tsx`, `src/components/admin/slug-field.tsx`, `src/components/admin/delete-product-form.tsx`, `src/app/[locale]/admin/products/[productId]/page.tsx` and `src/app/[locale]/admin/products/new/page.tsx`: the board's sections with every field and hint of today, English and Arabic side by side from `lg`, today's stock fields, chips and the switch. `SaveBar` stands after the form: Save through `form="product-form"` with its waiting state from `useActionState`, Cancel to the list, Delete with its question as a full-width row above the buttons. The question carries the note about carts and past orders, and the delete messages stand in the same row. The form keeps its hidden first "Save" button, so Enter saves without JavaScript. A new product has no "View in the shop" or Delete (R10, FR-029 to FR-031). Uses T004, T005, T022.
- [X] T024 [US4] Update `tests/e2e/admin-products.spec.ts`, `tests/e2e/admin-photos.spec.ts`, `tests/e2e/admin-stock.spec.ts`, `tests/e2e/admin-stock-overview.spec.ts`, `tests/e2e/admin-no-js.spec.ts` and `tests/e2e/offline-forms.spec.ts`: button names, "5 left", "Cancel" saves nothing, Enter in a field saves, a double press on Save sends once.

**Checkpoint**: the products are done.

---

## Phase 7: User Story 5 - Approve reviews (P2)

**Goal**: the pages from `AdminReviews` and `AdminReview`.

**Independent test**: publish, reject and take down reviews with and without photos, in both languages, next to the boards.

- [X] T025 [US5] Return `mentionsTerm`, "the word found in the full text, or null", from `listForAdmin` in `src/lib/reviews/review-moderation-store.ts` (R12, FR-033).
- [X] T026 [US5] Rebuild `src/components/admin/admin-review-table.tsx` and `src/app/[locale]/admin/reviews/page.tsx`: status links with the waiting number, count, and rows at every width with photo, name, stars, words, reviewer, photo count, date and the warning (FR-019, FR-021). Uses T005, T007, T025.
- [X] T027 [US5] Rebuild `src/components/admin/admin-review-detail.tsx`, `src/components/admin/moderation-form.tsx` and `src/app/[locale]/admin/reviews/[id]/page.tsx` in two columns, with one form round both; earlier decisions use `AdminHistory`. Which buttons show, the reasons and the photo rule stay (FR-032). Uses T004, T005.
- [X] T028 [US5] Update `tests/e2e/reviews-moderation.spec.ts`: new button names, and a religious holiday named late in a long review warns in the list. Change the same button names in `tests/e2e/reviews.spec.ts` and `tests/e2e/reviews-no-js.spec.ts`, which covers publishing without JavaScript (SC-006).

**Checkpoint**: reviews are done.

---

## Phase 8: User Story 6 - Set delivery, coupons and shop text (P3)

**Goal**: the pages from `AdminDelivery`, `AdminCoupons`, `AdminCoupon`, `AdminCategories` and `AdminOccasions`.

**Independent test**: save delivery settings, create, edit, disable and enable a coupon, and edit one category and one occasion, in both languages, next to the boards.

- [X] T029 [P] [US6] Rebuild `src/components/admin/delivery-settings-form.tsx`, `src/components/admin/delivery-bookings-table.tsx` and `src/app/[locale]/admin/delivery/page.tsx`: a panel per slot with the switch in its heading, the fee, and beside them the next 7 days with "Full" and "Off" (FR-034). Update `tests/e2e/admin-delivery.spec.ts`. Uses T004, T005.
- [X] T030 [P] [US6] Rebuild `src/components/admin/admin-coupon-table.tsx`, `src/components/admin/coupon-list-filters.tsx`, `src/components/admin/coupon-form.tsx`, `src/components/admin/coupon-enabled-form.tsx`, and the three pages under `src/app/[locale]/admin/coupons/`: status links beside the code search, count, table and cards (on a phone the uses are text, because the card is a link); the form in two panels with today's fields, limits and locks, only the chosen type's fields and no "Active" switch; disable or enable in its own panel (FR-019, FR-021, FR-035). Update `tests/e2e/coupons-admin.spec.ts`. Uses T004, T005.
- [X] T031 [P] [US6] Add to `src/lib/admin/catalog-text-store.ts` a category's `photo`, "first photo of the first product in shop order, or null", and an occasion's description in both languages without `productCount`. Rebuild `src/components/admin/admin-catalog-list.tsx`, `src/components/admin/catalog-text-form.tsx` and the four pages under `src/app/[locale]/admin/categories/` and `src/app/[locale]/admin/occasions/` (R11, FR-036). Update `tests/e2e/admin-catalog-text.spec.ts` (photos in both lists, the empty ground for a category without products). Uses T005.

**Checkpoint**: settings are done.

---

## Phase 9: User Story 7 - Look up a customer (P3)

**Goal**: the pages from `AdminCustomers` and `AdminCustomer`.

**Independent test**: search, sort and open customers, in both languages, next to the boards.

- [X] T032 [US7] Rebuild `src/components/admin/customer-list-filters.tsx`, `src/components/admin/admin-customer-table.tsx`, `src/components/admin/customer-labels.tsx`, `src/components/admin/admin-customer-detail.tsx` and both pages under `src/app/[locale]/admin/customers/`: sort links that keep the search, table and cards, two figures, details beside orders with page links, nothing to change (FR-018, FR-019, FR-021). Update `tests/e2e/admin-customers.spec.ts` and `tests/e2e/admin-customers-no-js.spec.ts` where the page changed. Uses T005, T012.

**Checkpoint**: every page is built.

---

## Phase 10: Clean up and check

- [X] T033 Remove what only the old pages used (FR-008, FR-009, R13): `text-link` in `src/app/globals.css`, `look="quiet"` in `src/components/catalog/category-nav.tsx` with its sample in `src/app/[locale]/style-guide/page.tsx`, unused CSS, and the keys under "Text that goes" in `contracts/text.md` from `messages/en.json` and `messages/ar.json`. Search for users before each removal. Add the removed names to `tests/unit/no-old-brand.test.ts` and every rebuilt or new file to `tests/unit/one-layout-switch.test.ts`.
- [X] T034 [P] Show the side menu, top bar and section row, table, phone card, switch, filter row and history with sample data in `src/components/style-guide/admin-sample.tsx` and `src/app/[locale]/style-guide/page.tsx`, without page landmarks inside, and update `tests/e2e/style-guide.spec.ts` (FR-038). After T033.
- [X] T035 Look at each page once beside its board at 390 and 1440, icons included, in English and Arabic, and go through "Things to try" in `specs/029-admin-pages/quickstart.md`, with the timed status change on a phone (SC-002), the keyboard walk (SC-005), the no-JavaScript round (SC-006) and the shop's own pages (FR-037). Fix what differs and note what stays different on purpose (FR-002). Repeat T002's speed runs and compare (SC-009).
- [X] T036 [P] Update `CLAUDE.md` (the 029 row; layouts and `ShopChrome`; the admin frame, table, card, filter links, switch and history; `text-link` and the quiet tabs gone) and tick 029 in `docs/plan.md`. Mark D-09 as finished in `specs/024-brand-foundation/differences.md`.
- [X] T037 Run `npm run typecheck`, `npm run lint`, the unit tests and the e2e list in `specs/029-admin-pages/quickstart.md`. Free the port afterwards. Report the differences kept, then show the commit message and ask before committing.

---

## Dependencies & Execution Order

- **Phase 1, then Phase 2**: T002 runs before any page changes. Phase 2 comes before the stories.
- **Order**: US1, US2, US3, US4, US5, US6, US7.
- **Between stories**: every story needs US1, because its pages stand in the frame. US7 also needs T012 from US2 (the orders table). The others don't need each other.
- **Inside US1**: T006 and T007, then T008, T009, T010, T011.
- **Inside US2**: T012, T013, T014, T015, then T016.
- **Inside US3**: T017 and T018 before T019; T020 last. **Inside US4**: T022 before T023; T024 last.
- **Inside US5**: T025, T026, T027, then T028. **Inside US6**: T029 to T031 in any order.
- **Phase 10**: after all stories. T033, T034, T035, T036, then T037.
- **Shared files**: most tasks touch the message files and some touch `src/app/globals.css`, so tasks marked [P] still add their text and CSS one after the other.

## Parallel Examples

```text
Phase 2:  T003 rules with their tests beside T004 switch and chips
US4:      T022 photo grid beside T021 product list
US6:      T029 delivery, T030 coupons and T031 categories and occasions
Phase 10: T036 docs beside T034 style guide
US1, US2, US3, US5, US7: none; their tasks run in order
```

## Implementation Strategy

The frame (US1) is the smallest part worth showing on its own. The feature is still built and committed as
one piece, because half-rebuilt pages aren't merged. `/simplify` and the full test suite come after this
list, before the merge into `redesign`.
