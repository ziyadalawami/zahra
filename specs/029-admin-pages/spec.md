# Feature Specification: Admin Pages

**Feature Branch**: `029-admin-pages`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "029", the last feature of the rebrand in `docs/plan.md`: all admin pages,
built from their canvas boards on top of the shared pieces from 024 to 028. It also finishes what 024
left for these pages.

## Background

The admin pages are the last ones with the old layouts. This feature rebuilds them: "the same brand,
quieter, for daily work", as the canvas puts it. What staff can do, who counts as staff, and the rules
for orders, stock, payments, reviews, coupons and delivery don't change.

**The boards are the look.** This spec says what each page holds and how it behaves. Sizes, spacing,
colours and layout come from the board's own code on the
[canvas](https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq), not from this text or from pictures.

| Page | Boards (each has a phone version with the same name plus `Phone`) |
|------|-------------------------------------------------------------------|
| Dashboard | `AdminDashboard` |
| Orders | `AdminOrders` |
| One order | `AdminOrder` |
| Products | `AdminProducts` |
| Edit a product | `AdminProduct` |
| Categories | `AdminCategories` |
| Occasions | `AdminOccasions` |
| Delivery | `AdminDelivery` |
| Customers | `AdminCustomers` |
| One customer | `AdminCustomer` |
| Reviews | `AdminReviews` |
| One review | `AdminReview` |
| Coupons | `AdminCoupons` |
| New coupon | `AdminCoupon` |

**Pages without a board** follow the closest one: add a product (`AdminProduct`), edit a coupon
(`AdminCoupon`), and edit a category or an occasion (the form panels of `AdminProduct` and
`AdminCoupon`). There are no Arabic admin boards; the Arabic pages mirror the English ones.

**What is new for staff**, beyond the look:

- the admin pages have their own frame: a dark side menu on a desktop, a slim top bar with a row of
  links on a phone. The shop's header and footer no longer show there
- the menu counts pending orders and reviews awaiting approval
- the dashboard greets the staff member by name, and "Needs attention" also lists products out of stock
- the status choices above the orders and coupons, and the sort choices above the customers, are links
  that work with one press
- a review that may break the content rules is already marked in the list
- low stock shows how many are left in the product list
- an order's history also shows when it was placed and when it was paid by card

**Left over from 024, finished here**: row D-09 of `specs/024-brand-foundation/differences.md`. Links
on their own line get the stem style, and the old link style then leaves the site (FR-009).

## Clarifications

### Session 2026-12-24

- Q: Where do staff find "Log out" and the language link on a phone? → A: In a small foot at the end of
  every admin page; the top bar stays as on the board.
- Q: How do the order filters the board leaves out show? → A: Behind a "More filters" button, which stays
  open while one of them is in use.
- Q: Does the new coupon form get the board's "Active" switch? → A: No. A new coupon starts active, as today.
- Q: How much does the payment column in the order list say? → A: One label, as on the board. The method of a
  paid order and the coupon are on the order's own page.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Move around the admin pages (Priority: P1)

A staff member sees where they are and what waits for them, and reaches any section, the shop or
"Log out" from every admin page.

**Why this priority**: Every other admin page sits inside this frame.

**Independent Test**: Open each section from the menu in both languages, on a phone and a desktop, next
to the boards. Then open an admin address as a customer and as a guest.

**Acceptance Scenarios**:

1. **Given** a desktop, **When** any admin page opens, **Then** the side menu shows the nine sections
   with the current one marked, who is logged in, "Back to the store", the language link and "Log out".
2. **Given** a phone, **When** any admin page opens, **Then** the top bar shows the logo, "Admin" and the
   way back to the store, and the nine sections stand in one row under it that scrolls sideways, with
   the current one in view. The end of the page shows who is logged in, the language link and "Log out".
3. **Given** pending orders or reviews awaiting approval, **When** the side menu shows, **Then** their
   number stands beside "Orders" or "Reviews"; with none, there is no number.
4. **Given** a page inside a section, such as one order, **When** it opens, **Then** its section stays
   marked and a link at the top leads back to the list.
