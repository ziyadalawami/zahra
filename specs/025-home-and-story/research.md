# Research: Home and Story Pages (025)

There were no open unknowns in the Technical Context. These are the build decisions.

## R1. The boards' files are the source of values

**Decision**: `contracts/boards/` holds exact copies of `Final`, `ArHome`, `StoryAbout`, `StoryContact`
and `StoryPrivacy` from canvas version `1797956068-a813`. Build from their HTML and CSS. The `Phone`
boards hold the same page code, so they aren't copied twice.
**Rationale**: FR-001. Checksums matched the live canvas on 2026-12-22.
**Alternatives**: listing every number in a document (a second place to go wrong).
**Note**: the files are design data, never imported by the app. If the canvas changes before the build,
copy them again.

## R2. One piece of markup per section

**Decision**: the boards draw each section twice (`only-ph`, `only-dk`). The site writes it once, with
the phone style first and `lg:` for desktop. Only the occasions body has two forms (the strip and the
rows), because they behave differently. The hidden form is `display: none`, so it isn't read out or
focused, and its lazy photos don't load.
**Rationale**: one heading per section, no repeated ids, less HTML.
**Alternatives**: copying both trees (two h1s in the page).

## R3. The shop window's height

**Decision**:
- *Below 1024px, screens at least 640px tall*: the section is a column no taller than the visible screen
  under the header and offline notice (`100svh`). The window starts at 520px and is the only part that shrinks, down
  to 200px. The words keep their natural height, so the button always fits in either language.
- *Below 1024px, shorter screens* (a phone on its side): the window is 240px and the page scrolls.
- *Desktop*: 804px under the header as on the board, shorter on low screens, never under 560px.

**Rationale**: SC-008 without measuring text or running JavaScript, and no empty band on tablets.
**Alternatives**: a fixed calculation per language (breaks when the text changes).

The panes are decorative boxes over the photo. The photo rests at the board's 1.14 enlargement, set on
a wrapper so today's entrance (`hero-photo-enter`) still runs. The board's pointer drift is new
motion, so it's left out.

## R4. Occasions on phones

**Decision**: a small client component, `OccasionStrip`, keeps one number: the current occasion. The names
are buttons with `aria-pressed`; the photos are links in a snap-scrolling row; the description, dots
and "Shop these flowers" link all follow the number.
- **From swipe to occasion**: a pure function maps how far the row has scrolled (0 to 1) onto the
  occasions. On a tablet the row can't scroll far enough to bring the last photo to the start, so the
  board's own sum could never pick it.
- **From name to photo**: the tap sets the occasion at once, then scrolls. Scroll events are ignored
  until that scroll ends, or a tap on the last name would jump back on tablets.
- Arabic scroll positions are negative, so the distance is used.
- With reduced motion the row jumps instead of gliding. The glide itself is scrolling, not decoration.
- Each photo link is named after its occasion.
- The dots change without animation. The board's stretching dots wait for the animation round (FR-003).

**Alternatives**: Embla (already installed, but heavier than native scrolling needs here).

## R5. Occasions without JavaScript

**Decision**: every description is in the HTML. CSS hides the ones not chosen, and
`@media (scripting: none)` shows them all, each with its occasion's name, and hides the names' buttons and the shared "Shop these
flowers" link. Each photo links to its occasion.
**Rationale**: SC-005. Checked in the project's Playwright Chromium: the rule applies when JavaScript is
off.
**Alternatives**: `<noscript>` with a second copy of the text.

## R6. Occasions on desktop

**Decision**: keep `OccasionIndex` and its CSS, restyled to the board's rows. `ArchWindow` loses its
outline and sill, which the boards don't draw, and keeps its pan.

## R7. This week's picks

**Decision**: a new `PickCard`, separate from the shop's `ProductCard`, with one set of markup:
- The photos sit in a row that snaps sideways on phones. On desktop the second photo lies over the
  first and opens with today's bloom on hover or focus.
- Each photo is a link, because a scrolling row *inside* a link becomes an extra keyboard stop. The
  first link is the one keyboard and screen reader users meet, named by the product. The second photo
  and the phone name have `tabIndex={-1}`, and the second photo is also hidden from screen readers.
- The kraft tag lies over the photos and lets taps through to them. It uses the small size with the
  price on phones, and the normal size with name and price on desktop. A sold-out product keeps its
  name on the desktop tag.
- It reuses the `product-card`, `product-card-link` and photo hooks, so the photo warm-up, the
  transition to the product page and the test helpers keep working.
- Dots show only when there is a second photo. `PickPhotos` moves the dark dot, using R4's function.

**Alternatives**: a `variant` on `ProductCard` (nearly every line would branch).

## R8. The gift envelope

**Decision**: rebuild it with the board's kraft layers, string and knobs. It opens with CSS scroll
timelines, as today: the string unties, the flap folds back, the card rises. Timing follows the
board's order. The timeline is the envelope's own trip up the screen, and the section has its natural
height; today's section holds the page still for 230% of the screen.
- **Why not hold the page**: heading, envelope and button need about 840px. A 900px-tall laptop shows
  about 750px, so the held section would cut off the button.
- **Timing**: it starts once most of the envelope is on screen and is fully open by the time the
  envelope reaches the middle, so the card can be read before it scrolls away. Scrolling back closes it.
- **Chosen by the owner** (2026-12-22): it opens as it scrolls past.
- **Existing motion, not new** (FR-003): the string untying replaces today's wax seal lifting.
- It stays open while the keyboard is on its button, as today.
- Rest state is open: with reduced motion, without JavaScript, and in browsers without scroll timelines.
- The envelope is `min(350px, 100%)` wide on phones and 480px on desktop, and its text and string scale
  with it.
- The sample card is `aria-hidden`.

**Alternative**: keep the hold and shrink the envelope to about 320px on laptops.

## R9. How a bouquet is made

**Decision**: the four drawings become `step-drawings.tsx`, used once each and resized by CSS. The thread has two
paths (down the page on phones, across on desktop), mirrored in Arabic. `InViewStage`, `StepsHover`,
`step-illustrations.tsx` and their CSS go, because this section stays still (FR-017). Rows on phones
are at least 176px, so longer text can grow.

## R10. Colours the boards add

**Decision**: five new tokens (data-model.md). Everything else maps to an existing token. The
drawings' `#FBF6F2` becomes `paper`, which is one shade away.
**Rationale**: no hex colours in components. Contrast pairs are added for rose on sage and paper at 86%
and 82% on pomegranate.

## R11. Page openings

**Decision**: `PageOpening` gains two options: `media`, shown beside the words on desktop and under them
on phones (Contact's arch), and `flush`, no space at the foot (About, whose photo starts in the band).
**Alternatives**: separate openings for both pages (three copies of the same band).

## R12. Delivery times on About

**Decision**: one real `<table>`. On phones each row becomes a small block and each time carries its own
visible label. Table roles are written out, because `display: grid` can drop them for screen readers.
The sentence beside it takes its days and hours from the store's rules. With every slot off, the whole
section is left out, because its sentence would invite people to book.

## R13. Privacy

**Decision**: the demonstration notice moves out of the numbered sections into its own box, keeping an
`h2`. The six sections get `id`s, and "On this page" is a plain list of links that sticks under the
header from 1024px. The site's existing scroll margin keeps headings clear of the header. The
last-updated date doesn't change, because the policy text doesn't.

## R14. Tests

**Decision**: one unit test for the strip rule; the existing guard tests cover the new files; the home
specs follow the new layout; one new spec covers the three story pages. No measurement test (owner,
2026-12-22): each page is looked at once beside its board.
