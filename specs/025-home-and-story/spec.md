# Feature Specification: Home and Story Pages

**Feature Branch**: `025-home-and-story`

**Created**: 2026-12-22

**Status**: Draft

**Input**: User description: "025", the second feature of the rebrand in `docs/plan.md`: Home, About,
Contact and Privacy, built from their canvas boards on top of the shared pieces from 024.

## Background

Feature 024 gave the whole site the new brand's shared pieces: colours, type, buttons, links, logo,
header, footer, page opening, price tag and product card. These four pages still have their old
layouts under them. This feature rebuilds the pages themselves.

**The boards are the look.** This spec says what each page holds and how it behaves. Sizes, spacing,
colours and layout come from the board's own code on the
[canvas](https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq), not from this text or from pictures.

| Page | English boards (phone, desktop) | Arabic boards |
|------|---------------------------------|---------------|
| Home | `FinalPhone`, `Final` | `ArHomePhone`, `ArHome` |
| About | `StoryAboutPhone`, `StoryAbout` | none: mirror the English board |
| Contact | `StoryContactPhone`, `StoryContact` | none: mirror the English board |
| Privacy | `StoryPrivacyPhone`, `StoryPrivacy` | none: mirror the English board |

## Clarifications

### Session 2026-12-22

- Q: On phones, should the shop window be shorter than on the board so "Shop bouquets" shows without scrolling? → A: Yes, fit the screen: the window shrinks to suit the phone, up to the board's 520 pixels, so the button always shows (FR-011).
- Q: Should Contact keep showing the phone number, which the board replaces with "Every day during studio hours"? → A: Yes, the number takes that line (FR-031).
- Q: Should the new "How a bouquet is made" drawings stay still for now? → A: Yes, still until the animation round after 029 (FR-017).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The home page leads a shopper to flowers (Priority: P1)

A shopper opens the home page and looks into the florist's studio through the shop window. Scrolling
down, they pass the photo gallery in its arched doorway, shop by occasion, this week's picks, how a
bouquet is made, and the gift card, then the footer. Each section offers one clear way on: to the
shop, an occasion, a product, or the studio's story.

**Why this priority**: It is the most visited page and shows the most of the new brand.

**Independent Test**: Open the home page in both languages, on a phone and on a desktop, next to its
board. Follow every link and check where it leads.

**Acceptance Scenarios**:

1. **Given** the home page, **When** it loads, **Then** its sections come in the boards' order: shop
   window, gallery, occasions, picks, how a bouquet is made, gift card, footer.
2. **Given** a phone, **When** the shopper taps an occasion's name or swipes the photos, **Then** the
   name, photo, description and position dots all show the same occasion, and "Shop these flowers"
   opens that occasion.
3. **Given** a desktop, **When** the shopper points at or tabs to an occasion's row, **Then** the
   arched photo changes to that occasion, and choosing the row opens it.
4. **Given** a phone, **When** the shopper swipes a pick's photo, **Then** its second photo shows;
   **When** they tap the photo or the name, **Then** the product page opens.
5. **Given** any pick, **When** it is shown, **Then** its real price is on the kraft tag, its heart
   saves it to the wishlist, and a sold-out product says so on its tag.
6. **Given** an upright phone, **When** the home page loads, **Then** the shop window, heading and "Shop
   bouquets" button all show without scrolling.
7. **Given** the gift card section, **When** the shopper scrolls to it, **Then** the kraft envelope
   opens and its card rises as they scroll, and the button leads to the shop.

---

### User Story 2 - The About page tells the studio's story (Priority: P2)

A visitor reads who the studio is, follows the four steps from the market to the door with a photo
for each, checks the delivery times, and goes on to the shop or the occasions.

**Why this priority**: It builds trust, and its delivery times answer a question shoppers have before
they order.

**Independent Test**: Open About in both languages, on a phone and on a desktop, next to its board.
Change a delivery slot as staff and check that the table follows.

**Acceptance Scenarios**:

1. **Given** the About page, **When** it loads, **Then** it shows, in order: the dark opening with
   its photo, the four steps, the delivery times, and the two ways into the shop.
2. **Given** staff changed or turned off a delivery slot, **When** the page is next refreshed,
   **Then** the table shows only the slots customers can book, with their real times.
