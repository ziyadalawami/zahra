# Feature Specification: Brand Foundation

**Feature Branch**: `024-brand-foundation`

**Created**: 2026-12-17

**Status**: Draft

**Input**: User description: "024" — the first feature of the rebrand in `docs/plan.md`. The
details come from the plan, the design canvas, and the brief written before this step
(`design/redesign-2026-12/decisions/024-brief.md`, local only): build everything the redesigned
pages stand on, copied exactly from the canvas boards.

## Background

The new brand was designed on a canvas
(https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq): phone first, English and Arabic, one board per
page. Constitution v1.6.0 already describes it: a warm florist's studio in pomegranate and gold,
rose on light grounds, kraft price tags, the arched window, 8px corners.

A first try at this feature and the next one (home) was removed on 2026-12-17 because the result
did not look like the canvas: borders were wrong, and asking for a fix forced the layout to one
screen width. Four causes were found:

1. It was built from pictures and written descriptions, not from the boards themselves. The
   boards are real web pages with exact sizes, colours and spacing in them.
2. The boards change from the phone layout to the desktop layout at one width. The build used the
   site's old in-between widths, so tablet sizes broke.
3. Old styles stayed underneath the new pieces and leaked into them.
4. Pieces were judged on their own, never on a page next to the board.

This spec turns those causes into rules (User Story 1 and FR-001 to FR-006) before it lists the
pieces.

**Where each piece is drawn on the canvas:**

| Piece | Boards |
|-------|--------|
| Colours, type, buttons, links in sentences, icon buttons, count badge, kraft tag, product card, photo tiles, focus ring | the shared style every page board uses (for example `Final`, `ShopShop`) |
| Header (phone and desktop) | `Final` / `FinalPhone`, `ShopShop` / `ShopShopPhone` |
| Footer | `Final` / `FinalPhone` (marked "the live footer, kept as it is") |
| Header, footer and single links (the decided link style) | `DecidedLinks` / `DecidedLinksPhone` on the page "Decided details" |
| Dark page opening | `ShopShop`, `ShopCategory`, `ShopOccasions` (and their phone boards) |
| Logo | the header of every board (the arch with a sprig of three blossoms) |
| Email layout | `EmailOrder`, `EmailOrderAr` (and their phone boards) |
| Arabic | the boards on the page "Arabic" |

## Clarifications

### Session 2026-12-17

