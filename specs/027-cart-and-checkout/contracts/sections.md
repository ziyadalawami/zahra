# Contract: board sections and components (027)

Sizes, colours and spacing come from the boards in [boards/](boards/). This file says which component each
section becomes, how it behaves, and the `data-slot` the tests use. "Kept" slots don't change.

## Shared

| Piece | Component | Behaviour | `data-slot` |
|-------|-----------|-----------|-------------|
| Field (`.inp`) | `ui/input.tsx`, `ui/textarea.tsx` | Research R2 | kept |
| Choice card (`.radcard`, `.slot`) | `ui/choice-card.tsx`, new | Native radio; the whole card is the label | `choice-card` |
| Kraft tag (`.tagcard`) | `checkout/summary-tag.tsx`, new | Research R3 | `summary-tag` |
| Totals (`.sumrow`) | `checkout/delivery-charges.tsx` | Same rows as today | kept |
| Steps (`.steps`) | `checkout/checkout-steps.tsx` | Inside the opening | `checkout-steps` |
| Envelope (`.env`) | `checkout/gift-envelope.tsx`, new | Research R11 | `gift-envelope-card` |
| Notice (`.note`) | `ui/alert.tsx` | The boards' three grounds; an icon and words, never colour alone | kept |
| Large number tag (`.kt`) | `catalog/kraft-tag.tsx`, `size="large"` | Order number | `kraft-tag` |

## Cart: `CheckoutCart`, `ArCart`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Opening | `PageOpening` | Heading and item count | `page-opening` (kept) |
| Notices | `CartNotices` | Today's words, above the lines | kept |
| Line (`.line`) | `CartLine`, `CartLineShell` | Photo and name lead to the product; category and price each; stepper; "Remove". The line total has its own column from `lg` and stands beside the stepper on phones | `cart-line` (kept) |
| Short or sold out | in `CartLine` | Today's words and fix, as a warning notice inside the line | kept |
| Gift band | in the page | Words only | `cart-gift-band` |
| Continue shopping | `TextLink` | To `/shop` | `cart-continue` |
| Tag | `CartSummary` in `SummaryTag` | Subtotal, fee, total, "Checkout", ways to pay. The button is off while a line needs attention, with today's reason | `cart-summary` (kept) |

## Empty cart: `CheckoutCartEmpty`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Opening | `PageOpening` | "Your cart", no count | `page-opening` |
| Message | `EmptyState look="ring"` | `h2`, line, "Go to the shop", "Shop by occasion" | `cart-empty` (kept) |
| Checkout with an empty cart | `CheckoutEmpty` | Same look, its own line | kept |

## Details: `CheckoutDetails`, `ArDetails`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Opening | `PageOpening` with `CheckoutSteps` | | `page-opening` |
| Two columns | `CheckoutDetailsForm` | One form round both (research R7) | `checkout-details` (kept) |
| Numbered section (`.fs`) | `checkout/form-section.tsx`, new | Number beside the heading; on the dotted thread from `lg`. The number is hidden from screen readers | `form-section` |
| 01 Who | in the form | "I'm the recipient" fills empty fields, as today | |
| 02 Address | `SavedAddressPicker`, then `TextField` and `TextAreaField` from `address-fields.tsx` | Research R9 | `saved-address-picker` (kept), `address-fields` |
| 03 When | `DeliveryDateField`, `DeliverySlotField` | Research R10; the reason on a time that can't be booked | `delivery-calendar`, `delivery-chosen-day` |
| 04 Gift card | `GiftMessageField` | Research R11 | `gift-counter` (kept) |
| Tag | `SummaryTag` | Products, coupon, totals, "Continue to summary" | `summary-tag` |
| Coupon | `checkout/coupon-fields.tsx`, new | Field, applied code, reasons. `CouponForm` wraps it on the review step | `coupon-error`, `coupon-applied` (kept) |

Order on a phone: opening, sections 01 to 04, tag. States kept: too many orders, no delivery available,
the slot notice, a coupon that stopped working.

## Review: `CheckoutReview`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Opening | `PageOpening` with `CheckoutSteps` | "Details" ticked | `page-opening` |
| Delivery panel | `OrderSummary` | "Edit details"; name, phone, address, notes; date and time; gift card | `summary-address`, `summary-date`, `summary-gift` (kept) |
| Payment | `PlaceOrderForm` | Research R12. Test note, two cards, cash box | `payment-method`, `payment-option`, `payment-test-mode`, `cod-confirm` (kept) |
| Tag | `SummaryTag` | Products, coupon or field, totals, refusal, button, one line about paying | `place-order-button`, `place-order-error` (kept), `place-order-note` |

Order on a phone: opening, delivery, payment, tag.

## Order: `CheckoutOrder`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Opening | `PageOpening` with `media` | Research R13. `media` holds the number tag | `order-number` (kept) |
| Notices | `Alert` | Cancelling and payment answers | `order-notice`, `payment-notice` (kept) |
| Progress (`.tl`) | `OrderTimeline` | Research R14 | `order-timeline` (kept) |
| Delivery | in `OrderConfirmation` | Date, time, recipient, phone, address, notes, gift card | `order-delivery-date` (kept) |
| Payment | `OrderPayment` | Method, status, line, then today's actions | `order-payment` (kept) |
| Cancel | `CancelOrderForm` | A line about cancelling, then today's two steps. Too late: the reason and "Contact us" | kept |
| Tag | `SummaryTag` | Products with review links once delivered, totals, "My orders", "Continue shopping" | `order-line`, `order-total` (kept) |

Order on a phone: opening, progress, delivery, payment, cancel, tag.

## Style guide

`checkout-sample.tsx` shows the tag, steps, choice card, open calendar, gift card and progress thread in
place of the popover sample (FR-034).

## Removed

`ui/popover.tsx`, the `split` and `showPayment` choices of `OrderSummary`, the ids the address picker wrote
to (`ADDRESS_SOURCE_INPUT_ID`, `SAVE_ADDRESS_ROW_ID`), `coupon-form`'s own heading, and the text listed
under "Removed" in [text.md](text.md). `no-old-brand.test.ts` lists the names.