3. **Given** a phone, **When** the delivery times are shown, **Then** each slot reads clearly with its
   own labels, without sideways scrolling.

---

### User Story 3 - The Contact page answers or connects (Priority: P2)

A customer with a question finds the studio's email, phone, place and hours, or gets the answer from
the quick answers and goes to My orders.

**Why this priority**: Customers with a problem need it, but fewer people visit it.

**Independent Test**: Open Contact in both languages next to its board. Use the email, phone and My
orders links, and open and close each answer with a pointer and with the keyboard.

**Acceptance Scenarios**:

1. **Given** the Contact page, **When** it loads, **Then** it shows the opening with the arched photo,
   the four ways to reach the studio, and the quick answers with the first one open.
2. **Given** the email or phone button, **When** it is used, **Then** the visitor's email or phone app
   opens with the studio's address or number.
3. **Given** a quick answer, **When** it is opened, **Then** any days, hours or minutes in it are the
   store's current rules.

---

### User Story 4 - The Privacy page is easy to find your way in (Priority: P3)

A visitor sees first that this is a demonstration store, then finds the part they want from the
numbered list and reads it.

**Why this priority**: It must be there and be clear, but few shoppers read it.

**Independent Test**: Open Privacy in both languages next to its board and follow each link in "On
this page".

**Acceptance Scenarios**:

1. **Given** the Privacy page, **When** it loads, **Then** the demonstration notice comes first, in
   its own box, followed by the six numbered sections.
2. **Given** a desktop, **When** the visitor chooses an entry in "On this page", **Then** the page
   moves to that section with its heading visible below the header, and the list stays in view.
3. **Given** a phone, **When** the page is shown, **Then** the sections follow each other without the
   list, as on the board.

---

### Edge Cases

- **A very short phone screen (under 640 pixels visible) or a phone on its side:** the window stops
  shrinking while the flowers can still be seen, and the button may need a small scroll.
- **No picks chosen by staff:** the picks section is left out, and the sections around it still meet
  cleanly.
- **One, two or three picks:** the grid stays tidy, with no empty frames.
- **A product with one photo:** no swipe and no position dots.
- **A long product name on the desktop tag:** it wraps inside the tag, and the tag stays inside the
  photo without touching the heart.
- **Fewer than four occasions, or a long occasion name:** the names, photos and dots still match.
- **All delivery slots turned off:** About shows no empty table.
- **No JavaScript:** every section, photo and answer can still be read, every occasion shown can be
  opened, and the envelope rests open.
- **Reduced motion:** nothing slides, zooms or unfolds; the envelope rests open.
- **Widths from 320 up to 1023:** the phone layout holds with no sideways page scrolling. Only the
  occasion names, occasion photos and pick photos scroll sideways, inside their own row.
- **Tablets (the phone layout with room to spare):** sections share the header's side edges, the picks
  sit four in a row and About's steps two in a row, and buttons keep their natural width. As on the
  boards, this comes from content fitting its space, not from a second layout switch (FR-001).
- **Arabic:** swiping, position dots, the thread between the steps and the arrows run right to left.
  The email address and phone number still read left to right.

## Requirements *(mandatory)*

### Functional Requirements

**All four pages**

- **FR-001**: Each page MUST be built from its board's own code and use the pieces built in 024. The
  build rules in 024 (FR-001 to FR-003) apply: one phone-to-desktop switch at 1024 pixels, and old
  styles replaced rather than left underneath.
- **FR-002**: Each finished page MUST be looked at once next to its board, on phone and desktop.
  Anything kept different MUST be told to the owner in the final report.
- **FR-003**: Existing motion MUST carry over to the piece that replaces it (entrances, photo zoom,
  the occasion photo change, the scroll-opened envelope, the opening answers).
  Today's step drawings are the exception: their motion goes with them. Motion drawn only on the
  boards MUST NOT be added; it waits for the animation round. A new piece with no old motion stays
  still.
- **FR-004**: All text, including photo descriptions, MUST exist in English and Arabic. New Arabic
  text for About, Contact and Privacy has no board to copy, so it MUST be written for this feature.
- **FR-005**: Where a board's wording states a fact differently from the site (payment, cancelling,
  delivery, dates), the site's correct wording MUST stay. Other wording follows the board.
- **FR-006**: The pages MUST keep their addresses, search titles, descriptions and link previews.
- **FR-007**: Sections, pieces, drawings and text that only the old versions of these pages used MUST
  be removed.

