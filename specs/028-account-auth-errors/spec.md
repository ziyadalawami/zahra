# Feature Specification: Account, Login and Error Pages

**Feature Branch**: `028-account-auth-errors`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "028", the fifth feature of the rebrand in `docs/plan.md`: my account,
orders, wishlist, reviews, write a review, their empty pages, log in, sign up, password pages, the 404
page and the connection error, built from their canvas boards on top of the shared pieces from 024 to
027. It also finishes what 024 left for these pages.

## Background

These are the last customer pages with the old layouts. This feature rebuilds them. The rules for
accounts, passwords, addresses, saved products, reviews and orders don't change.

**The boards are the look.** This spec says what each page holds and how it behaves. Sizes, spacing,
colours and layout come from the board's own code on the
[canvas](https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq), not from this text or from pictures.

| Page | Boards (each has a phone version with the same name plus `Phone`) |
|------|-------------------------------------------------------------------|
| My account | `AccountAccount` |
| Add an address, edit an address | `AccountAddress` |
| My orders | `AccountOrders`, in Arabic `ArOrders` |
| My orders, empty | `AccountOrdersEmpty` |
| My wishlist | `AccountWishlist` |
| My wishlist, empty | `AccountWishlistEmpty` |
| My reviews | `AccountReviews` |
| Write a review, edit a review | `AccountWriteReview` |
| Log in | `AuthLogin` |
| Sign up | `AuthSignup` |
| Check your email | `AuthCheckEmail` |
| Email verified | `AuthVerified` |
| Forgot password | `AuthForgot` |
| Choose a new password | `AuthReset` |
| Page not found | `ErrorsNotFound` |
| Connection error | `ErrorsConnection` |

Only My orders has Arabic boards. The other Arabic pages mirror the English board.

**What is new for customers**, beyond the look:

- the links between the four account pages sit inside the dark opening
- My orders shows photos of the products in each order
- saved products look like the shop's product cards
- My account has its own "Log out" button
- "Ready to review" and "Your reviews" stand side by side on a desktop
- writing a review has a "Cancel" button
- the empty orders page also leads to the occasions, and a verified email also leads to the shop
- the "Check your email" page says to look in the spam folder

**Left over from 024, finished here for these pages** (`specs/024-brand-foundation/differences.md`):

| 024 row | What is finished here | Requirement |
|---------|-----------------------|-------------|
| D-06 | The account links move inside the dark opening | FR-013 |
| D-09 | Links on their own line get the stem style | FR-011 |
| D-14 | Content moves from the old narrow column to the site's full frame | FR-009 |
| D-15 | The "Your account" label on the login card goes | FR-026 |

## Clarifications

### Session 2026-12-23

- Q: How much should each order in My orders show besides what the board draws? → A: Only when it matters: an order that can still be paid says so, with "Pay now"; delivery time, payment and coupon are on the order page (FR-017).
- Q: Should My orders have a line under its heading, like the other three account pages? → A: Yes, keep it, so the account links stay in the same place (FR-013).
- Q: Should My account keep the list of links to its sections on a phone? → A: No, only on a desktop, as on the board (FR-014).
- Q: Should products in the wishlist still show their star rating? → A: No, the card is the same as in the shop (FR-019).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Log in or create an account (Priority: P1)

A visitor logs in, or signs up and verifies their email, with a password or with Google.

**Why this priority**: Checkout, orders, the wishlist and reviews all need an account.

**Independent Test**: Sign up, open the email link and log in, in both languages, on a phone and a
desktop, next to the boards. Then try a wrong password and an email that already has an account.

**Acceptance Scenarios**:

1. **Given** the log in page, **When** it opens, **Then** the dark opening shows the arch mark and
   "Welcome back", and the card holds the Google button, email, password, "Forgot your password?",
   "Log in" and the way to sign up.
2. **Given** a visitor who was sent here from another page, **When** the page opens, **Then** the card
   first says why, as today, and after logging in they return to that page.
3. **Given** a wrong email or password, **When** they press "Log in", **Then** they see today's
   message, the email stays and the password is cleared.
4. **Given** a completed sign-up, **When** it is sent, **Then** "Check your email" shows the address,
   the spam folder tip and "Resend email".
5. **Given** the link in the email, **When** it is opened, **Then** the page says the email is verified,
   with "Log in" and "Browse the shop".
6. **Given** a link that is old, wrong or already used, **When** it is opened, **Then** the page says so
   in the same design and offers today's way on.

---

### User Story 2 - Get back in with a new password (Priority: P1)

A customer who forgot their password asks for a link and chooses a new password.

**Why this priority**: Without it, they lose access to their orders.

**Independent Test**: Ask for a link, open it and set a new password, in both languages, next to the
boards. Then open the used link again.