5. **Given** a guest or a customer who isn't staff, **When** they open an admin address, **Then** they
   get today's answer and see no part of the admin frame.

---

### User Story 2 - Handle an order (Priority: P1)

A staff member finds an order, reads what to prepare and where it goes, and moves it to its next status.

**Why this priority**: This is the daily work of the shop.

**Independent Test**: Find orders by status, number, date, time slot, payment and coupon. Change a
status with and without the customer email, restore a cancelled order and mark a refund, in both
languages, next to the boards.

**Acceptance Scenarios**:

1. **Given** the orders page, **When** it opens, **Then** each order shows its number, when it was
   placed, its delivery day and time, recipient, total, status and payment, newest first.
2. **Given** a status choice, **When** it is pressed, **Then** the list shows only those orders and the
   other filters stay.
3. **Given** any filter used today (delivery date, time slot, payment, coupon), **When** staff press "More
   filters", **Then** it is there, and a filter in use stays visible and can be cleared.
4. **Given** an order, **When** it opens, **Then** it shows its status, products and charges, delivery,
   gift message, customer, payment and history as on the board.
5. **Given** a new status, **When** staff press "Review change", **Then** they see today's question with
   its notes about stock, email, coupon and payment, and nothing changes until they confirm.
6. **Given** a cancelled order that was paid, **When** it opens, **Then** it says a refund is needed and
   offers "Mark as refunded" with today's question.

---

### User Story 3 - See how the shop is doing (Priority: P2)

A staff member opens the dashboard and sees what needs attention, then sales, orders and stock for a
chosen period.

**Why this priority**: It is the first page staff see, but orders can be handled without it.

**Independent Test**: Open the dashboard with and without things to attend to, for each period and a
custom range, in both languages, next to the boards.

**Acceptance Scenarios**:

1. **Given** the dashboard, **When** it opens, **Then** it greets the staff member by name for the time
   of day at the store, with today's date.
2. **Given** products out of stock, refunds to make or reviews to approve, **When** the dashboard opens,
   **Then** each shows as one coloured link with its number that leads to that list.
3. **Given** nothing to attend to, **When** the dashboard opens, **Then** that strip isn't shown.
4. **Given** a period or a custom range, **When** it is chosen, **Then** every figure on the page that
   depends on it changes with it, as today.
5. **Given** the chart, **When** a staff member can't see or read it, **Then** "Show the numbers" opens
   the same figures as a table.

---

### User Story 4 - Keep the products right (Priority: P2)

A staff member finds a product, changes its text, price, stock, photos or flower information, adds a new
one, or deletes one.

**Why this priority**: Wrong stock or prices cost sales, but it happens less often than orders.

**Independent Test**: Search and filter the list. Add a product with photos, change every part of it,
then delete it, in both languages, next to the boards.

**Acceptance Scenarios**:

1. **Given** the product list, **When** it opens, **Then** each product shows its photo, name, category,
   price, stock and whether it is featured, with "Edit".
2. **Given** a product with 1 to 5 left, or none, **When** the list shows, **Then** its stock is a
   coloured label: "2 left" or "Out of stock".
3. **Given** the product form, **When** it opens, **Then** the English and Arabic fields stand side by
   side on a desktop and one after the other on a phone.
4. **Given** photos, **When** staff add, reorder, describe or remove them, or choose the main and hover
   photo, **Then** it works as today, in the board's photo grid.
5. **Given** a mistake in the form, **When** it is saved, **Then** the problem shows by its field, what
   was typed stays, and nothing is saved.
6. **Given** "Delete product", **When** it is pressed, **Then** today's question comes first.

---

### User Story 5 - Approve reviews (Priority: P2)

A staff member reads new reviews, decides on each photo and publishes, rejects or takes down the review.

**Why this priority**: Customers wait for their review to appear.

**Independent Test**: Publish, reject and take down reviews with and without photos, in both languages,
next to the boards.

**Acceptance Scenarios**:

1. **Given** the reviews page, **When** it opens, **Then** the reviews awaiting approval come first with
   their number, and each shows the product's photo and name, stars, words, reviewer, photo count and
   date.