- Q: Today's product cards carry an "Add to cart" button and rating stars; the board's card has neither. Should 024's card drop them? → A: Yes, match the board: no "Add to cart" and no stars on cards; shoppers add from the product page (FR-018).
- Q: The new boards show no "twin words" (the page's name in the other language, large and faint). Should 024 remove them from the whole site? → A: Yes, remove them everywhere, with their translation keys and their mention in the design rules (FR-029).
- Q: Should 024 build the canvas search panel (`ShopSearch` board: live results, recent searches, occasion links)? → A: No: in 024 the header search icon opens today's search row in the new colours; the panel is built in 026 (FR-021).
- Q: When does the owner compare the built pieces with the boards? → A: After each of four groups, before the next group starts: (1) colours, type, buttons, links; (2) logo, header, footer; (3) page opening, kraft tag, product card; (4) emails, link previews, style guide (FR-030).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Every piece matches its board at every screen width (Priority: P1)

The owner opens the site and the canvas side by side, at phone, tablet and desktop widths, in
English and in Arabic. Each piece this feature builds looks the same as on its board: the same
sizes, weights, line heights, colours, spacing, corners and borders. Between phone and desktop
there is one switch, and up to that switch the phone layout holds without breaking. Anything that
could not be matched is in a written list the owner can read, never changed or kept quietly.

**Why this priority**: This is why the first try was removed. Without it, the other stories can
be built and still fail.

**Independent Test**: For each piece, put the built page next to its board at 390, 768, 1023, 1024
and 1440 pixels wide, in both languages, and compare the measured values. Check the list of
differences.

**Acceptance Scenarios**:

1. **Given** a piece with a board, **When** it is shown at 390 and 1440 pixels wide, **Then** its
   measured sizes, weights, line heights, colours, spacing, corners and borders equal the board's.
2. **Given** a width from 390 up to 1023 pixels, **When** any built piece is shown, **Then** it
   uses the phone layout and nothing overflows, overlaps or is cut off.
3. **Given** a width of 1024 pixels or more, **When** any built piece is shown, **Then** it uses the
   desktop layout.
4. **Given** a value that cannot be matched (for example a board value that breaks an accessibility
   rule), **When** the feature is finished, **Then** the value is in the list of differences with
   the reason, and the owner decides.

---

### User Story 2 - The whole site wears the new brand, with nothing of the old look left (Priority: P1)

A shopper visits any page. The colours, type, corners, buttons, links and logo are the new
brand's, on every page, including the pages that will be redesigned later. There is no mix of old
and new: no old cream colours, no pill-shaped buttons, no bloom logo, no twin words.

**Why this priority**: The pieces in this feature are shared by every page. If old styles remain,
they leak into each page built after this one (cause 3).

**Independent Test**: Visit every main page (home, shop, a product, cart, checkout, My account,
log in, admin, the 404 page) in both languages and check that each shared piece uses the new look
and that no old colour, corner size, button shape or logo appears.

**Acceptance Scenarios**:

1. **Given** any page, **When** it loads, **Then** its colours come only from the new palette
   (pomegranate, paper, ink, muted ink, rose, gold, sage, kraft, and the light tints the boards
   use).
2. **Given** any button, field or card corner, **When** it is shown, **Then** it has the boards'
   8px corner; only true circles (icon buttons, count badges, hearts, dots) are round.
3. **Given** any heading, **When** it is shown, **Then** it uses the boards' heading type, and its
   accent word (if any) is rose on light grounds and gold on pomegranate.
4. **Given** a page that is not yet redesigned, **When** it loads, **Then** it still works and uses
   the new shared pieces, even if its layout is the old one.

---

### User Story 3 - The header, footer and logo carry the brand on every page (Priority: P1)

On every page the header is the pomegranate bar from the boards: the arch logo with "Zahra زهرة"
on one side, the main links in the middle on desktop, and on the other side the language switch,
search, account, and the basket with its count; on a phone, the logo, search, basket and the menu
button. The footer is the live footer as it is today, with the new logo. The logo's blossoms open
when the pointer rests on it.

**Why this priority**: The header and footer appear on every page, so they show the brand first.

**Independent Test**: Open any page at 390 and 1440 pixels wide in both languages; compare the
header and footer with their boards; hover the logo; add an item and check the basket count;
use the header with the keyboard alone.

**Acceptance Scenarios**:

1. **Given** a desktop width, **When** a page loads, **Then** the header matches the desktop board
   (height, logo size, link spacing, icon buttons) and the current page's link shows the decided
   link style in gold.
2. **Given** a phone width, **When** a page loads, **Then** the header matches the phone board, and
   the menu button opens the existing phone menu.
3. **Given** items in the cart, **When** any page loads, **Then** the basket shows the count in the
   gold badge from the boards, and its label says how many items there are.
4. **Given** a pointer device, **When** the pointer rests on the logo, **Then** the blossoms open,
   lowest first, and close when it leaves; with reduced motion they stay as they are.
5. **Given** any page, **When** the footer shows, **Then** it is the live footer's content and
   layout, with the new logo and colours.

---

### User Story 4 - Links, buttons and cards answer the pointer the way the boards and the decided link style show (Priority: P2)

A shopper hovers, presses or tabs to a link, a button, an icon button or a product card. Header,
footer and single links (such as "Track your order" or "See all") grow the decided stem with a
leaf and a small blossom; the current page keeps it. Links inside a sentence have a quiet straight
underline. Buttons lift slightly and press in, as on the boards. Product cards lift and show their
second photo. The keyboard focus ring is always visible.

**Why this priority**: These details make the brand feel hand-made, but the pages work without
them.

**Independent Test**: On the style guide, hover, press and tab to each link, button, icon button
and card, in both languages and with reduced motion on, and compare with the boards and the
"Decided details" board.

**Acceptance Scenarios**:

1. **Given** a header, footer or single link, **When** the pointer rests on it, **Then** the stem
   grows from the start of the text (right side in Arabic), the leaf opens as it passes, and the
   blossom opens last, with the timings on the "Decided details" board.
2. **Given** the link to the current page, **When** the page loads, **Then** its stem, leaf and
   blossom show in full: gold on pomegranate, rose on paper.
3. **Given** a link inside a sentence, **When** the pointer rests on it, **Then** its straight
   underline and text turn rose; no stem is drawn.
4. **Given** a button, **When** it is hovered and pressed, **Then** it lifts and presses as on the
   boards, and its arrow (if any) moves toward the end of the text.
5. **Given** reduced motion, **When** any of these is used, **Then** nothing moves or grows; the
   changes only fade.
6. **Given** a touch screen, **When** the shopper taps, **Then** no hover effect sticks after the tap.

---

### User Story 5 - Shopping pages open with the dark page opening (Priority: P2)

Shopping pages (shop, a category, occasions, one occasion, search) open with the pomegranate band
from the boards under the header: an optional path of links, the page title with its accent word
in gold, a short line under it, and room for the page's row of categories. It replaces today's
text-only page opening.

**Why this priority**: The opening is shared by several pages, so it belongs here; the pages
themselves are rebuilt in later features.

**Independent Test**: Open the shop and an occasion page at 390 and 1440 pixels wide in both
languages and compare the opening with the `ShopShop` and `ShopOccasion` boards.

**Acceptance Scenarios**:

1. **Given** a shopping page, **When** it loads, **Then** it opens with the pomegranate band whose
   padding, title size and line spacing match the boards.
2. **Given** a page with a path of links above the title, **When** it loads, **Then** the path is
   shown in the boards' small muted style, and each small link has a finger-sized tap area without
   changing its look.
3. **Given** any page that used the old text-only opening, **When** this feature is finished,
   **Then** none of them still uses it.

---

### User Story 6 - Product cards and kraft price tags look as on the boards (Priority: P2)

Wherever products are listed, each card is the boards' card: a 4:5 photo with 8px corners, the
kraft price tag in a lower corner, a heart in the upper corner, and the name (and category where
the board shows it) under the photo. On hover the card lifts and shows the product's second photo.
A sold-out product shows the dark tag. Cards carry no "Add to cart" button and no rating stars:
shoppers add a product from its own page.

**Why this priority**: Product cards appear on the home page, the shop, occasions and the wishlist;
building them once keeps them the same everywhere.

**Independent Test**: Open the home page, the shop and the wishlist in both languages and compare
the cards and tags with the home picks and `ShopShop` boards, including a sold-out product.

**Acceptance Scenarios**:

1. **Given** a product card, **When** it is shown, **Then** its photo ratio, corners, tag position,
   tag colours, heart and name type match the boards.
2. **Given** a sold-out product, **When** its card is shown, **Then** the tag is the dark tag with
   the gold dot from the boards.
3. **Given** Arabic, **When** a card is shown, **Then** the tag sits in the mirrored corner and its
   dot is on the start side.
4. **Given** any product list, **When** its cards are shown, **Then** no card has an "Add to cart"
   button or rating stars, and tapping a card opens its product page.

---

### User Story 7 - Emails and link previews carry the new brand (Priority: P3)

A customer receives an order email: its shared layout matches the `EmailOrder` boards, with the
new logo, in English or Arabic. When a page of the site is shared, its preview image, the browser
tab icon and the home-screen icon show the new logo.

**Why this priority**: Customers see emails and shared links outside the site, so they should
match, but they matter less than the pages.

**Independent Test**: Place a test order and open the confirmation email in both languages; compare
with the email boards. Check the tab icon and a shared page's preview image.

**Acceptance Scenarios**:

1. **Given** any order email, **When** it is opened, **Then** its header, logo, colours, type and
   footer match the email boards in the email's language.
2. **Given** a shared link to the site, **When** its preview is shown, **Then** it uses the new
   logo and colours.
3. **Given** the browser tab or a phone home screen, **When** the site's icon shows, **Then** it is
   the new logo.

---

### User Story 8 - The style guide shows every new piece (Priority: P3)

The owner opens `/style-guide` in either language and sees every piece from this feature, each in
its states (rest, hover, focus, pressed, current, disabled, sold out), to check them in one place.

**Why this priority**: It is the checking tool for this and the next features, not something
shoppers see.

**Independent Test**: Open `/en/style-guide` and `/ar/style-guide` and check that every piece in
this spec is there with its states.

**Acceptance Scenarios**:

1. **Given** the style guide, **When** it is opened, **Then** it shows the colours, type scale,
   buttons, links, icon buttons, badge, kraft tags, product card, page opening, header and logo,
   and none of the old pieces this feature replaced.

---

### Edge Cases

- **Long words and long Arabic text:** a long product name, page title or button label wraps
  without overflowing its card, tag or button; buttons that the boards show on one line stay on
  one line where the text fits, and otherwise wrap cleanly.
- **A link that wraps onto two lines:** a link inside a sentence keeps its straight underline;
  header and footer links do not wrap.
- **Arabic descenders:** the stem under Arabic links sits closer to the text (the board's Arabic
  spacing) and never crosses the letters.
- **The basket count above 99:** the badge stays readable and inside the header.
- **Widths below 390 (for example 320):** nothing overflows sideways.
- **Widths right at the switch (1023 and 1024):** the phone and desktop layouts each hold.
- **Touch screens:** no hover-only content; hover effects never stay stuck after a tap.
- **Reduced motion:** every movement becomes a fade or nothing; nothing stays hidden.
- **No JavaScript:** the header, links, buttons and cards look and work as on the boards; only the
  logo's hover opening needs it.
- **Old email clients:** the email layout still reads correctly where web fonts or rounded corners
  are not supported.

## Requirements *(mandatory)*

### Functional Requirements

**How the build is done (from the first try)**

- **FR-001**: Every visual value of a piece (size, weight, line height, letter spacing, colour,
  spacing, corner, border, shadow, timing) MUST be taken from its board's own styles, not from a
  picture of the board or from the old site.
- **FR-002**: Every piece this feature builds or rebuilds MUST switch from phone to desktop at
  exactly one width, 1024 pixels (the site's standard "large" width), in place of the boards' 900.
  Below it the phone layout MUST hold from 390 up to 1023 pixels. Pages this feature does not
  rebuild keep their own layout steps until their redesign (025–029).
- **FR-003**: Each new piece MUST replace the old piece it stands for. Old styles, colours and
  components that the new pieces replace MUST be removed, not left underneath.
- **FR-004**: Each piece MUST be checked on a page, next to its board, at 390, 768, 1023, 1024 and
  1440 pixels wide, in English and in Arabic.
- **FR-005**: Any value that differs from its board MUST be written in a list of differences with
  its reason, for the owner to decide. No difference may be fixed or kept without being listed.
- **FR-006**: The pieces in this feature MUST move only as the boards show (button lift and press,
  card lift and second photo, photo zoom, icon button tint, the logo's opening, the opening's
  entrance) and as the decided link style does. Motion elsewhere on the site (for example the home
  page's entrances) is decided in the feature that redesigns it.

**Brand basics**

- **FR-007**: The site MUST use the boards' palette: pomegranate `#3A1E24`, paper `#FCF8F6`, ink
  `#33282A`, muted ink `#5E5250`, rose `#A24A5B`, gold `#E3B866`, sage `#EBEEE5`, kraft `#D9BE94`,
  and the boards' tints, each meeting the contrast rule for where it is used.
- **FR-008**: Headings MUST use the boards' heading type (Alexandria, light), with the boards'
  sizes for phone and desktop; the accent word MUST be heavier and rose on light grounds, gold on
  pomegranate. Body text MUST use the boards' text type and sizes.
- **FR-009**: Arabic MUST use the same weights and sizes as English, with no letter spacing.
- **FR-010**: Corners MUST be 8px for buttons, fields, cards, panels and photo tiles; only true
  circles are round.

**Shared pieces**

- **FR-011**: Buttons MUST come in the boards' kinds: solid pomegranate, solid paper (on
  pomegranate), outline (on paper and on pomegranate), and the small and full-width sizes, with the
  boards' sizes, type, hover and press.
- **FR-012**: Header, footer and single links MUST use the decided link style from the "Decided
  details" board (stem, one leaf, blossom), with its timings, colours and Arabic spacing.
- **FR-013**: Links inside a sentence MUST use the straight underline from the "Decided details"
  board.
- **FR-014**: Icon buttons MUST be 44 by 44 pixels, round, with the boards' hover tint on light and
  dark grounds; the count badge MUST be the boards' gold badge.
- **FR-015**: The keyboard focus ring MUST be the boards' ring: rose on light grounds, gold on
  pomegranate, always visible.
- **FR-016**: Small links (for example the path of links in the opening) MUST get a finger-sized
  tap area of at least 44 pixels without changing how they look.
- **FR-017**: The kraft price tag MUST match the boards in its normal, small and sold-out kinds,
  with its dot on the start side in both languages.
- **FR-018**: The product card MUST match the boards: 4:5 photo, 8px corners, tag, heart, name and
  category, lift and second photo on hover. It MUST NOT carry an "Add to cart" button or rating
  stars; shoppers add a product to the cart from its product page, where its rating also shows.

**Page pieces**

- **FR-019**: The logo MUST be the arch with a sprig of three five-petal blossoms cut out of it,
  beside "Zahra زهرة" with the page's language first, replacing the bloom mark everywhere it is
  used (header, footer, emails, tab icon, home-screen icon, link previews).
- **FR-020**: In the header, the logo's blossoms MUST open on pointer hover, lowest first, and
  close when the pointer leaves, as on the boards; with reduced motion they MUST stay still.
- **FR-021**: The header MUST match the boards on phone and desktop: pomegranate bar, logo, main
  links (desktop), language switch (desktop), search, account (desktop), basket with count, menu
  button (phone). Search MUST be an icon button, not a search box; in this feature it opens
  today's search row, restyled in the new palette. The `ShopSearch` panel (live results, recent
  searches, occasion links) is built in 026.
- **FR-022**: The footer MUST keep the live footer's content and layout, with the new logo,
  palette and link style.
- **FR-023**: Shopping pages MUST open with the boards' pomegranate page opening (optional path of
  links, title with accent word, short line, room for a row of categories), replacing the
  text-only opening everywhere.