**Acceptance Scenarios**:

1. **Given** the forgot password page, **When** the customer sends an email address, **Then** the answer
   is the same whether or not it has an account, as today.
2. **Given** a valid link, **When** they choose a new password twice, **Then** the page says it was
   changed and leads to "Log in".
3. **Given** two different passwords, or one that is too short, **When** they send the form, **Then** the
   problem shows by its field.
4. **Given** a link that no longer works, **When** it is opened, **Then** the page says so and offers a
   new one.

---

### User Story 3 - Find an order (Priority: P1)

A customer opens My orders and recognises the right order by its photos, number, dates and status.

**Why this priority**: It is what customers come back to their account for.

**Independent Test**: Open My orders with orders in every status, in both languages, on a phone and a
desktop, next to the boards. Then open it with no orders.

**Acceptance Scenarios**:

1. **Given** a customer with orders, **When** the page opens, **Then** each order shows product photos,
   its number, when it was placed, when it is delivered, its status and its total, newest first.
2. **Given** an unpaid card order still within its time, **When** the page opens, **Then** that order
   says it is waiting for payment, or that the payment failed, and offers "Pay now".
3. **Given** an order, **When** the customer chooses it, **Then** the order page opens.
4. **Given** a customer without orders, **When** the page opens, **Then** it says so and leads to the
   shop and the occasions.

---

### User Story 4 - Keep account details up to date (Priority: P2)

A customer changes their name or phone, manages saved addresses, changes their password and logs out.

**Why this priority**: It makes the next order faster, but customers can order without it.

**Independent Test**: Change the details, add, edit, set as default and delete an address, change the
password and log out, in both languages, next to the boards. Repeat with a Google-only account.

**Acceptance Scenarios**:

1. **Given** My account, **When** it opens, **Then** it shows personal details, saved addresses, password
   and "Log out", and on a desktop a list of these sections stays in view beside them.
2. **Given** changed details, **When** they are saved, **Then** the page confirms it in that section.
3. **Given** saved addresses, **When** the page opens, **Then** they show as cards with the default one
   marked, each with the actions it has today.
4. **Given** the address form with a wrong answer, **When** it is sent, **Then** the problem shows by its
   field and nothing typed is lost.
5. **Given** a Google-only account, **When** the page opens, **Then** the password section offers "Set a
   password", as today.
6. **Given** any section, **When** the customer presses "Log out", **Then** they are logged out, as from
   the header.

---

### User Story 5 - Buy from the wishlist (Priority: P2)

A customer sees their saved products as shop cards, moves one to the cart or removes it.

**Why this priority**: It turns saved products into orders.

**Independent Test**: Open a wishlist with products in stock and one sold out, in both languages, next to
the boards. Move one, remove one, then empty the list.

**Acceptance Scenarios**:

1. **Given** saved products, **When** the page opens, **Then** the opening says how many there are, and
   each card shows the photo, price tag, name, category, heart, "Move to cart" and "Remove".
2. **Given** a sold-out product, **When** the page opens, **Then** its tag and button say so, and it can
   only be removed.
3. **Given** a product, **When** it is moved to the cart, **Then** its card goes, the header count
   updates and a message offers "View cart".
4. **Given** a product, **When** the heart or "Remove" is pressed, **Then** its card goes at once and
   comes back only if removing failed.
5. **Given** an empty wishlist, **When** the page opens, **Then** it says how to save products and leads
   to the shop.

---

### User Story 6 - Review a product (Priority: P2)

A customer sees what they can review, writes a review with stars, words and photos, and later edits or
deletes it.

**Why this priority**: Reviews help other shoppers choose, but few visits lead here.

**Independent Test**: Write, edit and delete a review with photos, in both languages, on a phone and a
desktop, next to the boards.

**Acceptance Scenarios**:

1. **Given** My reviews, **When** it opens, **Then** products ready to review and the customer's own
   reviews show, side by side on a desktop and one after the other on a phone.
2. **Given** the customer's reviews, **When** the page opens, **Then** each shows its product, stars,
   words, photos and status, and one that wasn't published says why.
3. **Given** the review form, **When** the customer types or adds photos, **Then** the counts of
   characters and photos update, and each photo can be removed.
4. **Given** a missing rating or a photo that can't be used, **When** the form is sent, **Then** today's
   message shows by that part and the words stay.
5. **Given** the form, **When** the customer presses "Cancel", **Then** My reviews opens and nothing is
   saved.
6. **Given** a product the customer hasn't received, **When** they open its review page, **Then** it says
   why they can't review it, as today.

---

### User Story 7 - Find a way on when something goes wrong (Priority: P3)

A visitor who lands on a missing page, or whose connection drops, understands what happened and what to
do next.