2. **Given** a review whose words may break the content rules, **When** it shows in the list or on its
   own page, **Then** a warning says so.
3. **Given** one review, **When** it opens, **Then** the product, stars and words, the photos with a
   choice each, the reviewer, the decision and the earlier decisions show as on the board.
4. **Given** a rejection without a reason, or a photo without a choice, **When** the decision is sent,
   **Then** today's message shows and nothing changes.

---

### User Story 6 - Set delivery, coupons and shop text (Priority: P3)

A staff member changes delivery times, limits and the fee, manages coupons, and edits the names of
categories and occasions.

**Why this priority**: These change rarely.

**Independent Test**: Save delivery settings, create, edit, disable and enable a coupon, and edit one
category and one occasion, in both languages, next to the boards.

**Acceptance Scenarios**:

1. **Given** the delivery page, **When** it opens, **Then** each time slot is a panel with its hours,
   orders per day and an on/off switch, then the fee, and beside them the orders of the next 7 days with
   full slots marked.
2. **Given** the coupons page, **When** it opens, **Then** each coupon shows its code, discount, limits,
   last day, uses and status, and the status choices and code search narrow the list.
3. **Given** the coupon form, **When** percentage or fixed amount is chosen, **Then** only the fields for
   that type show.
4. **Given** an existing coupon, **When** it opens, **Then** it shows its status, its uses with a link to
   those orders, and today's way to disable or enable it.
5. **Given** the categories or occasions page, **When** it opens, **Then** each shows a photo and both
   names, with a way to edit them.

---

### User Story 7 - Look up a customer (Priority: P3)

A staff member finds a customer and sees their details and orders.

**Why this priority**: It is needed now and then, mostly when a customer calls.

**Independent Test**: Search, sort and open customers, in both languages, next to the boards.

**Acceptance Scenarios**:

1. **Given** the customers page, **When** it opens, **Then** each shows name, email, joined date, orders
   and total spent, with "Staff" and "Not verified" marked.
2. **Given** a sort choice, **When** it is pressed, **Then** the list is sorted that way and the search
   stays.
3. **Given** one customer, **When** the page opens, **Then** it shows their number of orders and total
   spent, then their details beside their orders. Nothing on the page can be changed.

---

### Edge Cases

- **States the boards don't draw** (an empty list, no result for a search, a wrong order number, a failed
  or expired payment, a payment that doesn't match the total, a restored order over its slot's limit, a
  change someone else already made, a deleted product or account): they keep today's words and rules, in
  the boards' panel and notice style.
- **A missing order, product, customer, review or coupon** shows the "not found" page as today, with a
  way back.
- **Many pages of orders, customers or reviews** use the board's page links; the filters stay.
- **Long names, codes, emails and reviews** in either language wrap inside their box. Text a customer
  typed keeps its own direction. Order numbers, codes, emails and phones always run left to right.
- **A wide table** on a small desktop fits its panel, or scrolls inside it. The page never scrolls
  sideways.
- **A long side menu on a low screen** can still be reached to its end.
- **A chart of 30 or more days** stays readable, as today.
- **A period with no orders** shows today's empty words in each panel.
- **A staff member with a very long name** doesn't push the greeting or the menu wider.
- **The device goes offline**: held forms and the offline message from 023 work as today, also without
  the shop's header.
- **A login older than 12 hours** asks staff to log in again and then returns to the same page, as today.
- **Without JavaScript**: every list, filter and form still works.
- **Widths between phone and desktop** use the phone layout, up to 1023 pixels.

## Requirements *(mandatory)*

### Functional Requirements

**All pages**

- **FR-001**: Each page MUST be built from its board's own code and use the pieces built in 024 to 028.
  The build rules in 024 (FR-001 to FR-003) apply: one phone-to-desktop switch at 1024 pixels, and old
  styles are replaced, not layered over.
- **FR-002**: Each finished page MUST be looked at once next to its board, on phone and desktop, icons
  included. Differences are fixed, and any kept on purpose are reported to the owner.
