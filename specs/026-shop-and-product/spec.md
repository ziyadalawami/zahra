# Feature Specification: Shop and Product Pages

**Feature Branch**: `026-shop-and-product`

**Created**: 2026-12-22

**Status**: Draft

**Input**: User description: "026", the third feature of the rebrand in `docs/plan.md`: shop, category,
occasions and one occasion, product page, all reviews, search, filters and the phone menu, built from
their canvas boards on top of the shared pieces from 024.

## Background

Features 024 and 025 gave the site its new shared pieces and rebuilt Home, About, Contact and
Privacy. The pages where people choose flowers already have the new colours, page opening and product
card, but their layouts are still the old ones. This feature rebuilds those pages, the search panel,
the filters and the phone menu.

**The boards are the look.** This spec says what each page holds and how it behaves. Sizes, spacing,
colours and layout come from the board's own code on the
[canvas](https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq), not from this text or from pictures.

| Page or piece | English boards (phone, desktop) | Arabic boards |
|---------------|---------------------------------|---------------|
| Shop | `ShopShopPhone`, `ShopShop` | `ArShopPhone`, `ArShop` |
| Category, with filters on | `ShopCategoryPhone`, `ShopCategory` | none: mirror the English board |
| Occasions | `ShopOccasionsPhone`, `ShopOccasions` | none: mirror the English board |
| One occasion | `ShopOccasionPhone`, `ShopOccasion` | none: mirror the English board |
| Product | `ShopProductPhone`, `ShopProduct` | `ArProductPhone`, `ArProduct` |
| All reviews | `ShopReviewsAllPhone`, `ShopReviewsAll` | none: mirror the English board |
| Filters | `ShopFilters` (the sheet at every width, FR-013) | none: mirror the English board |
| Search panel | `ShopSearch` (phone only) | none: mirror the English board |
| Phone menu | `ShopMenu` (phone only) | none: mirror the English board |

**What is new for shoppers**, beyond the look:

- product counts on the category tabs and beside each occasion in the filters
- a same-day delivery tile among the shop's products
- search results while typing, with recent searches and occasion links
- the product's occasions and "You may also like" on the product page
- the number of reviews for each star rating on the all-reviews page
- links to the other occasions at the end of an occasion page

## Clarifications

### Session 2026-12-22

- Q: On a desktop, what should the "Filters" button on the main shop page open? → A: The phone's filter sheet, sliding in from the side; the shop keeps four products a row (FR-013).
- Q: On a desktop, how should search open? → A: In today's card under the search icon, grown to hold the results, recent searches and occasions (FR-029).
- Q: When filters are on, what number should each category tab show? → A: The number the shopper will see there, counting only the products that match (FR-011).
- Q: Where should the same-day delivery tile show? → A: Only on the main shop's first page, with no filter, search or changed sort (FR-017).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse and narrow the shop (Priority: P1)

A shopper opens the shop, sees how many products each category holds, and moves between categories.
They narrow the products by occasion, colour and price, sort them, and page through the rest.

**Why this priority**: Every purchase starts by finding a product, and most shoppers do it here.

**Independent Test**: Open the shop and a category in both languages, on a phone and a desktop, next
to their boards. Switch categories, filter, sort, page forward and clear the filters.

**Acceptance Scenarios**:

1. **Given** the shop, **When** it loads, **Then** the dark opening holds the heading, the lead and
   the category tabs, each with its number of products, and the open category is marked.
2. **Given** a category page, **When** it loads, **Then** its opening also has the path back to the
   shop.
3. **Given** the shop or a category page, on any screen, **When** the shopper presses "Filters", **Then** a sheet opens with occasion,
   colour and price; its button counts the products that would match, and nothing behind it changes
   until they press that button.
4. **Given** the filter sheet, **When** the shopper presses "Clear all", **Then** every choice in the
   sheet is emptied and the count updates; **When** they close it another way, **Then** their
   unapplied choices are dropped.
5. **Given** the filter sheet, **When** the shopper presses its "Show" button, **Then** the products, the count, the numbers on the tabs and the applied filters update together.
6. **Given** applied filters, **When** the shopper removes one or clears all, **Then** the products
   update and the sort stays as it was.