**Why this priority**: It is rare, but without it the visitor leaves.

**Independent Test**: Open an address that doesn't exist and cut the connection while sending a form, in
both languages, next to the boards.

**Acceptance Scenarios**:

1. **Given** an address that doesn't exist, **When** it is opened, **Then** the page says so and leads to
   the shop and the home page.
2. **Given** the connection drops while something is being sent, **When** the error page shows, **Then**
   it says the result can't be confirmed, with "My orders" and "Try again".
3. **Given** a fault in the store itself, **When** the error page shows, **Then** it uses the same design
   with today's words, "Try again" and "Back to home".

---

### Edge Cases

- **States the boards don't draw** (nothing to review, no reviews yet, no saved addresses, the most
  addresses allowed, delete questions, a review already changed elsewhere, too many attempts, the four
  Google messages, an email that couldn't be sent): they keep today's words and rules, in the boards'
  notice style.
- **A product in an order that no longer exists or has no photo**: the order still shows, with the
  same stand-in for its photo as on the order page.
- **An order with many products**: only the first few photos show, as many as the board draws.
- **An order being prepared**: no board page shows this status, but the
  boards' styles have its colour, which is used.
- **Long names, labels, addresses and reviews** in either language wrap inside their box. Text the
  customer typed keeps its own direction. Emails, phones and order numbers always run left to right.
- **A long email address** on "Check your email" wraps without pushing the page wider.
- **A wishlist of 100 products** stays usable, with photos loaded as they are needed.
- **The four account links on a small phone** stay on one line and scroll sideways, with the current
  one in view.
- **The device goes offline**: the notice and held forms from 023 work as today.
- **Without JavaScript**: every form still works, and results show on the page.
- **Widths between phone and desktop** use the phone layout, up to 1023 pixels.

## Requirements *(mandatory)*

### Functional Requirements

**All pages**

- **FR-001**: Each page MUST be built from its board's own code and use the pieces built in 024 to 027.
  The build rules in 024 (FR-001 to FR-003) apply: one phone-to-desktop switch at 1024 pixels, and old
  styles are replaced, not layered over.
- **FR-002**: Each finished page MUST be looked at once next to its board, on phone and desktop, icons
  included. Differences are fixed, and any kept on purpose are reported to the owner.
- **FR-003**: Existing motion MUST carry over to the piece that replaces it (a removed wishlist card,
  the empty pages' entrance, the login card's entrance). Motion that exists only on a board MUST NOT be
  added; it waits for the animation round after 029.
- **FR-004**: All text MUST exist in English and Arabic, with correct Arabic plural forms. New Arabic
  text is written as Arabic, not word for word.
- **FR-005**: Where a board's wording, count or example states a fact differently from the site, the
  site's correct fact MUST stay. Bracketed text on the boards is placeholder.
- **FR-006**: All rules for logging in, signing up, passwords, Google, attempt limits, addresses, the
  wishlist, reviews and orders MUST work as they do today, including every message they show.
- **FR-007**: The pages MUST keep their addresses and browser titles, and stay out of search engines.
- **FR-008**: Sections, pieces and text that only the old versions of these pages used MUST be removed.
- **FR-009**: Content on these pages MUST sit on the site's full frame, starting at the same edge as the
  words in the opening (024 D-14). Text and forms keep the narrower widths their boards give them.
- **FR-010**: Fields, choices and star ratings MUST have borders or shapes that stand out from the ground
  by at least 3 to 1. Hover, focus, error and disabled states MUST be told apart by more than colour
  alone.
- **FR-011**: A link on its own line MUST use the stem style, and a link inside a sentence the straight
  underline (024 D-09).
- **FR-012**: Every control MUST have a tap area of at least 44 by 44 pixels, also where a board draws it
  smaller. Text MUST have at least 4.5 to 1 contrast.

**Account pages**

- **FR-013**: My account, My orders, My wishlist and My reviews MUST share one opening with the heading,
  one line under it, and links to all four pages with the current one marked, also for screen readers
  (024 D-06).
- **FR-014**: My account MUST show the four sections of User Story 4 as panels. On a desktop the list of
  sections stays in view beside them and marks one of them; on a phone it is left out, as on the board.
- **FR-015**: Each saved address MUST show its name, recipient, phone, address and notes, with "Edit",
  "Delete" and, unless it is the default, "Set as default".
- **FR-016**: The add and edit address pages MUST open with the path back to My account, the heading and
  one line, then the form with "Save address" and "Cancel".
- **FR-017**: Each order in My orders MUST be one link with what User Story 3 lists. An order that
  can still be paid MUST also show its payment status and "Pay now", which the board leaves out. Delivery
  time, payment method and coupon leave the list; they stay on the order page.