**Home**

- **FR-010**: The home page MUST show its sections in the boards' order (User Story 1, scenario 1).
- **FR-011**: The opening MUST show the studio photo through the shop window, with the page's one main
  heading, a line of text and a button to the shop. On desktop the window also carries the store's
  name in both scripts, as decoration that screen readers skip; on phones and tablets it doesn't,
  because the header shows the name just above. On phones held upright, the window MUST be as tall
  as the screen allows with the whole button still showing, and never taller than the board's 520
  pixels.
- **FR-012**: The gallery MUST show the five existing photos in the arched doorway.
- **FR-013**: The occasions section MUST show the first four occasions in the store's order with their
  photos and descriptions, link to each one, and link to all occasions.
- **FR-014**: On phones, an occasion MUST be selectable by tapping its name or swiping its photo, and
  the two MUST always agree. On desktop, pointing at or focusing a row MUST show its photo.
- **FR-015**: The picks section MUST show up to four products that staff marked as featured, each with
  its photos, name, price, heart and sold-out state, and link to all products.
- **FR-016**: On phones a pick MUST let the shopper swipe to its second photo, with the price on the
  small tag and the name below. On desktop the large tag MUST carry the name and the price.
- **FR-017**: "How a bouquet is made" MUST show the four steps with the boards' new drawings, joined
  by the dotted thread, and link to About. The drawings and the thread stay still in this feature.
- **FR-018**: The gift card section MUST show the kraft envelope with its string and a sample card.
  The sample message is decoration, and the heading and text above it carry the meaning.

**About**

- **FR-020**: About MUST open with the dark page opening, with the studio table photo running from the
  dark band into the page.
- **FR-021**: About MUST show the four steps from the market to the door, each with its existing photo,
  number, title and text.
- **FR-022**: The delivery times MUST come from the staff's current slot settings, and the text beside
  them from the store's current booking rules.
- **FR-023**: About MUST close with links to the shop and to the occasions.

**Contact**

- **FR-030**: Contact MUST open with the dark page opening and the existing photo in the arch.
- **FR-031**: Contact MUST show the email, phone, studio and hours, with a button to email and a
  button to call. The phone number itself MUST show where the board has "Every day during
  studio hours", so that someone on a computer can dial it.
- **FR-032**: The quick answers MUST keep today's five questions, open and close without JavaScript,
  start with the first one open, and take their figures from the store's rules.
- **FR-033**: The quick answers MUST link to My orders.

**Privacy**

- **FR-040**: Privacy MUST show the demonstration notice in its own box before the numbered sections.
- **FR-041**: Privacy MUST show its six sections, numbered, with today's text and last-updated date.
- **FR-042**: On desktop, "On this page" MUST link to each section and stay in view while reading.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Next to its board, on phone and desktop, the owner finds no difference on any of the four
  pages that the final report did not mention.
- **SC-002**: From the home page, a shopper reaches a product, an occasion or the shop in one tap from
  the section that shows it.
- **SC-003**: No page scrolls sideways at any width from 320 to 1440 pixels, in either language.
- **SC-004**: Every link, button, occasion and answer on the four pages can be used with the keyboard
  alone, and an automated accessibility check finds no serious problems in either language.
- **SC-005**: With JavaScript off, all text and links on the four pages are still available.
- **SC-006**: Prices, stock, delivery times and booking rules shown on these pages always equal those
  shown at checkout, allowing five minutes for a change to appear.
- **SC-007**: The four pages load no slower than today on a phone.
- **SC-008**: On an upright phone 390 pixels wide, with 664 or 844 pixels of visible height, the whole
  "Shop bouquets" button shows without scrolling, in both languages.

## Assumptions

- **Header and footer** were finished in 024 and don't change here. The home board's desktop header is
  the same solid pomegranate bar, so 024's open question about a see-through header is closed.
- **Photos** are the site's existing ones; no new photo is needed.
- **The product card used in the shop** doesn't change. The home picks have their own form, as on the
  board.
- **No new data and no new staff settings.** Featured products, occasions, delivery slots and wishlist
  work as they do now.
- **Out of scope:** the shop, occasion and product pages (026), and the animation round (after 029).
- **Branching:** this branch starts from the local `redesign` branch and merges back into it.