7. **Given** more products than fit on a page, **When** the shopper chooses another page, **Then**
   the filters and sort are kept and the current page is marked.
8. **Given** a filtered page, **When** the shopper shares or reloads its address, **Then** the same
   products, filters and sort show.
9. **Given** the first page of the unfiltered shop, **When** the shopper scrolls the products,
   **Then** a dark tile states the same-day delivery rule and links to the delivery times.

---

### User Story 2 - Decide on a product and add it to the basket (Priority: P1)

A shopper looks at a product's photos, reads its price, rating, description and delivery facts, sets
a quantity and adds it to the basket. Below, they find its flower information, its reviews and other
flowers they may like.

**Why this priority**: This is the only place where shoppers add a product to the basket.

**Independent Test**: Open a product in stock, a sold-out one, one with reviews and one without, in
both languages, on a phone and a desktop, next to the board. Add one to the basket.

**Acceptance Scenarios**:

1. **Given** a product page, **When** it loads, **Then** it shows the path back through the shop and
   category, the photos, name, price on a kraft tag, rating, description, quantity, "Add to cart",
   heart, delivery facts and the occasions it suits.
2. **Given** a phone, **When** the shopper swipes the photo, **Then** the next photo shows and the
   dots mark its place; **When** the window is narrow but they use a mouse, **Then** previous and next
   arrows do the same.
3. **Given** a desktop, **When** the shopper chooses a small photo, **Then** the large photo changes
   to it and the small one is marked.
4. **Given** a product in stock, **When** the shopper sets a quantity and adds it, **Then** the basket
   count and the messages work as they do today, including the limits.
5. **Given** a sold-out product, **When** the page loads, **Then** it says "Sold out" and can't be
   added, and the heart still works.
6. **Given** a product without reviews, **When** the page loads, **Then** it says "No reviews yet" by
   the price and in the reviews section, with no average.
7. **Given** a visitor or customer, **When** they reach the reviews, **Then** they get the same
   invitation as today: log in, write, edit, or why they can't review.
8. **Given** the product page, **When** the shopper reaches the end, **Then** up to four other
   products show, never the product itself, with a link to the whole category.
9. **Given** the Arabic page, **When** it states the same-day rule, **Then** it reads "قبل ساعتين" for
   two hours, not "قبل 2 ساعة".

---

### User Story 3 - Find flowers by name (Priority: P2)

A shopper presses the search icon on any page, starts typing a name and sees matching products at
once. Before typing, they can repeat a recent search or go to an occasion.

**Why this priority**: Shoppers who know what they want get there fastest, but browsing works
without it.

**Independent Test**: On a phone and a desktop, in both languages, open search from the home page,
type part of a name, open a result, then search again and use a recent search.

**Acceptance Scenarios**:

1. **Given** any page, **When** the shopper opens search, **Then** the cursor is in the field, with
   their recent searches (if any) and the occasions below it.
2. **Given** the open panel, **When** they type at least two characters, **Then** the number of
   matches and the first few products show with photo, name, category and price, and the matching
   part of each name is marked.
3. **Given** results, **When** they choose one, **Then** its product page opens; **When** they choose
   "See all results" or press Enter, **Then** the shop opens with that search.
4. **Given** a search with no match, **When** the results come back, **Then** the panel says so in
   words and still offers the occasions.
5. **Given** results are still loading or can't be reached, **When** the shopper presses Enter,
   **Then** the search still opens in the shop.
6. **Given** the open panel, **When** they press Escape or the close button, **Then** it closes and
   focus returns to the search icon.

---

### User Story 4 - Choose flowers for an occasion (Priority: P2)

A shopper with a reason in mind opens the occasions, picks one from its photo, and sees the flowers
that suit it. If it isn't the right one, the other occasions are at the end of the page.

**Why this priority**: Gifts are a main reason to buy flowers, and this is the shortest way in for
someone who doesn't know what to choose.

**Independent Test**: Open the occasions and one occasion in both languages, on a phone and a
desktop, next to their boards. Open an occasion, sort its products and go to another occasion.

**Acceptance Scenarios**:

1. **Given** the occasions page, **When** it loads, **Then** all eight occasions show with photo,
   name, number and product count, and on desktop also their description.
2. **Given** the occasions page, **When** the shopper reaches the end, **Then** a closing section
   leads to the whole shop.
3. **Given** one occasion, **When** it loads, **Then** its opening has the path back, heading,
   description, product count and the occasion's photo in an arch.
4. **Given** one occasion, **When** the shopper reaches the end of its products, **Then** the seven
   other occasions are listed with their photos, each a link.
5. **Given** an occasion without products, **When** it loads, **Then** it says so, leads to the shop
   and still lists the other occasions.

---

### User Story 5 - Get around from the phone menu (Priority: P2)

A shopper on a phone opens the menu and sees the four main pages in large type, their account links,
the studio's area and hours, and the other language.

**Why this priority**: It is the main way around on phones, but today's menu already works.

**Independent Test**: On a phone, open the menu as a guest, a customer and a staff member, in both
languages, next to the board. Follow each link, change the language and log out.

**Acceptance Scenarios**:

1. **Given** a phone, **When** the shopper opens the menu, **Then** it fills the screen in
   pomegranate with the main pages, and the open page is marked.
2. **Given** a guest, **When** the menu opens, **Then** "Log in" takes the place of the account links
   and brings them back to the same page after login.
3. **Given** a logged-in customer, **When** the menu opens, **Then** it has My account, My orders, My
   wishlist, My reviews and Log out; staff also get Admin.
4. **Given** the open menu, **When** the shopper chooses a page, presses Escape or the close button,
   **Then** the menu closes; focus returns to the menu button when no new page opens.
5. **Given** a short screen or large text, **When** the menu is taller than the screen, **Then** it
   scrolls and every link can be reached.

---

### User Story 6 - Read every review of a product (Priority: P3)

A shopper who wants more than the newest reviews opens the full list, sees how the ratings are
spread, and reads the reviews with their photos.

**Why this priority**: Only products with many reviews have this page, and the newest ones already
show on the product page.

**Independent Test**: Open the reviews of a product with more than ten published reviews, in both
languages, on a phone and a desktop, next to the board.

**Acceptance Scenarios**:

1. **Given** the reviews page, **When** it loads, **Then** it shows the path back, the product's
   photo and name, the average, the total and the number of reviews for each star rating.
2. **Given** the list, **When** the shopper reads it, **Then** reviews come newest first, ten a page,
   each with stars, date, text, photos and the customer's display name.
3. **Given** a review photo, **When** the shopper chooses it, **Then** it opens large, as it does
   today.
4. **Given** the page, **When** the shopper wants to review, **Then** they get the same invitation as
   on the product page.

---

### Edge Cases

- **No product matches** the filters or a search: the shop says so and offers to clear them.
- **Few matches**: when one to three products are left with filters on, a panel under them says how
  many and offers to clear the filters.
- **A price that isn't a whole number**: the field shows today's error and the value is ignored.
- **Fewer than six products in the shop, or every delivery slot turned off**: the same-day tile isn't shown.
- **A category or occasion with no products**: its count shows 0 on a tab and "Coming soon" on the
  occasions page, as today.
- **A product with one photo**: no small photos and no dots.
- **A product with no occasions, or no other products in the shop**: that part isn't shown.
- **Long names** in either language wrap; they don't push the price tag, heart or buttons away.
- **Many products or pages**: the page numbers shorten with a gap, as today.
- **Fast typing in search**: only the results for the last text typed show.
- **Recent searches can't be stored** (private browsing): that part isn't shown.
- **Without JavaScript**: filters, sort, search, paging, photos, adding to the basket and all links
  still work. The search field goes to the shop's results, with no live results or recent searches.
- **Offline**: the notice and held forms from 023 work as today.
- **Widths between phone and desktop**: the phone layout is used up to 1023 pixels. Where the product
  grid needs more columns on a tablet, this comes from content fitting its space, not from a second
  layout switch (FR-001).

## Requirements *(mandatory)*

### Functional Requirements

**All pages**

- **FR-001**: Each page MUST be built from its board's own code and use the pieces built in 024 and
  025. The build rules in 024 (FR-001 to FR-003) apply: one phone-to-desktop switch at 1024 pixels,
  and old styles are replaced, not layered over.
