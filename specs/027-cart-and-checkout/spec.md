# Feature Specification: Cart and Checkout

**Feature Branch**: `027-cart-and-checkout`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "027", the fourth feature of the rebrand in `docs/plan.md`: cart, empty
cart, checkout details, review and pay, and order placed, built from their canvas boards on top of the
shared pieces from 024 to 026. It also finishes what 024 left for these pages.

## Background

The cart, checkout and order pages have the new colours and page opening, but their layouts are still
the old ones. This feature rebuilds them. The rules for prices, stock, delivery, coupons, payment and
cancelling don't change.

**The boards are the look.** This spec says what each page holds and how it behaves. Sizes, spacing,
colours and layout come from the board's own code on the
[canvas](https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq), not from this text or from pictures.

| Page | English boards (phone, desktop) | Arabic boards |
|------|---------------------------------|---------------|
| Cart | `CheckoutCartPhone`, `CheckoutCart` | `ArCartPhone`, `ArCart` |
| Empty cart | `CheckoutCartEmptyPhone`, `CheckoutCartEmpty` | none: mirror the English board |
| Checkout, step 1: details | `CheckoutDetailsPhone`, `CheckoutDetails` | `ArDetailsPhone`, `ArDetails` |
| Checkout, step 2: review and pay | `CheckoutReviewPhone`, `CheckoutReview` | none: mirror the English board |
| Order placed, and the same order opened later | `CheckoutOrderPhone`, `CheckoutOrder` | none: mirror the English board |

**What is new for shoppers**, beyond the look:

- the totals sit on a large kraft tag, together with the button that leads to the next step
- the delivery calendar is always open on the page, beside the delivery times
- the gift message is written on a card in a kraft envelope, and shown on that card afterwards
- choosing a saved address hides the address fields
- a coupon can be entered on the first step too
- the empty cart also leads to the occasions

**Left over from 024, finished here for these pages** (`specs/024-brand-foundation/differences.md`):

| 024 row | What is finished here | Requirement |
|---------|-----------------------|-------------|
| D-06 | The checkout steps move inside the dark opening | FR-016 |
| D-08 | Form fields get their final look, with a border that is easy to see | FR-010 |
| D-09 | Links on their own line get the stem style | FR-011 |
| D-14 | Content moves from the old narrow column to the site's full frame | FR-009 |

## Clarifications

### Session 2026-12-23

- Q: When a customer picks a saved address, should the address fields disappear? → A: Yes, hide them, as on the board; the recipient's name and phone stay visible (FR-018).
- Q: Where can customers enter a coupon code? → A: On both steps; the review step shows the applied code, or the field when there is none (FR-022, FR-023, FR-027).
- Q: Which payment method is chosen when the review page opens? → A: Cash on delivery, as today, not card as on the board (FR-025).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Check the cart (Priority: P1)

A shopper opens the cart, sees each product with its photo, price and quantity, changes or removes
what they want, sees the total and goes to checkout.

**Why this priority**: Every order passes through the cart.

**Independent Test**: Open a cart with three products in both languages, on a phone and a desktop, next
to the boards. Change a quantity, remove a product and go to checkout.

**Acceptance Scenarios**:

1. **Given** a cart with products, **When** it loads, **Then** the opening shows the heading and the
   number of items, and each product shows its photo, name, category, price each, quantity, line total
   and "Remove".
2. **Given** the cart, **When** the shopper changes a quantity or removes a product, **Then** the line,
   totals, item count and header count update as they do today.
3. **Given** the cart, **When** it loads, **Then** the kraft tag shows subtotal, delivery fee, total,
   the "Checkout" button and how they can pay.
4. **Given** a product that is short or sold out, **When** the cart loads, **Then** its line says so and
   offers today's fix, and checkout waits until it is fixed.
5. **Given** the cart, **When** the shopper chooses "Continue shopping", **Then** the shop opens.

---

### User Story 2 - Say where and when the flowers go (Priority: P1)

A logged-in customer fills in four numbered sections: who receives the flowers, the address, the date
and time, and the gift card. Their order and its total stay in view beside the form on a desktop.

**Why this priority**: No order can be delivered without these details.

**Independent Test**: As a customer with saved addresses and one without, complete the first step in
both languages, on a phone and a desktop, next to the boards. Then try to continue with fields empty.

**Acceptance Scenarios**:

1. **Given** the first step, **When** it loads, **Then** the opening holds the heading and the two
   steps, with "Details" marked as the current one.
2. **Given** a customer with saved addresses, **When** the step loads, **Then** the addresses show as
   cards with "A new address" last, and today's choice is already made.
3. **Given** a saved address is chosen, **When** the customer looks at the form, **Then** the
   recipient's name and phone are filled in and the address fields are hidden; **When** they choose "A
   new address", **Then** the address fields show, with "Save to my addresses".
4. **Given** the calendar, **When** the customer chooses a day, **Then** the delivery times show which
   can be booked that day and why the others can't.
5. **Given** a chosen time that the new day can't take, **When** the day changes, **Then** the time is
   cleared and the customer is told.
6. **Given** the gift card, **When** the customer types, **Then** the characters left update.
7. **Given** a missing or wrong answer, **When** the customer continues, **Then** each problem shows by
   its field, focus moves to the first one, and nothing they typed is lost.
8. **Given** a complete form, **When** the customer presses "Continue to summary", **Then** the review
   step opens with those details.

---

### User Story 3 - Review the order and pay (Priority: P1)

The customer checks the delivery details, gift message, products and total, may use a coupon, chooses
card or cash, and places the order.

**Why this priority**: This is where the sale happens.

**Independent Test**: Place one order by card and one in cash, with and without a coupon, in both
languages, on a phone and a desktop, next to the board.

**Acceptance Scenarios**:

1. **Given** the review step, **When** it loads, **Then** "Details" is ticked, "Review" is marked as
   current, and the page shows who and where, date and time, the gift message on its card, and "Edit
   details".
2. **Given** a valid coupon, **When** it is applied, **Then** the kraft tag shows the code, the saving,
   the discount and the new total, with "Remove".
3. **Given** card is chosen, **When** the customer looks at the button, **Then** it says "Place order
   and pay" and the amount they pay now shows with it.
4. **Given** cash is chosen, **When** the customer places the order without ticking the cash
   confirmation, **Then** they are asked to tick it, as today.
5. **Given** the cart, a price, the fee, the time or the coupon changed since the page loaded, **When**
   the customer places the order, **Then** no order is made and the page says what changed, as today.
6. **Given** a slow connection, **When** the customer presses the button twice, **Then** one order is
   made.

---

### User Story 4 - See that the order is placed, and follow it (Priority: P1)

After placing the order, the customer sees thanks, the order number on a kraft tag, the progress, and
everything they ordered. The same page serves them later from "My orders".

**Why this priority**: People who have just paid need to know it worked.

**Independent Test**: Place an order and compare the page with its board. Then open orders that are
unpaid, preparing, on the way, delivered and cancelled, in both languages.

**Acceptance Scenarios**:

1. **Given** an order was just placed, **When** the page opens, **Then** the opening shows the thanks,
   the order number on a kraft tag and why to keep it, and also that a card payment was received, once
   it is confirmed.
2. **Given** any order, **When** the page opens, **Then** it shows progress, delivery details, gift
   message, payment, products and totals.
3. **Given** the order is opened later, **When** the page loads, **Then** the heading no longer thanks
   the customer, and the order number and current status show in its place.
4. **Given** a pending order, **When** the customer cancels it, **Then** they are asked to confirm, and
   the progress then shows it as cancelled, when and by whom.
5. **Given** an unpaid card order still within its time, **When** the page loads, **Then** it says how
   long is left and offers paying again or paying cash on delivery.
6. **Given** a delivered order, **When** the page loads, **Then** each product still has its review link.

---

### User Story 5 - Find a way on from an empty cart (Priority: P2)

A shopper with nothing in the cart sees a short message and two ways on: the shop and the occasions.

**Why this priority**: It keeps shoppers from leaving, but it is a small page.

**Independent Test**: Open the cart with nothing in it, in both languages, next to the board, and
follow both buttons. Open checkout with an empty cart.

**Acceptance Scenarios**:

1. **Given** an empty cart, **When** it opens, **Then** it shows the basket in a ring, the message, "Go
   to the shop" and "Shop by occasion".
2. **Given** the last product is removed, **When** the cart updates, **Then** the empty cart shows
   without a reload.
3. **Given** an empty cart, **When** a customer opens checkout, **Then** they see the same kind of
   message and no steps.

---

### Edge Cases

