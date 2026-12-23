# Tasks: Account, Login and Error Pages

**Input**: Design documents from `specs/028-account-auth-errors/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: included, because the project requires them (unit tests for rules, e2e for main flows).

**How to run this list**: one pass from T001 to the end. The phases only set the order; there are no
owner stops between them.

**For every task that builds a page or piece**: copy sizes, spacing and layout from the named file in
`contracts/boards/`; behaviour and `data-slot` names are in `contracts/sections.md`; text is in
`contracts/text.md`, added to both message files, with `/humanizer` run on the English (FR-004). Phone
style first, `lg:` for desktop, logical sides only (FR-001), existing motion kept and none added (FR-003).
Where a board states a fact differently, the site's fact stays (FR-005). Borders and stars stand out at
least 3 to 1, and states differ by more than colour (FR-010). A link on its own line is a stem link (FR-011).
Tap areas are at least 44 by 44 pixels and text has 4.5 to 1 contrast (FR-012). Links to pages that render per request keep `PendingLinkIndicator`. Photos on the first
screen load eagerly. Replace the old styles of a piece, don't add on top of them. Today's rules, errors
and notices keep their words (FR-006). After each task run the fast checks in quickstart.md.

**"The page checks" in a test task**: no sideways scrolling at 320, 820 and 1024 and no serious axe
findings, in both languages.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: different files from the tasks next to it, and needs none of them
- **[Story]**: the user story in spec.md

---

## Phase 1: Setup

- [X] T001 Compare `specs/028-account-auth-errors/contracts/boards/` with the live canvas (version `1797998775-fa74`). If the canvas is newer, copy the 17 files again and tell the owner what changed.
- [X] T002 Record today's phone speed for `/en/login`, `/en/orders`, `/en/wishlist` and `/en/account` from a production build, before any page changes: largest contentful paint and layout shift, three runs each, with the setup in `specs/028-account-auth-errors/quickstart.md`, kept in the scratchpad for T032 (SC-008). Use the same account and data both times.

---

## Phase 2: Shared pieces (needed by the stories)

- [X] T003 Add the tokens `sky` `#E3E8F0`, `sky-foreground` `#34455E`, `sage` `#DCE5D3`, `stone` `#ECE6E4` and `field-off` `#F4EFEA` to `src/app/globals.css` and `src/lib/design-tokens.ts` with their text pairs at 4.5 to 1. Create `src/components/ui/status-pill.tsx` from `.st` with the six kinds in research R3, and draw it in `src/components/orders/order-status-badge.tsx`, `src/components/orders/payment-status-badge.tsx` and `src/components/reviews/review-status-badge.tsx`; names, props, `data-slot` and `data-status` stay. Look once at the staff order list, an order, the reviews and the dashboard (FR-035).
- [X] T004 [P] Create `src/components/account/account-nav.tsx` from `.op .qt` and give it to `PageOpening` in `src/components/account/account-shell.tsx`, in the `opening-tabs` slot (R2, FR-013). `AccountShell` takes a heading with an accent and puts its content in `page-wrap` (FR-009). Update the note about D-06 in `src/components/layout/page-opening.tsx`. `CategoryNav look="quiet"` stays for the staff panel.
- [X] T005 [P] Leave one design in `src/components/empty-state.tsx`: remove `look` and the plain design, and update `src/components/cart/cart-empty.tsx`, `src/components/checkout/checkout-empty.tsx`, `src/components/orders/orders-empty.tsx` and `src/components/wishlist/wishlist-empty.tsx`, with the accent headings, and "Shop by occasion" as the second button for orders (R9, FR-020). The entrance motion stays.
- [X] T006 [P] Rebuild `src/components/account/account-form-parts.tsx` without `sm:` steps, with a `full` option for the buttons in `src/components/orders/cancel-order-form.tsx` and `src/components/orders/payment-forms.tsx`, which must look as they do now (R4).
- [X] T007 Create `src/components/auth/auth-frame.tsx` (opening and card from `.ac-op` and `.ac-card`) and `src/components/auth/letter-drawing.tsx` (envelope from `AuthCheckEmail.dc.html`). Rules in R12 and R13: `hero-enter` on the card only; when a result replaces a form the frame stays in place, has `role="status"` around the whole result (heading, text and links, as today), and moves focus to the heading, or to the error when there is one. Leave only the space under the card in `src/app/[locale]/(auth)/layout.tsx`, and draw the same frame with an empty space as high as the heading, not a real heading, and the spinner, without the entrance, in `src/app/[locale]/(auth)/loading.tsx` (FR-031). Bring `src/components/auth/form-field.tsx`, `password-field.tsx`, `submit-button.tsx`, `form-alert.tsx` and `auth-divider.tsx` in that folder to the boards.