- **FR-002**: Each finished page MUST be looked at once next to its board, on phone and desktop.
  Differences are fixed, and any kept on purpose are reported to the owner.
- **FR-003**: Existing motion MUST carry over to the piece that replaces it (entrances, card hover,
  photo moving from card to product page, basket count, menu and sheet sliding). Motion that exists
  only on a board MUST NOT be added; it waits for the animation round after 029.
- **FR-004**: All text, including photo descriptions, MUST exist in English and Arabic, with correct
  Arabic plural forms. New Arabic text is written as Arabic, not word for word.
- **FR-005**: Where a board's wording, count or example states a fact differently from the site, the
  site's correct fact MUST stay. Bracketed text on the boards is placeholder.
- **FR-006**: The pages MUST keep their addresses, search titles, descriptions, link previews and
  rules for search engines.
- **FR-007**: Sections, pieces and text that only the old versions of these pages used MUST be
  removed.
- **FR-008**: Every small link and control MUST have a tap area of at least 44 by 44 pixels, without
  changing its look.
- **FR-009**: Arabic main titles in the dark page opening MUST have the same line height on every page
  that uses it.

**Shop and category**

- **FR-010**: The opening MUST hold the heading with its accent words, the lead and the category tabs;
  a category page also has the path back to the shop. Each category has its own heading accent.
- **FR-011**: Each tab MUST show how many products the shopper will find by choosing it: all of its
  category's, or only the matching ones when filters or a search are on. Changing category keeps the
  filters, search and sort, as today.
- **FR-012**: The line above the products MUST hold the "Filters" button (where the filters aren't
  already showing), the count and the sort with today's five choices.
- **FR-012a** *(added by the owner, 2026-12-23)*: Every product card in a grid MUST have a basket button
  on the end of its price tag that adds one and keeps the shopper on the page, with the usual notice. It
  MUST work without JavaScript, and a sold-out product MUST have none.
- **FR-013**: On a desktop the shop and every category page MUST show four products a row across the
  full width, and their "Filters" button MUST open the filter sheet from the start side of the screen
  (left in English, right in Arabic). *(Changed by the owner, 2026-12-23: categories had a side column
  with three a row, so the layout jumped between tabs.)*
- **FR-014**: Filters MUST offer occasion, colour and lowest and highest price, with today's rules.
  Each occasion shows how many products of the current category it would bring, counting only those
  that match the search, colours and prices chosen. An occasion that would bring none shows 0 in lighter
  text and can still be chosen.
- **FR-015**: In a filter sheet, choices MUST apply only when the shopper presses the button that
  counts the matches; "Clear all" empties the choices in the sheet.
- **FR-016**: Applied filters and the search MUST show above the products, each removable on its own,
  with "Clear all".
- **FR-017**: The first page of the shop with no filter, search or changed sort MUST show the same-day
  delivery tile after the sixth product, as on the board, and it MUST NOT show anywhere else, nor while every
  delivery slot is turned off. Its hours
  come from the store's real delivery rule and its button leads to the delivery times on About.
- **FR-018**: Paging MUST use the boards' numbered squares with previous and next arrows, each named
  for screen readers.

**Occasions**

- **FR-019**: The occasions page MUST show all eight occasions as on the board, then the closing
  section that leads to the shop.
- **FR-020**: One occasion MUST open with its path, heading, description, count and arched photo, then
  its products with the count and sort, then the other seven occasions. This list replaces the
  occasion tabs at the top.

**Product**

- **FR-021**: The product page MUST show, in the board's order: path, photos, category, name, price
  tag, rating, description, quantity with "Add to cart" and heart, delivery facts, occasions, flower
  information, reviews, other products.
- **FR-022**: On desktop the photos and details MUST sit side by side, and the shorter one stays in
  view while the longer one scrolls.
- **FR-023**: Quantity, stock, basket, wishlist, sold-out and review rules MUST work as they do today,
  and shoppers never see stock numbers.
- **FR-024**: The occasions a product suits MUST show as links to those occasions.
- **FR-025**: Flower information MUST show scent, how long it lasts, its meaning and numbered care
  steps, from the product's own data.