- **States the boards don't draw** (cart notices, stock warnings, too many orders, no delivery
  available, a coupon that stopped working, payment not completed): they keep today's words and rules,
  in the boards' notice style.
- **A long cart**: on a desktop, a kraft tag taller than the screen scrolls with the page, so its button
  can always be reached.
- **Long names, addresses and messages** in either language wrap inside their box. Text the customer
  typed keeps its own direction.
- **A gift message of several lines** keeps its line breaks on the card. **No gift message**: the page
  says so in words, without an empty envelope.
- **A saved address that is refused** (for example, its city is missing): the hidden fields
  open again with the error showing.
- **A coupon applied, removed or refused on the first step**: what the customer has typed in the form
  stays.
- **No total to pay, or a total too small for a card**: only cash on delivery is offered, with today's
  explanation, and no test-mode note.
- **Every time on a day is full**: the day can't be chosen, and it is announced as fully booked.
- **The device goes offline**: the notice and held forms from 023 work as today.
- **Without JavaScript**: the whole journey still works, with a plain date field in place of the
  calendar and the address fields always showing.
- **Widths between phone and desktop** use the phone layout, up to 1023 pixels.

## Requirements *(mandatory)*

### Functional Requirements

**All pages**

- **FR-001**: Each page MUST be built from its board's own code and use the pieces built in 024 to 026.
  The build rules in 024 (FR-001 to FR-003) apply: one phone-to-desktop switch at 1024 pixels, and old
  styles are replaced, not layered over.
- **FR-002**: Each finished page MUST be looked at once next to its board, on phone and desktop.
  Differences are fixed, and any kept on purpose are reported to the owner.
