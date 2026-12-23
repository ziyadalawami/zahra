# Tasks: Cart and Checkout

**Input**: Design documents from `specs/027-cart-and-checkout/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: included, because the project requires them (unit tests for rules, e2e for main flows).

**How to run this list**: one pass from T001 to the end. The phases only set the order; there are no
owner stops between them.

**For every task that builds a page or piece**: copy sizes, spacing and layout from the named file in
`contracts/boards/`; behaviour and `data-slot` names are in `contracts/sections.md`; text is in
`contracts/text.md`, added to both message files, with `/humanizer` run on the English. Phone style
first, `lg:` for desktop, logical sides only, existing motion kept and none added. Tap areas are at least
44 by 44 pixels. Links to pages that render per request keep `PendingLinkIndicator`. Replace the old
styles of a piece, don't add on top of them. Today's rules, errors and notices keep their words (FR-006).
After each task run the fast checks in quickstart.md.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: different files from the tasks next to it, and needs none of them
- **[Story]**: the user story in spec.md

---

## Phase 1: Setup

- [X] T001 Compare `specs/027-cart-and-checkout/contracts/boards/` with the live canvas (version `1797998775-fa74`). If the canvas is newer, copy the seven files again and tell the owner what changed.
- [X] T002 Record today's phone speed for `src/app/[locale]/cart/page.tsx` (three products) and `src/app/[locale]/checkout/page.tsx` (a customer with one saved address) from a production build, before any page changes: largest contentful paint and layout shift, three runs each, with the setup in quickstart.md, kept in the scratchpad for T031 (SC-008).

---

## Phase 2: Shared pieces (needed by the stories)

- [X] T003 Give `src/components/ui/input.tsx` and `src/components/ui/textarea.tsx` the boards' `.inp` look with today's `--input` border, and `Input` a `size="sm"` of 44px (R2, FR-010). Use `sm` where a staff field stands in a row beside a small button (look at the filter and row forms in `src/components/admin/`). Check that the show-password button in `src/components/auth/password-field.tsx` and one account, one auth and two staff forms still sit right (FR-033).
- [X] T004 [P] Create `src/components/ui/choice-card.tsx` from `.radcard` in `CheckoutDetails.dc.html`: a native radio, the whole card as its label, border at least 3 to 1, a rose border with a 1px ring and light rose ground when chosen, and clear hover, focus and disabled states that don't rely on colour alone (R9).
- [X] T005 [P] Turn `src/components/checkout/delivery-charges.tsx` into a component that uses hooks and takes the currency as a prop, in the boards' `.sumrow` look, with the same rows and `data-slot` names, and pass the currency from its users: `src/components/cart/cart-summary.tsx`, `src/components/checkout/checkout-cart-list.tsx`, `src/components/orders/order-confirmation.tsx`, `src/components/admin/admin-order-detail.tsx` and `src/app/[locale]/style-guide/page.tsx`. The staff page must still look right on its own ground (R3).
- [X] T006 Create `src/components/checkout/summary-tag.tsx` from `.tagcard` (hole, centred heading, children) and `src/components/checkout/use-tall-sticky.ts`: from `lg` a tag that fits stops 24px under the header and the offline notice, a taller one stops when its foot shows, and it measures again when its size or the window changes. Below `lg` it isn't sticky (R3). CSS in `src/app/globals.css`.
- [X] T007 [P] Rebuild `src/components/checkout/checkout-steps.tsx` from `.steps` for the dark opening: tick and the hidden word "Completed" on a finished step, `aria-current="step"` on the current one (R4, FR-016). Update the note about D-06 in `src/components/layout/page-opening.tsx`.
- [X] T008 [P] Create `src/components/checkout/gift-envelope.tsx` from `.env`: kraft, flap, white card with the arch mark and a `border-muted-foreground` border when it is written on; children inside (R11).
- [X] T009 [P] Restyle `src/components/ui/alert.tsx` to the boards' `.note` grounds, with an icon and readable text on each, for every variant used on the site. Look once at an alert on an account, auth and staff page.

---

## Phase 3: User Story 1 - Check the cart (P1) 🎯 MVP

**Goal**: the cart from `CheckoutCart` and `ArCart`.

**Independent test**: open a cart with three products in both languages, on a phone and a desktop, beside the boards. Change a quantity, remove a product and go to checkout.

- [X] T010 [US1] Extend `tests/unit/localize-cart.test.ts`, then select the category's `nameEn` and `nameAr` in `readCartRows` in `src/lib/cart/cart-store.ts` and add `categoryName` to `CartLineView` in `src/lib/cart/localize-cart.ts`, with "no fallback to the other language" (R5). Add the category to the sample cart line in `src/app/[locale]/style-guide/page.tsx` too, so the type check passes.
- [X] T011 [US1] Rebuild `src/components/cart/cart-line.tsx`, `src/components/cart/cart-line-shell.tsx` and `src/components/cart/quantity-stepper.tsx` from `.line` and `.qty`: photo and name link, category and price each, stepper, "Remove", line total (its own column from `lg`, beside the stepper on phones), and today's stock warning and fix inside the line. The leaving motion, the way it works without JavaScript and the product page's use of the stepper stay. Uses T009, T010.
- [X] T012 [US1] Rebuild `src/components/cart/cart-summary.tsx` in `SummaryTag` (subtotal, fee, total, "Checkout", ways to pay; today's reason while checkout waits), restyle `src/components/cart/cart-notices.tsx`, and rebuild `src/app/[locale]/cart/page.tsx`: `PageOpening` with heading and item count, `page-wrap`, the 7/5 grid, lines, gift band, "Continue shopping" as a stem link (FR-009, FR-013, FR-014). Keep the metadata title and `noIndexFollow`. Uses T005, T006, T011.
- [X] T013 [US1] Update `tests/e2e/cart.spec.ts`, `tests/e2e/cart-stock.spec.ts`, `tests/e2e/cart-account.spec.ts` and `tests/e2e/cart-limits.spec.ts`: category and line total on each line, the tag's rows, "Continue shopping", checkout held back by a short line, a tall tag whose button can be reached on a low desktop window, no sideways scrolling at 320, 820 and 1024, no serious axe findings in either language.

**Checkpoint**: the cart is complete on its own.

---

## Phase 4: User Story 2 - Say where and when the flowers go (P1)

**Goal**: the first step from `CheckoutDetails` and `ArDetails`.

**Independent test**: as a customer with saved addresses and one without, complete the first step in both languages, on a phone and a desktop, beside the boards. Then try to continue with fields empty.

- [X] T014 [US2] Move the coupon checks out of `applyCouponAction` in `src/app/[locale]/checkout/actions.ts` into `attemptCoupon` in `src/lib/coupons/coupon-attempt.ts` (server only): shape of the code, attempt limit, evaluation; "Only a refusal by evaluation counts as a failure"; same log lines. The review step behaves exactly as before: `tests/e2e/coupons-checkout.spec.ts`, `tests/e2e/coupons-failures.spec.ts` and `tests/e2e/coupons-limits.spec.ts` pass unchanged (R8).
- [X] T015 [US2] Teach `saveCheckoutDetailsAction` in `src/app/[locale]/checkout/actions.ts` the three intents, with the state in `src/lib/checkout/action-state.ts` and the new fields in `src/lib/checkout/checkout-schema.ts`, tested first in `tests/unit/checkout-schema.test.ts` (data-model.md, R7, R8). Rules: "`intent` (`continue`, `applyCoupon`, `removeCoupon`; anything else counts as `continue`)"; every answer gives back all typed values, with an unticked box or a time not chosen "as empty, never as the saved value" (test this); `sweepOverduePayments` before any coupon check; with a draft the coupon is saved on it, without one it is only carried; `carriedCode` goes through `attemptCoupon` on every answer that carries it; totals only from `orderTotals`; "Amounts are never read from the form". On "Continue" a carried code that is refused saves the details, stays, says why and is dropped. A cart that needs attention goes to `/cart`, as today. Uses T014.
- [X] T016 [US2] Take the field, applied code and reasons out of `src/components/checkout/coupon-form.tsx` into `src/components/checkout/coupon-fields.tsx` (field `size="sm"` with a border that stands out on kraft, applied notice with "Remove", `TextLink` for "Keep shopping"), used by the review step's form and the first step, and restyle `src/components/checkout/coupon-notice.tsx`. Uses T003, T009.
- [X] T017 [US2] Rebuild `src/components/checkout/delivery-date-field.tsx` and `src/components/ui/calendar.tsx` from `.cal` (R10, FR-019): the calendar in the server's HTML with the store's `today` passed from `src/app/[locale]/checkout/page.tsx`; days of 44px or more at every width, the panel reaching the window's edges under 360px; full days struck through and announced, today and the chosen day marked; the plain date field only without JavaScript, and the date sent once; the group `checkout-deliveryDate` takes focus on an error, never on load. Delete `src/components/ui/popover.tsx` and its use in `src/components/style-guide/checkout-sample.tsx`.
- [X] T018 [US2] Rebuild `src/components/checkout/delivery-slot-field.tsx` with choice cards: the reason on each time that can't be booked, the cleared-time message as today, and the chosen day in words below, announced politely. The times stand beside the calendar where both fit and wrap under it where they don't (R10, FR-020). Uses T004, T017.
- [X] T019 [P] [US2] Put the text area of `src/components/checkout/gift-message-field.tsx` in the envelope, with a placeholder, a visible focus state, today's limit of 250 characters ("counted as the server counts"), counter and announcements (FR-021). Uses T008.
- [X] T020 [US2] Create `src/components/checkout/form-section.tsx` (number, heading, dotted thread from `lg`) and rebuild `src/components/checkout/checkout-details-form.tsx`, `src/components/checkout/saved-address-picker.tsx`, `src/components/checkout/address-fields.tsx` and `src/components/checkout/field-parts.tsx` (R7, R9): one form round both columns, with a `hidden` "continue" button first; the four sections in order; address choice kept as state above the remounting form; address fields hidden while a saved address is chosen, still sent, shown on "A new address", on an address error and always without JavaScript; the picker's radios and "Use this address" tied to an empty GET form outside; Enter in the coupon field applies. After a coupon answer, focus goes to the applied code, or to the field when it was refused or removed, and the result is announced; all three buttons are off while waiting and only the pressed one shows it (R7). The account's address form keeps working. Uses T004, T015, T016, T018, T019.
- [X] T021 [US2] Rebuild `src/components/checkout/checkout-cart-list.tsx` as the tag's product list and `src/app/[locale]/checkout/page.tsx`: `PageOpening` with the steps, `page-wrap`, the form with its `SummaryTag` (products, coupon, totals, "Continue to summary"; after the form on phones), a draft's coupon evaluated for the tag, and the notice when it no longer applies. Restyle `src/components/checkout/order-limit-notice.tsx` and the no-delivery notice (FR-016, FR-017, FR-022, FR-023). Uses T006, T007, T020.
- [X] T022 [US2] Update `setDeliveryDate` and `continueToReview` in `tests/e2e/helpers/checkout.ts`, then `tests/e2e/checkout.spec.ts`, `tests/e2e/checkout-date.spec.ts`, `tests/e2e/checkout-saved-address.spec.ts`, `tests/e2e/checkout-no-js.spec.ts`, `tests/e2e/checkout-access.spec.ts`, `tests/e2e/checkout-limits.spec.ts`, `tests/e2e/delivery-slots.spec.ts`, `tests/e2e/slot-capacity.spec.ts`, `tests/e2e/account-no-js.spec.ts` and `tests/e2e/coupons-no-js.spec.ts`. New: a coupon applied, refused and removed on the first step, with and without a draft, keeping typed text; one that stops working before "Continue"; the same with JavaScript off; the attempt limit shared by both steps; address fields hiding, showing and opening on an error; Enter in the name field and in the coupon field; an unticked "I'm the recipient" staying unticked after a coupon answer; focus after a coupon answer; the calendar by keyboard in both languages and 44px days at 320 and 1024; no sideways scrolling at 320, 820 and 1024 and no serious axe findings, in both languages. "Edits apply to this order only" now edits the phone (R16).

**Checkpoint**: a customer can fill in the first step and reach the review step.

---

## Phase 5: User Story 3 - Review the order and pay (P1)

**Goal**: the review step from `CheckoutReview`.

**Independent test**: place one order by card and one in cash, with and without a coupon, in both languages, on a phone and a desktop, beside the board.

- [X] T023 [US3] Rebuild `src/components/checkout/order-summary.tsx` (the delivery panel with phone, notes, date, time, gift card or "No gift message", and "Edit details" as a stem link), `src/components/checkout/checkout-address-notice.tsx`, `src/components/checkout/place-order-form.tsx` and `src/app/[locale]/checkout/review/page.tsx` (R12, FR-024 to FR-028): both columns laid out by the form component; payment choice cards with cash chosen at first; the test-mode note above them only when a card is offered; the cash box only for cash; in the tag the products, coupon form, totals, refusal with focus, a button tied to the form with `form="place-order"`, and the line about paying. Button, line and box follow the choice with `:has()`. Keep the one-at-a-time guard, the reviewed snapshot, the date and coupon notices, and no button while the date can't be used. Update the use of `OrderSummary` in `src/app/[locale]/style-guide/page.tsx`, since its old options go. Uses T004, T006 to T008, T016, T021.
- [X] T024 [US3] Update `placeOrder` and the coupon helpers in `tests/e2e/helpers/checkout.ts`, `tests/e2e/helpers/coupons.ts` and `tests/e2e/helpers/payments.ts`, then `tests/e2e/checkout-guards.spec.ts`, `tests/e2e/coupons-checkout.spec.ts`, `tests/e2e/coupons-fee.spec.ts`, `tests/e2e/card-payments.spec.ts`, `tests/e2e/payments-a11y.spec.ts`, `tests/e2e/delivery-fee.spec.ts`, `tests/e2e/stock-orders.spec.ts`, `tests/e2e/tampering.spec.ts` and `tests/e2e/offline-forms.spec.ts`: cash chosen at first; button, line and box follow the choice, also without JavaScript; a refusal shows above the button with focus; pressing twice makes one order; the test-mode note is missing when only cash is offered; no sideways scrolling at 320, 820 and 1024 and no serious axe findings, in both languages.

**Checkpoint**: an order can be placed on the new pages.

---

## Phase 6: User Story 4 - See that the order is placed, and follow it (P1)

**Goal**: the order page from `CheckoutOrder`, for every status.

**Independent test**: place an order and compare the page with its board. Then open orders that are unpaid, preparing, on the way, delivered and cancelled, in both languages.

- [X] T025 [US4] Write `tests/unit/order-opening.test.ts`, then `src/lib/checkout/order-opening.ts` (R13): `placed` only while the status is Pending and either `?placed=1`, or `?payment=returned` with the payment confirmed; `later` for everything else. Add `size="large"` to `src/components/catalog/kraft-tag.tsx` for the number, always left to right.
- [X] T026 [US4] Rebuild `src/components/orders/order-timeline.tsx` from `.tl` (R14, FR-030): dotted thread, column on phones and row from `lg`, times reached, the chosen date and time on "Out for delivery" until it is reached, steps to come at full strength, the cancelled row, and the ring that draws itself.
- [X] T027 [US4] Rebuild `src/components/orders/order-confirmation.tsx`, `src/components/orders/order-payment.tsx`, `src/components/orders/payment-forms.tsx`, `src/components/orders/cancel-order-form.tsx` and `src/app/[locale]/orders/[orderNumber]/page.tsx` (FR-029, FR-031, FR-032): the opening of T025 with the number tag and, once confirmed, the payment thanks; notices; progress; delivery with the gift card; payment with every action it has today; cancelling or why it is too late; the tag with products, review links once delivered, totals, "My orders" and "Continue shopping". `src/components/orders/order-lines.tsx` stays for the staff page. Use the stem link in `src/app/[locale]/payments/test-gateway/[sessionId]/page.tsx`. Update `tests/e2e/order-tracking.spec.ts`, `tests/e2e/order-cancel.spec.ts`, `tests/e2e/order-cancel-race.spec.ts`, `tests/e2e/orders.spec.ts` and `tests/e2e/order-emails.spec.ts`: both openings, an old `?placed=1` link to a cancelled order, each status, and the same total on both checkout steps, the order page and the email (SC-003), no sideways scrolling at 320, 820 and 1024 and no serious axe findings in both languages, and one journey by keyboard alone that places an order by card, pays for it and cancels it (SC-005). Uses T006, T008, T025, T026.

**Checkpoint**: the way from the cart to a placed order is complete.

---

## Phase 7: User Story 5 - Find a way on from an empty cart (P2)

**Goal**: the empty cart from `CheckoutCartEmpty`.

**Independent test**: open the cart with nothing in it, in both languages, beside the board, and follow both buttons. Open checkout with an empty cart.

- [X] T028 [US5] Add `look="ring"` and a second button to `src/components/empty-state.tsx`, use it in `src/components/cart/cart-empty.tsx` and `src/components/checkout/checkout-empty.tsx`, and leave the wishlist and orders on today's look (R6, FR-015). The opening stays, without a count in the cart and without steps in checkout, and the entrance motion stays. Extend `tests/e2e/cart.spec.ts` and `tests/e2e/checkout-access.spec.ts`: both buttons, removing the last product without a reload, and checkout with an empty cart.

**Checkpoint**: every page is built.

---

## Phase 8: Clean up and check

- [X] T029 Remove what only the old pages used (FR-008): the list under "Removed" in `contracts/sections.md` and `contracts/text.md`, unused CSS in `src/app/globals.css` and unread keys in `messages/en.json` and `messages/ar.json`. Search for users before each removal. Add removed names to `tests/unit/no-old-brand.test.ts`, every rebuilt or new file to `tests/unit/one-layout-switch.test.ts`, and the text and border pairs on kraft and kraft-light (R2, R3) to `src/lib/design-tokens.ts`.
- [X] T030 [P] Show the summary tag, steps, choice card, open calendar, gift card and progress thread in `src/components/style-guide/checkout-sample.tsx` and `src/app/[locale]/style-guide/page.tsx`, and update `tests/e2e/style-guide.spec.ts` (FR-034).
- [X] T031 Look at each page once beside its board at 390 and 1440, in both languages, and go through "Things to try" in `specs/027-cart-and-checkout/quickstart.md`. Check that addresses and browser titles are unchanged (FR-007). Fix what differs and note what stays different on purpose. Repeat T002's speed runs and compare (SC-008).
- [X] T032 [P] Update `CLAUDE.md` (the 027 row, fields, summary tag, choice card, steps in the opening, open calendar, first-step coupon, order opening, removed pieces) and tick 027 in `docs/plan.md`. Mark D-06, D-08, D-09 and D-14 as finished for these pages in `specs/024-brand-foundation/differences.md`.
- [X] T033 Run `npm run typecheck`, `npm run lint`, the unit tests and the e2e list in `specs/027-cart-and-checkout/quickstart.md`. Free the port afterwards. Report the differences kept, then show the commit message and ask before committing.

---

## Dependencies & Execution Order

- **Phase 1, then Phase 2**: T002 runs before any page changes. Phase 2 comes before the stories.
- **Order**: US1, US2, US3, US4, US5.
- **Between stories**: US3 uses the coupon fields and product list from US2 (T016, T021). US4 needs only Phase 2, but its test places an order through US2 and US3. US1 and US5 need only Phase 2.
- **Inside US2**: T014 before T015; T017 before T018; T015, T016, T018 and T019 before T020; T021 after T020; T022 last.
- **Inside US4**: T025 and T026 before T027.
- **Phase 8**: after all stories. T029 before T031 and T033.
- **Shared files**: most tasks touch `src/app/globals.css` or the message files, so tasks marked [P] still add their text and CSS one after the other.

## Parallel Examples

```text
Phase 2: T004 choice card, T005 totals, T007 steps, T008 envelope and T009 alert (separate files)
US2:     T019 gift message beside T017 calendar
US4:     none; T025, T026 and T027 run in order
Phase 8: T030 style guide beside T032 docs
```

## Implementation Strategy

The cart (US1) is the smallest part worth showing on its own. US1 to US4 are the whole way to a placed
order. The feature is still built and committed as one piece, because half-rebuilt pages aren't merged.
`/simplify` and the full test suite come after this list, before the merge into `redesign`.