- **FR-003**: Admin pages MUST stay still: no entrances and no moving decoration, now or in the animation
  round. Hover, press, focus and loading states are fine.
- **FR-004**: All text MUST exist in English and Arabic, with correct Arabic plural forms. New Arabic
  text is written as Arabic, not word for word.
- **FR-005**: Where a board's wording, count or example states a fact differently from the site, the
  site's correct fact MUST stay. Bracketed text on the boards is placeholder.
- **FR-006**: Everything staff can do today MUST still be possible, with the same rules, questions,
  messages, emails and protection against overwriting someone else's change.
- **FR-007**: The pages MUST keep their addresses, including the filters in them, and stay out of search
  engines.
- **FR-008**: Sections, pieces and text that only the old versions of these pages used MUST be removed.
- **FR-009**: A link on its own line MUST use the stem style, and a link inside a sentence the straight
  underline (024 D-09). Links inside tables and list rows look as on the boards. After this feature no
  page uses the old link style.
- **FR-010**: Fields, choices and switches MUST have borders or shapes that stand out from the ground by
  at least 3 to 1. Status, stock and errors MUST be told apart by words, not by colour alone.
- **FR-011**: Every control MUST have a tap area of at least 44 by 44 pixels, also where a board draws it
  smaller. Text MUST have at least 4.5 to 1 contrast.

**The frame**

- **FR-012**: Every admin page MUST show the admin frame of User Story 1 in place of the shop's header and
  footer. The sections stand in the board's order: Dashboard, Orders, Customers, Products, Categories,
  Occasions, Delivery, Reviews, Coupons. The "not found" and error pages inside the admin pages are the
  exception: they fill the window with neither frame nor shop header, and lead back to the dashboard or the shop.
- **FR-013**: The side menu MUST stay in view while a long page scrolls.
- **FR-014**: The menu MUST show the number of orders that are Pending and of reviews awaiting approval.
  Screen readers hear what the number counts.
- **FR-015**: The language link and "Log out" MUST be on every admin page: at the foot of the side menu on a
  desktop, and in a small foot at the end of the page on a phone, with who is logged in. The language link
  stays on the same page.
- **FR-016**: The frame, its numbers and the staff member's name MUST NOT reach anyone who isn't staff.
  Every admin page and action keeps its own check, as today.
- **FR-017**: Each page MUST open with its heading, one line under it where the board has one, and its
  main action beside it on a desktop. Pages inside a section have the link back to their list above the
  heading.

**Lists**

- **FR-018**: On a desktop the orders, products, customers and coupons MUST be tables; on a phone each
  entry is one card. On a phone the whole card opens the entry, so a coupon's uses are plain text there;
  the coupon's own page links to its orders.
- **FR-019**: The status choices for orders and coupons, and the sort choices for customers, MUST be links
  that work at once and keep the other filters.
- **FR-020**: The orders page MUST keep today's filters for delivery date, time slot, payment and coupon
  code, which the board leaves out, behind a "More filters" button. They are open when the page opens with
  one of them in use, and one press clears them. The products page keeps its stock filter beside the
  category.
- **FR-021**: Every list that can be filtered or searched, and a customer's orders, MUST say how many
  entries match. Every list keeps today's words for being empty and for no match.
- **FR-022**: The payment of an order in the list MUST be one label, the first that applies:
  refund needed, refunded, paid, failed, cash on delivery, unpaid. The payment method of a paid order and
  the coupon with its discount are on the order's own page.

**Dashboard**

- **FR-023**: The greeting MUST be "Good morning", "Good afternoon" or "Good evening" by the store's time,
  with the staff member's name.
- **FR-024**: "Needs attention" MUST list products out of stock, refunds needed and reviews awaiting
  approval, each only when there is at least one.
- **FR-025**: The dashboard MUST show the period choices, the four figures, the chart with its numbers as
  a table, top products, orders by status and stock alerts, with today's rules for each. Each status
  still leads to its orders.

**One order**

- **FR-026**: Changing a status MUST start with choosing the new status from the ones allowed, then
  "Review change", then today's question with the email choice and every warning.