- **FR-003**: Existing motion MUST carry over to the piece that replaces it (removing a line, the basket
  count, the empty cart's entrance, the ring drawn around the first step of a new order). Motion that
  exists only on a board MUST NOT be added; it waits for the animation round after 029.
- **FR-004**: All text MUST exist in English and Arabic, with correct Arabic plural forms. New Arabic
  text is written as Arabic, not word for word.
- **FR-005**: Where a board's wording, count or example states a fact differently from the site, the
  site's correct fact MUST stay. Bracketed text on the boards is placeholder.
- **FR-006**: All rules for quantities, stock, prices, delivery dates and times, coupons, order limits,
  payment, cancelling and refunds MUST work as they do today, including every message they show.
- **FR-007**: The pages MUST keep their addresses and browser titles, and stay out of search engines.
- **FR-008**: Sections, pieces and text that only the old versions of these pages used MUST be removed.
- **FR-009**: Content on these pages MUST sit on the site's full frame, starting at the same edge as the
  words in the opening (024 D-14).
- **FR-010**: Fields, choice cards, delivery times and the quantity control MUST have the boards' look,
  except that their borders MUST stand out from the ground by at least 3 to 1 (024 D-08). Hover, focus,
  error and disabled states MUST be told apart by more than colour alone.
- **FR-011**: A link on its own line MUST use the stem style, and a link inside a sentence the straight
  underline (024 D-09).
- **FR-012**: Every control MUST have a tap area of at least 44 by 44 pixels. Text MUST have at least
  4.5 to 1 contrast, including the progress steps still to come, which the board draws too faint.

**Cart**

- **FR-013**: The cart MUST show what User Story 1 lists, then a band that mentions the gift card at
  checkout, then "Continue shopping".
- **FR-014**: The kraft tag MUST hold the subtotal, delivery fee, total, "Checkout" and the line about
  paying by card or in cash. On a desktop it stays in view beside the products.
- **FR-015**: The empty cart MUST show the board's message with "Go to the shop" and "Shop by occasion".
  Checkout with an empty cart uses the same design with its own words.

**Checkout, step 1: details**

- **FR-016**: The two checkout steps MUST sit inside the dark opening on both checkout pages, with the
  finished step ticked and the current one marked, also for screen readers (024 D-06).
- **FR-017**: The form MUST have the board's four numbered sections in its order: who receives the
  flowers, delivery address, when, gift card.
- **FR-018**: Saved addresses MUST show as choice cards with name, address and "Default" where it
  applies. Choosing one fills in the recipient's name and phone, which stay visible, and hides the
  address fields; "A new address" shows them. A customer without saved addresses sees the fields straight
  away.
- **FR-019**: The calendar MUST always be open on the page, with days that can't be booked disabled,
  fully booked days struck through and announced as such, and today and the chosen day marked. It MUST
  work with the keyboard and run right to left in Arabic.
- **FR-020**: The delivery times MUST sit beside the calendar on a desktop and under it on a phone, with
  the reason shown for any that can't be booked, and the chosen day in words below them.
- **FR-021**: The gift message MUST be written on a white card in a kraft envelope, with a visible focus
  state, today's limit of 250 characters and the number left.
- **FR-022**: The kraft tag MUST show the products, coupon field, totals and "Continue to summary". On a
  phone it comes after the form.
- **FR-023**: The coupon field on the first step MUST follow today's coupon rules and limits. Using it
  MUST NOT lose what the customer has typed or move them to another step.

**Checkout, step 2: review and pay**

- **FR-024**: The page MUST show the delivery panel with "Edit details" and the gift message on its
  card. It MUST include the recipient's phone and delivery notes, which the board leaves out.
- **FR-025**: The payment choices MUST show as cards, each with what is paid, when and by whom. Cash on
  delivery MUST be the one chosen when the page opens. The test-mode note MUST show above them whenever
  card payment is offered in test mode.
- **FR-026**: The cash confirmation box MUST stay, shown only while cash is chosen.
- **FR-027**: The kraft tag MUST show the products, coupon, totals and the button to place the order,
  with one line under it saying what is paid and when. An applied coupon shows its code, saving and
  "Remove"; without one, the coupon field shows.
- **FR-028**: When placing the order is refused, the reason MUST show where the customer is looking, and
  focus MUST move to it.

**Order page**

- **FR-029**: One design MUST serve the order page right after placing and on every later visit. The
  opening holds the order number on a kraft tag. Right after placing it also gives thanks; later its
  heading names the order and shows its status.
- **FR-030**: Progress MUST show the four steps on the dotted thread, with the time each was reached. The
  delivery step still to come shows the chosen date and time. A cancelled order shows that in its place.
- **FR-031**: The page MUST then show delivery, gift message, payment, cancelling where allowed, and the
  kraft tag with products, totals, "My orders" and "Continue shopping".
- **FR-032**: Everything today's page offers and the board doesn't draw MUST stay: paying again,
  switching to cash, "Check again", refund notes, the reason an order can't be cancelled, and review
  links on delivered orders.

**Shared pieces**

- **FR-033**: Pieces that other pages also use (fields, address form, empty message, order products)
  MUST keep those pages working. Their own redesign stays in 028 and 029.
- **FR-034**: The style guide MUST show the new shared pieces: the kraft summary tag, checkout steps,
  choice card, open calendar, gift card and progress thread.

### Key Entities

Nothing new is stored. The pages show the existing cart, checkout draft, saved addresses, delivery days
and times, coupon, order and payment.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Next to its board, on phone and desktop, the owner finds no difference on any page except
  the ones reported as kept on purpose.
- **SC-002**: A customer with a saved address goes from the cart to a placed order in under 2 minutes.
- **SC-003**: The total on both checkout steps, the order page and the order email is the same for the
  same order. The cart shows that total before any coupon.
- **SC-004**: No page scrolls sideways at any width from 320 to 1440 pixels, in either language.
- **SC-005**: A customer can place, pay for and cancel an order with the keyboard alone, and every
  control is announced by name to screen readers.
- **SC-006**: With JavaScript off, a customer can still go from the cart to a placed order.
- **SC-007**: All existing cart, checkout, coupon, payment, delivery and cancelling journeys still work.
- **SC-008**: None of these pages loads slower than today on a phone.

## Assumptions

- **Kept from the site where a board differs:** cash is the payment chosen at first, not card; the
  gift message holds 250 characters, not 200; the cash confirmation box stays; "We tie it on the morning
  of delivery" is left out of the progress, because a same-day order can be made later in the day.
- **The order page belongs here for every status**, because it is one page and the account boards for 028
  don't include it. The list of orders is in 028.
- **The test payment page** has no board. It keeps its layout and only takes on the new link style.
- **Photos** are the products' existing ones.
- **Out of scope:** the header, footer and order emails (024), the account pages, the empty wishlist and
  empty orders (028), staff pages (029), and the animation round (after 029).
- **Branching:** this branch starts from the local `redesign` branch and merges back into it.
