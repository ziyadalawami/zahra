# Feature Specification: Home Page Depth and Movement

**Feature Branch**: `030-home-depth-motion`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "Add depth and movement to the home page. Slide each section in front of
the still shop window, with soft leaf shadows and plants on the walls. Show 'Made for your moments' as
a drawn garden whose photos flow past as you scroll on desktop, without the page ever stopping, and
are swiped on phones. Replace 'Our picks this week' with 'On the studio shelf', where tapping a flower
tosses it away and another grows in its place. Bring the drawings to life: the four step drawings move
on hover, and the footer flowers lean away from the cursor or a tap. Stay as fast as today, work in
Arabic, and show a calm version for people who turn motion off."

## Background

The rebrand (024 to 029) is live, and its motion was left for one round at the end. This is that round
for the home page, plus the footer that every shop page shares.

**The mock is the look.** The approved mock is
["Zahra: the home page, fifth round"](https://claude.ai/artifact/FZtWN2Nn9xzaZWbTzqqLY1), in English
and Arabic, phone and desktop. Sizes, colours, layout and timing come from its own code. This spec says
only what each part does. The mock's occasion strip is a still picture; the site's working one stays.

## Clarifications

### Session 2026-12-25

- Q: Which products can stand on the studio shelf? → A: Only those with a cut-out picture (FR-035).
- Q: Who makes the cut-outs? → A: We prepare them for the current products in this feature; staff upload goes on the Later list (FR-038).
- Q: What does "featured" do on the home page now? → A: Featured products come first on the shelf, in the place whose vase they fit (FR-036).
- Q: Can the shelf go live with the mock's drawn vases? → A: Yes; real vase photos can replace them later (FR-039).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pick a flower from the studio shelf (Priority: P1)

A shopper reaches "On the studio shelf" and sees flowers and plants from the shop standing in their
vases. They tap one: it is tossed away and another grows in its place, with its own name and price on
the tag. When they like one, they use its tag to open it.

**Why this priority**: It replaces the section that sells, so it has to work for the store first.

**Independent Test**: On a phone and a desktop, in both languages, tap each place on the shelf until it
comes round again, and open a product from its tag.

**Acceptance Scenarios**:

1. **Given** the shelf, **When** it is shown, **Then** each place holds one real product, with its
   current name and price on a tag that opens that product.
2. **Given** a flower on the shelf, **When** the shopper taps it or presses it with the keyboard,
   **Then** it is tossed away, the next one grows in its place, and the tag's name, price and link
   change with it.
3. **Given** a shopper who taps quickly, **When** several taps land before the movement ends, **Then**
   the place ends with one flower and the tag that belongs to it.
4. **Given** the shelf, **When** the shopper chooses "See all products", **Then** the shop opens.

---

### User Story 2 - Walk past the moments garden (Priority: P2)

A shopper scrolls into "Made for your moments" and finds a drawn garden with five photos standing in
it, each with its own small label. On desktop the photos flow past as they scroll. On a phone they
swipe through them.

**Why this priority**: It is the largest visual change after the shelf, and it sets the page's mood.

**Independent Test**: Scroll through the section at an even pace on desktop, and swipe it on a phone,
in both languages.

**Acceptance Scenarios**:

1. **Given** a desktop, **When** the shopper scrolls through the section, **Then** the photos move
   sideways with the scroll and the page itself keeps moving the whole time.
2. **Given** a desktop, **When** the section passes, **Then** all five photos are seen, and the first
   and the last stay in view longer than the ones between.
3. **Given** a phone, **When** the section is shown, **Then** the first photo is whole and part of the
   next one shows, a swipe moves between them, and scrolling the page doesn't move the photos.
4. **Given** Arabic, **When** the shopper scrolls or swipes, **Then** the garden runs from right to left.

---

### User Story 3 - The page feels deep and joined up (Priority: P2)

A shopper scrolls from the shop window down the page. The window stays still while the next wall slides
in front of it, carrying plants on its sill. Soft leaf shadows lie on the walls, and plants stand where
one section meets the next, so the page reads as one studio.

**Why this priority**: It gives the page its flow, but the page still sells without it.

**Independent Test**: Scroll the page from top to bottom and back on a phone and a desktop.

**Acceptance Scenarios**:

1. **Given** the top of the page, **When** the shopper scrolls, **Then** the shop window stays in place
   and the next section covers it.
2. **Given** the page has just loaded, **When** nothing has been scrolled, **Then** the first screen
   looks as it does today, with its button in view.
3. **Given** any section, **When** shadows and plants are shown, **Then** they never cover text or
   photos, or get in the way of a link or button.

---

### User Story 4 - The drawings come alive (Priority: P3)

A shopper moves over the four steps of "How a bouquet is made" and each drawing plays its small scene.
At the foot of any shop page, drawn flowers stand in front of the store's name and lean away as the
cursor passes, or when they are tapped.

**Why this priority**: It is delight, and nothing depends on it.

**Independent Test**: Point at each step and move across the footer on desktop. On a phone, scroll past
the steps and tap the footer flowers.

**Acceptance Scenarios**:

1. **Given** the steps come into view for the first time, **When** the shopper looks at them, **Then**
   each drawing is drawn once by a pen and then rests.
2. **Given** a desktop, **When** the shopper points at a step, **Then** its drawing moves. **Given** a
   phone, **Then** the drawing moves when its step reaches the middle of the screen.
3. **Given** the footer on a desktop, **When** the cursor passes the flowers, **Then** the ones near it
   lean away and come back. **Given** a phone, **Then** only a tap bends them, never scrolling.
4. **Given** any shop page, **When** the shopper uses the footer's links, **Then** they work as today,
   with no flower in the way.

---

### Edge Cases

- **Motion turned off on the device:** everything shows in its finished, resting state. The window and
  the sections scroll normally, the garden's photos can be moved by hand on every screen size, and a
  tapped flower is simply replaced.
- **No JavaScript:** all text, photos and links can still be reached. The shelf shows its first
  products, each with a working tag.
- **A product on the shelf sells out, is deleted or has no picture for the shelf:** it doesn't stand
  there, and the next one takes its turn.
- **Few products for the shelf:** a place with only one product doesn't offer to change it. With fewer
  products than places, the shelf shows only the places it can fill. With none, the section is left out.
- **Long product names:** the name wraps on its tag without covering a neighbour.
- **Very low or very wide desktop screens:** the whole garden fits below the header, and every photo
  can still be seen.
- **Keyboard:** focus never lands on something that is out of sight or covered by a section.
- **Turning a phone, or resizing the window:** each part settles into the right layout without a
  reload.

## Requirements *(mandatory)*

### Functional Requirements

**Whole page**

- **FR-001**: Each part MUST be built from the mock's own code, replacing the old piece instead of
  adding to it. When finished, the page MUST be looked at once next to the mock, on phone and desktop.
- **FR-002**: Nothing new MUST stop, hold or take over the shopper's scrolling. Today's gift envelope, which holds
  its section while it opens, stays as it is.
- **FR-003**: The first screen, the occasions and the gift envelope MUST keep what they do today.
- **FR-004**: All new text and labels MUST exist in English and Arabic, and everything that moves
  sideways MUST be mirrored in Arabic.
- **FR-005**: With motion turned off on the device, nothing MUST slide, grow, bend or be drawn. All
  content MUST stay available.
- **FR-006**: Decoration MUST be skipped by screen readers and MUST never block a link or button.
- **FR-007**: Nothing MUST need hovering to be read or used.

**Depth**

- **FR-010**: The shop window MUST stay still while the next section slides in front of it, with plants
  on its sill.
- **FR-011**: The walls MUST carry soft leaf shadows, and plants MUST stand at the end of the occasions.

**Made for your moments**

- **FR-020**: The section MUST show the five existing photos in a drawn garden, each with its label:

  | Order | English | Arabic |
  |-------|---------|--------|
  | 1 | The windowsill | حافة النافذة |
  | 2 | The ride home | طريق العودة إلى البيت |
  | 3 | The garden bench | مقعد الحديقة |
  | 4 | The kitchen counter | طاولة المطبخ |
  | 5 | The picnic | النزهة |

- **FR-021**: On desktop the photos MUST flow sideways with the page's scroll, with the first and last
  in view longest.
- **FR-022**: On phones the photos MUST be a row the shopper swipes, with the next photo peeking in.

**On the studio shelf**

- **FR-030**: "On the studio shelf" MUST replace "Our picks this week", with four places: one shelf on
  desktop, two shelves of two on phones.
- **FR-031**: Each place MUST hold one available product with its current name and price on a tag that
  opens the product.
- **FR-032**: Tapping a flower, or pressing it with the keyboard, MUST toss it away and grow the next
  one in its place. Plants in pots settle into place instead of growing.
- **FR-033**: The same product MUST never stand in two places at once.
- **FR-034**: Screen readers MUST be told what a flower's button does and which product now stands
  there.
- **FR-035**: Only products with a cut-out picture (the flower alone, without its background) MUST
  stand on the shelf.
- **FR-036**: In each place, products staff marked as featured MUST come first. A place keeps its own vase, so it
  only holds products that fit it, and two featured products that need the same vase follow each other.
- **FR-037** (changed 2026-12-31): The section MUST link to all products. The page's decorative movement plays
  once when it is seen, for less than 5 seconds, and then rests. It replaced "Pause movement", because nobody
  could tell what that button stopped.
- **FR-038**: The current sample products that suit the shelf MUST get their cut-out pictures in this
  feature. Staff can't add one yet, so a product they create stays off the shelf.
- **FR-039**: The flowers MUST stand in the mock's three drawn vases, each of which can later be swapped
  for a photo without changing the shelf.

**Drawings**

- **FR-040**: The four step drawings MUST be drawn once when they first come into view, then move when
  pointed at on desktop, or when they reach the middle of the screen on phones.
- **FR-041**: The dotted thread between the steps MUST run on to the gift envelope.
- **FR-042**: The footer MUST show drawn flowers in front of the store's name on every shop page. They
  lean away from the cursor, and on touch screens only a tap bends them.

### Key Entities

- **Cut-out picture**: a picture of one product's flowers or plant without background, vase or shadow
  baked in, made to stand on the shelf. A product has one or none.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Next to the mock, on phone and desktop and in both languages, the owner finds no
  difference that the final report did not mention.
- **SC-002**: The home page's speed scores on phone and desktop are no lower than on the live site
  before this feature, measured the same way, and nothing jumps while it loads.
- **SC-003**: Scrolling from top to bottom stays smooth on a mid-range phone: at least 95 of every 100
  frames arrive within 34 milliseconds.
- **SC-004**: A shopper opens a product from the shelf in one tap on its tag, and its name, price and
  availability equal those on the product page, allowing five minutes for a change to appear.
- **SC-005**: The page never scrolls sideways at any width from 320 to 1920 pixels, in either language.
- **SC-006**: Every flower, tag, photo row and link works with the keyboard alone, and an automated
  accessibility check finds no serious problems in either language.
- **SC-007**: With motion turned off, or without JavaScript, every text, photo and link is still
  available.

## Assumptions

- **No hearts or basket buttons on the shelf**, as in the mock. Both stay on the product page.
- **Sold-out products leave the shelf** instead of standing there with a "Sold out" tag.
- **Works in the same browsers as today**, Firefox and Zen included.
- **Out of scope:** movement on other pages (apart from the shared footer), admin pages, uploading
  cut-outs, and new sections or products.
- **Branching:** this branch starts from `main` and merges back into it.