- **FR-026**: "You may also like" MUST show up to four other products: first from the same category,
  then products sharing an occasion, then any others, with products in stock before sold-out ones.
  The link leads to the product's category.
- **FR-027**: The Arabic same-day message MUST use the right form for any number of hours (one, two,
  a few, many).

**All reviews**

- **FR-028**: The reviews page MUST show the product's photo and name, average, total, number of
  published reviews for each star rating, the review invitation, and the list, newest first and ten a
  page. Only published reviews count.

**Search**

- **FR-029**: The search icon MUST open the search panel on every page: full screen on phones, and on
  desktop today's card under the icon, grown to hold the phone board's content. The card scrolls inside
  when it is taller than the screen, and closes when the shopper presses outside it. It replaces today's search row. The offline notice
  stays in view above it.
- **FR-030**: From two typed characters, the panel MUST show the number of matches, up to five
  products and "See all results". It MUST find the same products, in the same order, as the shop's
  own search for the same text and language.
- **FR-031**: The panel MUST offer up to five of the shopper's recent searches and a way to clear
  them. They are kept only on the shopper's own device and are never sent to the store.
  The Privacy page MUST say so.
- **FR-032**: The panel MUST offer links to the occasions.
- **FR-033**: Screen readers MUST be told the number of matches when it changes, and the panel MUST
  work fully with the keyboard.

**Phone menu**

- **FR-034**: Below 1024 pixels, the menu MUST fill the screen as on the board, with the main pages,
  account links, area, hours and the language switch. The hours and area come from the store's own
  contact details.
- **FR-035**: The menu MUST keep what the board doesn't draw: "Log in" for guests, "Log out", and
  "Admin" for staff.
- **FR-036**: While the menu, the filter sheet or the phone's search panel is open, the page behind it
  MUST NOT scroll or take focus. Header controls covered by the phone's search panel MUST NOT take focus
  either.

### Key Entities

- **Product**: name, category, price, photos, description, flower information, occasions, whether it
  is in stock, and its published rating. Nothing new is stored.
- **Product counts**: how many products each category and occasion holds, or how many match the
  filters and search when some are on, worked out from the products.
- **Rating spread**: how many published reviews gave each number of stars, worked out from the
  reviews.
- **Recent search**: a text the shopper searched for, kept on their device only.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Next to its board, on phone and desktop, the owner finds no difference on any page or
  piece except the ones reported as kept on purpose.
- **SC-002**: From any page, a shopper who knows part of a product's name reaches that product in one
  tap to open search, typing, and one tap on the result.
- **SC-003**: Search results show within one second of the last typed character on a normal phone
  connection.
- **SC-004**: Every count shown (tabs, filters, results, reviews) equals the number of products or
  reviews the shopper finds by opening it.
- **SC-005**: No page scrolls sideways at any width from 320 to 1440 pixels, in either language.
- **SC-006**: Everything on these pages, including the filters, search panel and menu, can be used with
  the keyboard alone and is announced by name to screen readers.
- **SC-007**: With JavaScript off, a shopper can still find a product by category, filter or search and
  add it to the basket.
- **SC-008**: All existing shopping, basket, wishlist and review journeys still work.
- **SC-009**: The shop and product pages load no slower than today on a phone.

## Assumptions

- **Kept from the site where a board differs:** a page holds 24 products, not the board's 10 (so with
  today's catalogue the page numbers don't show); the board's side column of filters on a category is
  the sheet instead (FR-013); the colour filter keeps all eight of today's
  colours (the board leaves out blue); the board's line about asking the studio for something made to
  order is left out, because the store doesn't offer it.
- **The product card, header bar and footer** were finished in 024 and don't change here, except the card's basket
  button (FR-012a).
- **Photos** are the site's existing ones; no new photo is needed.
- **No new stored data and no new staff settings.** Category headings are part of the site's text.
- **Out of scope:** cart and checkout (027), the account, wishlist, "My reviews" and write-a-review
  pages (028), and the animation round (after 029).
- **Branching:** this branch starts from the local `redesign` branch and merges back into it.