---

## Phase 3: User Story 1 - Log in or create an account (P1) 🎯 MVP

**Goal**: the pages from `AuthLogin`, `AuthSignup`, `AuthCheckEmail` and `AuthVerified`.

**Independent test**: sign up, open the email link and log in, in both languages, on a phone and a desktop, beside the boards. Then try a wrong password and an email that already has an account.

- [X] T008 [US1] Rebuild `src/components/auth/login-form.tsx`, `src/components/auth/google-login-section.tsx` and `src/components/auth/google-login-button.tsx` in the frame: the reason or Google message first, then Google and "or" (only when Google login is on, Google's mark unchanged), the fields, and the way to sign up (FR-026, FR-029). Check `src/app/[locale]/(auth)/login/page.tsx`: its browser title stays "Log in" (FR-007). Uses T007.
- [X] T009 [US1] Rebuild `src/components/auth/sign-up-form.tsx` and `src/components/auth/resend-verification-form.tsx`: the form, then "Check your email" with the drawing, the address (medium weight, left to right, wrapping), the spam tip, "Resend email" with today's waiting time and the way back to log in; with an email that couldn't be sent, today's error (FR-027, FR-028, FR-030). Uses T007.
- [X] T010 [US1] Rebuild `src/app/[locale]/(auth)/verify-email/[token]/page.tsx` for its four states as in `data-model.md`: tick, "Log in" and "Browse the shop" for the first two, the form for a new link for the others (R13). Uses T007, T009.
- [X] T011 [US1] Update `tests/e2e/layout.spec.ts` (heading "Welcome back"), `tests/e2e/login.spec.ts`, `tests/e2e/sign-up.spec.ts`, `tests/e2e/resend-verification.spec.ts`, `tests/e2e/auth-i18n.spec.ts`, `tests/e2e/auth-no-js.spec.ts` and `tests/e2e/google-login-layout.spec.ts` where the page changed: heading and focus after a result, focus on the error when the email couldn't be sent, "Browse the shop", no "or" without Google, and the page checks. The other specs that log in pass unchanged.

**Checkpoint**: a visitor can sign up, verify and log in.

---

## Phase 4: User Story 2 - Get back in with a new password (P1)

**Goal**: the pages from `AuthForgot` and `AuthReset`.

**Independent test**: ask for a link, open it and set a new password, in both languages, beside the boards. Then open the used link again.

- [X] T012 [US2] Rebuild `src/components/auth/forgot-password-form.tsx`, `src/components/auth/reset-password-form.tsx` and `src/components/auth/reset-link-invalid-panel.tsx` in the frame, with the headings and states in `data-model.md`. After asking for a link: the drawing and today's words, the same for every address (FR-028, SC-006). After changing: tick and "Log in". A link that stops working while the form is open shows the same page as one that is opened too late. Uses T007.
- [X] T013 [US2] Delete `src/components/auth/auth-panel.tsx` and the key `auth.eyebrow` in `messages/en.json` and `messages/ar.json` (FR-008). Update `tests/e2e/password-reset.spec.ts`, and `tests/e2e/auth-i18n.spec.ts` for the page checks on these pages: the heading follows each result, the answer is the same for a known and an unknown address, problems show by their field. Uses T008 to T010, T012.

**Checkpoint**: every login page is done.

---

## Phase 5: User Story 3 - Find an order (P1)

**Goal**: My orders from `AccountOrders`, `ArOrders` and `AccountOrdersEmpty`.

**Independent test**: open My orders with orders in every status, in both languages, on a phone and a desktop, beside the boards. Then open it with no orders.

- [X] T014 [US3] Write `tests/unit/localize-order-list.test.ts`, then change `listOrders` in `src/lib/checkout/order-store.ts` and `OrderListItem` in `src/lib/checkout/localize-order.ts`: `photos` is "`(string | null)[]`, one path for each of the first three items in the order's own sequence. Null when the product was deleted or has no photo"; `slot` and `discount` go (R7, `data-model.md`).
- [X] T015 [US3] Give `src/components/catalog/product-thumb.tsx` the board's 40 by 50 size beside its own, create `src/components/orders/order-photos.tsx` from `.stack`, and rebuild `src/components/orders/order-list.tsx` from `.ord`: one link per order with its photos, number (left to right), dates, status, total and chevron; the payment status and "Pay now" in a second line only when `canRetryPayment` allows it (FR-017). `coupon-line.tsx` and `delivery-slot-text.tsx` in `src/components/orders/` stay for staff and the order page. Uses T003, T014.
- [X] T016 [US3] Rebuild `src/app/[locale]/orders/page.tsx`: heading and today's line, list at the board's width, and the count under it with all plural forms (FR-018). Uses T004, T005, T015.
- [X] T017 [US3] Update `tests/e2e/orders.spec.ts` (photos, a deleted product's stand-in, count, no delivery time, both buttons of the empty page, the page checks). In `tests/e2e/delivery-slots.spec.ts` and `tests/e2e/coupons-checkout.spec.ts`, check on My orders that the time and the code are gone, and on the order page that they are there (R15). `tests/e2e/card-payments.spec.ts` keeps its checks and adds an order whose payment failed.

**Checkpoint**: customers can find and open their orders.

---

## Phase 6: User Story 4 - Keep account details up to date (P2)

**Goal**: My account and the address pages from `AccountAccount` and `AccountAddress`.

**Independent test**: change the details, add, edit, set as default and delete an address, change the password and log out, in both languages, beside the boards. Repeat with a Google-only account.

- [X] T018 [US4] Rebuild `src/components/account/account-section.tsx` (`.acc-sec`) and `src/components/account/account-section-nav.tsx` (`.sec-nav`): from `lg` only, in view while scrolling, four links, starting on Personal details and marking the section being read; section links stop clear of the header (R5, FR-014).
- [X] T019 [P] [US4] Create `src/components/account/account-log-out.tsx` with `useLogOut`, its waiting text and error, invisible with its space kept until the page is ready (R5).
- [X] T020 [P] [US4] Rebuild `src/components/account/profile-form.tsx` (email as plain text in the look of a switched-off field, never a field), `src/components/account/change-password-form.tsx` (explanation kept, "Forgot your password?" as a stem link) and `src/components/account/set-password-link-form.tsx`. Uses T003, T006.
- [X] T021 [P] [US4] Rebuild `src/components/account/saved-address-list.tsx`, `saved-address-card.tsx`, `set-default-form.tsx`, `delete-address-form.tsx` and `address-limit-notice.tsx` in that folder from `.addrs` and `.addr`: name, "Default" pill, recipient, phone (left to right), address, notes and "Edit", "Delete" and, unless it is the default, "Set as default" (FR-015). Uses T003, T006.
- [X] T022 [US4] Rebuild `src/app/[locale]/account/page.tsx` from `.acc-lay` with the four panels, "Add address" beside its heading or the limit notice in its place, and "Password" as the third heading for everyone. Uses T004, T018 to T021.
- [X] T023 [US4] Rebuild `src/components/account/address-page-shell.tsx`, `src/components/account/saved-address-form.tsx`, `src/app/[locale]/account/addresses/new/page.tsx` and `src/app/[locale]/account/addresses/[addressId]/page.tsx`: opening with crumbs, one panel, group headings for screen readers only, "Save address", then "Cancel" (R6, FR-016). No "Use as my default address" box. Fields shared with checkout must look the same there. Uses T006.
- [X] T024 [US4] Update `tests/e2e/account-profile.spec.ts` (third heading "Password", section list from `lg` only and marking), `tests/e2e/account-addresses.spec.ts`, `tests/e2e/account-password.spec.ts`, `tests/e2e/account-no-js.spec.ts`, `tests/e2e/google-account-password.spec.ts` and `tests/e2e/logout.spec.ts` ("Log out" on My account), with the page checks, and the four account links on one line at 320 with the current one in view.

**Checkpoint**: My account is done.

---

## Phase 7: User Story 5 - Buy from the wishlist (P2)

**Goal**: My wishlist from `AccountWishlist` and `AccountWishlistEmpty`.

**Independent test**: open a wishlist with products in stock and one sold out, in both languages, beside the boards. Move one, remove one, then empty the list.

- [X] T025 [US5] Select the shop card's fields in `readWishlist` in `src/lib/wishlist/wishlist-store.ts`, use `localizeProductCard`, and remove `localizeWishlistItem` and `WishlistItemView` from `src/lib/catalog/localize.ts`. Add `quickAdd={false}` and `onWishlist` to `src/components/catalog/product-card.tsx`, and to `src/components/wishlist/wishlist-heart-form.tsx` a heart that starts filled, hides its card at once, brings it back on failure and refreshes the page on success; without JavaScript its first press removes (R8). Hearts everywhere else behave as before.
- [X] T026 [US5] Rebuild `src/components/wishlist/wishlist-item.tsx`, `src/components/wishlist/wishlist-item-actions.tsx`, `src/components/wishlist/wishlist-page-notice.tsx` and `src/app/[locale]/wishlist/page.tsx`: count in the opening, the shop's grid without its entrance, "Move to cart" or a switched-off "Sold out", and "Remove" (FR-019). `wishlist-item-row.tsx` and its leaving motion stay. Uses T004, T005, T025.
- [X] T027 [US5] Update `tests/e2e/wishlist.spec.ts`, `tests/e2e/wishlist-no-js.spec.ts` and `tests/e2e/wishlist-limits.spec.ts`: "Remove" found by `wishlist-remove-button`, the heart on this page (success, failure, without JavaScript), "Sold out", category and no stars, no basket on the tag, the empty page after the last one goes, and the page checks.

**Checkpoint**: the wishlist is done.

---

## Phase 8: User Story 6 - Review a product (P2)

**Goal**: My reviews and the review page from `AccountReviews` and `AccountWriteReview`.

**Independent test**: write, edit and delete a review with photos, in both languages, on a phone and a desktop, beside the boards.

- [X] T028 [US6] Read `deliveredAt` in `readReadyToReview` in `src/lib/reviews/review-store.ts`: "when the order was last marked delivered, from `order_status_changes`; null without a record", with "the newest order's date" for a product in several. Rebuild `src/components/reviews/ready-to-review-list.tsx`, `src/components/reviews/my-reviews-list.tsx`, `src/components/reviews/delete-review-form.tsx` and `src/app/[locale]/reviews/page.tsx` from `.rv2` (R10, FR-021, FR-022), with the review's photos at 72 by 90 through `src/components/reviews/review-photos.tsx`, whose square size stays for staff. Remove `look`, `footer` and `showPhotoStates` from `src/components/reviews/review-card.tsx`; product pages stay as they are. Uses T003, T004, T006.
- [X] T029 [US6] Add `besideCrumbs` to `src/components/layout/page-opening.tsx`, then rebuild `src/components/reviews/rating-input.tsx`, `src/components/reviews/review-photo-picker.tsx`, `src/components/reviews/review-form.tsx` and `src/app/[locale]/reviews/[productSlug]/page.tsx` with the star CSS in `src/app/globals.css` (R11, FR-023 to FR-025): stars of 48px in reading order, photo tiles with a native tick box for sent photos and undo, "Add photo", counts, "Cancel", the full photo rule, editing, and the page for a product that can't be reviewed. Then let `orderFor` in `tests/e2e/helpers/reviews.ts` record the change to Delivered in `order_status_changes`, and update `tests/e2e/reviews.spec.ts`, `tests/e2e/reviews-no-js.spec.ts`, `tests/e2e/reviews-limits.spec.ts`, `tests/e2e/reviews-moderation.spec.ts` and `tests/e2e/offline-review-photos.spec.ts`: the delivered date, "Edit it to send it again.", removing and undoing a sent photo, "Cancel" saves nothing, stars by keyboard in both languages, and the page checks. Uses T028.

**Checkpoint**: reviews are done.

---

## Phase 9: User Story 7 - Find a way on when something goes wrong (P3)

**Goal**: the error pages from `ErrorsNotFound` and `ErrorsConnection`.

**Independent test**: open an address that doesn't exist and cut the connection while sending a form, in both languages, beside the boards.

- [X] T030 [US7] Create `src/components/error-scene.tsx` from `.er` without translations, links or providers of its own, use it in `src/app/[locale]/not-found.tsx`, `src/app/[locale]/error.tsx`, `src/app/not-found.tsx` and `src/app/global-error.tsx` with the marks and buttons in `contracts/sections.md`, and delete `src/components/page-section.tsx` (R14, FR-032 to FR-034). `role="alert"`, focus and the page without a header's own way of loading its text stay. Update `tests/e2e/routing.spec.ts` and `tests/e2e/offline-forms.spec.ts`: the sequence of the buttons, and the page checks.

**Checkpoint**: every page is built.

---

## Phase 10: Clean up and check

- [X] T031 Remove what only the old pages used (FR-008): the list under "Removed" in `contracts/text.md`, unused CSS in `src/app/globals.css` and unread keys in `messages/en.json` and `messages/ar.json`. Search for users before each removal; `text-link` and `CategoryNav look="quiet"` stay for staff pages. Add removed names to `tests/unit/no-old-brand.test.ts` and every rebuilt or new file to `tests/unit/one-layout-switch.test.ts`.
- [X] T032 Look at each page once beside its board at 390 and 1440, icons included, in English and Arabic, and go through "Things to try" in `specs/028-account-auth-errors/quickstart.md`. That includes the keyboard walk (SC-004) and unchanged browser titles and addresses (FR-007). Fix what differs and note what stays different on purpose (FR-002). Repeat T002's speed runs and compare (SC-008).
- [X] T033 [P] Show the account links, status labels, an order row, a wishlist card, the login card and the error page in `src/components/style-guide/account-sample.tsx` and `src/app/[locale]/style-guide/page.tsx`, and update `tests/e2e/style-guide.spec.ts` (FR-036).
- [X] T034 [P] Update `CLAUDE.md` (the 028 row, account links, status label, login frame, error page, wishlist card, one empty page, removed pieces) and tick 028 in `docs/plan.md`. Mark D-06, D-09, D-14 and D-15 as finished for these pages in `specs/024-brand-foundation/differences.md`; what is left of D-09 is for 029.
- [X] T035 Run `npm run typecheck`, `npm run lint`, the unit tests and the e2e list in `specs/028-account-auth-errors/quickstart.md`. Free the port afterwards. Report the differences kept, then show the commit message and ask before committing.

---

## Dependencies & Execution Order

- **Phase 1, then Phase 2**: T002 runs before any page changes. Phase 2 comes before the stories.
- **Order**: US1, US2, US3, US4, US5, US6, US7.
- **Between stories**: T013 deletes the old login panel, so it needs US1. Otherwise each story needs only Phase 2.
- **Inside US1**: T008, T009, T010, then T011.
- **Inside US3**: T014, T015, T016, then T017.
- **Inside US4**: T018 to T021 before T022; T024 last.
- **Inside US5**: T025, T026, then T027. **Inside US6**: T028 before T029.
- **Phase 10**: after all stories. T031, then T032; both and T033 before T035.
- **Shared files**: most tasks touch `src/app/globals.css` or the message files, so tasks marked [P] still add their text and CSS one after the other.

## Parallel Examples

```text
Phase 2:  T004 account links, T005 empty page and T006 form parts (separate files)
US4:      T019 log out, T020 forms and T021 addresses
Phase 10: T033 style guide beside T034 docs
US1, US2, US3, US5, US6, US7: none; their tasks run in order
```

## Implementation Strategy

Logging in and signing up (US1) is the smallest part worth showing on its own. The feature is still built
and committed as one piece, because half-rebuilt pages aren't merged. `/simplify` and the full test suite
come after this list, before the merge into `redesign`.