- **FR-027**: The history MUST begin with when the order was placed and, for a card order, when it was
  paid, then every status change with its time and who made it.
- **FR-028**: The payment section MUST keep the reference, the time limit for unpaid orders, the earlier
  payment attempts and the refund step.

**Products**

- **FR-029**: The product form MUST keep every field it has today, also those the board leaves out: care
  tips, both descriptions of each photo, and the limits shown as hints. Stock keeps working as today
  (see Assumptions).
- **FR-030**: "Save product", "Cancel" and "Delete product" MUST stand together at the end of the form, as
  on the board. "Cancel" returns to the list and saves nothing. Delete keeps its question and its note
  about carts and past orders, which now stands in the question.
- **FR-031**: Adding a product MUST use the same page without "View in the shop" and "Delete product".

**Reviews, delivery, coupons, categories and occasions**

- **FR-032**: Rejecting or taking down a review MUST keep today's reasons, and publishing today's rule
  that every photo is decided first.
- **FR-033**: The content warning of a review MUST also show in the list.
- **FR-034**: The delivery page MUST show the next 7 days with orders and limit for each slot, "Full" and
  "Off", as today.
- **FR-035**: The coupon form MUST keep today's fields, limits and locks after a coupon has been used. It
  has no "Active" switch: a new coupon starts active, and an existing one has its own button to disable or
  enable it.
- **FR-036**: The categories and occasions lists MUST show a photo beside each entry. An occasion uses its
  own photo; a category uses the main photo of its first product, or an empty
  photo ground when it has none. A category shows its number of products and an occasion its line of
  text, as on the boards.

**Shared pieces**

- **FR-037**: Pieces that shop pages also use (labels, fields, buttons, page links, the row of links) MUST
  keep those pages looking and working as they do now.
- **FR-038**: The style guide MUST show the new shared pieces: the admin frame, table, phone card, switch,
  filter row and history.

### Key Entities

Nothing new is stored. The pages show the existing orders, products, categories, occasions, delivery
settings, customers, reviews and coupons.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Next to its board, on phone and desktop, the owner finds no difference on any page except
  the ones reported as kept on purpose.
- **SC-002**: From the dashboard, a staff member opens a pending order and moves it to "Preparing" in
  under 1 minute, on a phone too.
- **SC-003**: Any of the nine sections opens with one press from any admin page.
- **SC-004**: No admin page scrolls sideways at any width from 320 to 1440 pixels, in either language.
- **SC-005**: Every task in the user stories can be done with the keyboard alone, and every control is
  announced by name to screen readers.
- **SC-006**: With JavaScript off, staff can still change an order's status, save a product, approve a
  review, and save delivery settings and coupons.
- **SC-007**: Guests and customers who aren't staff see no admin page, number or name, on every admin
  address.
- **SC-008**: All existing admin journeys still work.
- **SC-009**: No admin page loads slower than today on a phone.

## Assumptions

- **Kept from the site where a board differs:**
  - The extra filters on orders and products (FR-020), and the product fields the board leaves out
    (FR-029).
  - The stock field works as today: a starting number for a new product, and "change by" for an existing
    one, so an order placed meanwhile isn't overwritten. The board draws one plain number.
  - The coupon form leaves out the board's "Active" switch (FR-035), because creating a coupon switched off
    would be a new ability.
  - The customer page keeps its page links when a customer has many orders.
  - The content warning still names the word it found.
- **Taken from the boards where today differs:**
  - The section order in the menu.
  - Filters that were one form with a button become links where the board draws them so (FR-019).
  - The order list shows one payment label and no coupon (FR-022), and the occasions list no longer counts
    products (FR-036).
  - "Orders placed per day" and "Top products" stand side by side on a desktop, as do "Orders by status"
    and "Stock alerts".
- **The numbers in the menu** are read when a page opens. They don't change by themselves while the page
  stays open.
- **On a phone** the numbers stand in the section row too, although the board doesn't draw them there.
- **Out of scope:** new admin abilities, new filters, staff roles, emails, the shop's own pages, and any
  admin motion.
- **Branching:** this branch starts from the local `redesign` branch and merges back into it.