- **FR-024**: The shared email layout MUST match the email boards in both languages, including the
  new logo, and MUST stay readable in email clients that ignore web fonts or rounded corners.
- **FR-025**: The style guide MUST show every piece in this feature in all its states, in both
  languages, and MUST no longer show the pieces this feature removed.
- **FR-026**: The project's written design rules (the design-system section of `CLAUDE.md`) MUST
  describe the new brand and the rules in FR-001 to FR-006, and MUST no longer describe the old
  look.

**Arabic and access**

- **FR-027**: Every piece MUST mirror correctly in Arabic: spacing, corners, tag dots, arrows and
  the link stem are written as start and end, never left and right.
- **FR-028**: Every piece MUST work with the keyboard alone and keep its translated labels; every
  text and colour pair MUST meet the site's contrast rule.
- **FR-029**: The "twin words" (a heading's name in the other language, large and faint) MUST be
  removed from every page, with their text in both message files, and the written design rules MUST
  no longer describe them.
- **FR-030**: The work MUST stop for the owner's check after each of four groups, and the next
  group MUST NOT start until the owner has checked the last one on the running site next to its
  boards: (1) colours, type, buttons, links; (2) logo, header, footer; (3) page opening, kraft tag,
  product card; (4) emails, link previews, style guide. Each check uses the widths and languages in
  FR-004 and updates the list of differences.

### Key Entities

- **Design token**: a named brand value (a colour, size, corner or timing) taken from the boards,
  used by every piece and checked against the contrast rule.
- **Board**: a canvas page drawing that is the source for a piece's values until that piece is
  built; after that, the built piece is the source.
- **List of differences**: the written record, kept with this feature, of every value that differs
  from its board, with the reason and the owner's decision.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At 390, 768, 1023, 1024 and 1440 pixels wide, in both languages, every piece in this
  feature matches its board's measured values, except the items in the list of differences.
- **SC-002**: Every difference from a board is in the list of differences with its reason; the
  owner finds no unlisted difference when comparing.
- **SC-003**: No page uses an old colour, an old corner size, a pill-shaped button, the bloom logo,
  a twin word or the old page opening.
- **SC-004**: No page has sideways scrolling or overlapping pieces at any width from 320 to 1440
  pixels.
- **SC-005**: Every text and colour pair in the new palette meets the contrast rule (4.5:1 for text,
  3:1 for large text and for icons and borders that carry meaning).
- **SC-006**: Every link, button and icon button can be reached and used with the keyboard alone,
  with a visible focus ring, in both languages.
- **SC-007**: With reduced motion on, nothing on any page moves; changes only fade.
- **SC-008**: All existing shopping, checkout, account and admin journeys still pass their tests
  after the change.

## Assumptions

- **Scope stops at shared pieces.** The page layouts themselves (home, About, shop, product, cart,
  checkout, account, auth, errors, admin) are rebuilt in features 025 to 029. Until then those pages
  keep their layouts but use the new shared pieces.
- **Pieces that only later pages use come with those pages.** Form fields, filter chips, the rows of
  category tabs, account and admin tabs, tables, status labels, notices, panels and the quantity
  stepper are drawn in the shared style too, but they are built in the feature whose pages first use
  them (026 to 029).
- **The search icon** opens today's search row, restyled; the `ShopSearch` panel is part of 026.
- **The phone menu** keeps its current behaviour and gets only the new colours and link style; its
  redesign is part of 026.
- **The footer stays as it is** (the board marks it "the live footer, kept as it is"); only the logo,
  palette and link style change.
- **Buttons, card hovers and icon buttons** keep the boards' own details; only links changed in the
  details round (2026-12-17).
- **Board width 900 becomes 1024.** The boards switch at 900 pixels; the site switches at 1024, and the
  phone layout covers the widths in between. This is a decided difference, not one to list.
- **The decided link style replaces the boards' straight gold underline** under the current header
  link. This is a decided difference, not one to list.
- **Fonts stay the same** (Alexandria for headings, IBM Plex Sans and IBM Plex Sans Arabic for text),
  so no new font is added.
- **No new data.** The feature changes how the site looks, not what it stores.
- **Work happens on the `redesign` branch line**: this feature branches from and merges back into the
  local `redesign` branch, which goes to `main` only when all the redesign features are done.