- **FR-018**: A line under the orders MUST say how many there are.
- **FR-019**: Saved products MUST use the shop's product card, four in a row on a desktop and without a
  star rating, with "Move to cart" and "Remove" under it.
- **FR-020**: The empty orders and empty wishlist pages MUST use the same design as the empty cart. The
  empty orders page leads to the shop and the occasions, the empty wishlist to the shop. The old empty
  design is then removed.

**Reviews**

- **FR-021**: My reviews MUST show the two lists of User Story 6, each with today's words when it is
  empty.
- **FR-022**: Each of the customer's reviews MUST show its status and, when it wasn't published, the
  reason and that editing sends it again. "Edit" and "Delete review" stay, with today's question before
  deleting.
- **FR-023**: The review page MUST open with the product's photo, the path back to My reviews and the
  product's name. The form holds rating, words with their limits and count, photos with their limits
  and count, "Send review" and "Cancel".
- **FR-024**: The star rating MUST work with the keyboard, touch and a screen reader, and fill from the
  start side in both languages.
- **FR-025**: Editing a review MUST use the same page with today's differences: the current status, the
  photos already sent, the note that it goes back for approval, "Save changes" and deleting.

**Login pages**

- **FR-026**: Every login, sign-up, email and password page MUST have the dark opening with the arch mark
  and heading, and the white card that overlaps it. The "Your account" label goes (024 D-15).
- **FR-027**: When a page's result replaces its form (check your email, password changed, a link that
  doesn't work), the heading in the opening MUST change with it, and screen readers MUST be told.
- **FR-028**: The new words on these pages MUST NOT reveal whether an email address has an account.
- **FR-029**: The Google button MUST show only when Google login is on, above the form with "or" between
  them, and keep Google's own mark unchanged.
- **FR-030**: "Check your email" MUST show the envelope drawing, the address, the spam folder tip,
  "Resend email" with today's waiting time, and the way back to log in. The page after asking for a
  password link uses the same design with today's words.
- **FR-031**: While a login page loads, what shows in its place MUST fit the new layout, so the page
  doesn't jump.

**Error pages**

- **FR-032**: The 404 page, the connection error and the general error MUST share one dark design that
  fills the space between header and footer.
- **FR-033**: The 404 page MUST have "Go to the shop" as its main button and "Back to home" as the second.
  The connection error has "My orders" first and "Try again" second.
- **FR-034**: The two plain pages that show without a header (an address without a language, and a fault
  so early that the site can't load) MUST take the same colours and buttons.

**Shared pieces**

- **FR-035**: Pieces that staff pages also use (status labels, the row of page links, fields, review
  parts) MUST keep those pages working. Their own redesign stays in 029.
- **FR-036**: The style guide MUST show the new or changed shared pieces: the account links, order row,
  wishlist card, login card and error page.

### Key Entities

Nothing new is stored. The pages show the existing customer, saved addresses, orders, saved products and
reviews.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Next to its board, on phone and desktop, the owner finds no difference on any page except
  the ones reported as kept on purpose.
- **SC-002**: A returning customer goes from the home page to a chosen past order in under 1 minute,
  logging in included.
- **SC-003**: No page scrolls sideways at any width from 320 to 1440 pixels, in either language.
- **SC-004**: Every task in the user stories can be done with the keyboard alone, and every control is
  announced by name to screen readers.
- **SC-005**: With JavaScript off, a customer can still sign up, log in, reset their password, manage
  addresses, use the wishlist and write a review.
- **SC-006**: For an email with an account and one without, the forgot password page shows the same
  answer.
- **SC-007**: All existing account, login, Google, wishlist, review, order and offline journeys still
  work.
- **SC-008**: None of these pages loads slower than today on a phone.

## Assumptions

- **Kept from the site where a board differs:**
  - My orders keeps its line under the heading, which the board leaves out, so the account links stay in
    the same place on all four pages.
  - An order that can still be paid keeps its payment status and "Pay now" (FR-017).
  - The password section keeps its explanation, including that other devices are logged out, and its
    "Forgot your password?" link.
  - Each of the customer's reviews keeps showing its photos, which the board leaves out.
  - The photo rule for reviews keeps its full wording: no faces and no religious content.
- **Taken from the boards where today differs:**
  - The log in heading becomes "Welcome back". The browser title stays "Log in".
  - The saved product cards show the category and no star rating, like the shop's cards.
  - The 404 page and the connection error change which button comes first (FR-033).
- **The photos in My orders** are the products' existing ones, as on the order page.
- **Out of scope:** the header, footer and emails (024), the order page itself (027, every status), the
  reviews on product pages (026), staff pages (029), and the animation round (after 029).
- **Branching:** this branch starts from the local `redesign` branch and merges back into it.
