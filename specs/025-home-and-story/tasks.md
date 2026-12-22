# Tasks: Home and Story Pages

**Input**: Design documents from `specs/025-home-and-story/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: included, because the project requires them (unit tests for rules, e2e for main flows).

**How to run this list**: one pass from T001 to the end. The phases only set the order; there are no
owner stops between them (owner, 2026-12-22).

**For every task that builds a section**: copy sizes, spacing and layout from the named file in
`contracts/boards/`; behaviour and `data-slot` names are in `contracts/sections.md`; text is in
`contracts/text.md`. Phone style first, `lg:` for desktop, logical sides only, no new motion. Links to
the shop, occasions, products and My orders keep `PendingLinkIndicator`. After each
task run the fast checks in quickstart.md.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: different files from the tasks next to it, and needs none of them
- **[Story]**: the user story in spec.md

---

## Phase 1: Setup

- [X] T001 Compare `specs/025-home-and-story/contracts/boards/` with the live canvas (version `1797956068-a813`). If the canvas is newer, copy the five files again and tell the owner what changed.
- [X] T002 Record today's phone speed for the four English pages (`src/app/[locale]/{page,about/page,contact/page,privacy/page}.tsx`) from a production build, before any page changes: largest contentful paint and layout shift, three runs each, with the Playwright setup in quickstart.md, kept in the scratchpad for T031 (SC-007).

---

## Phase 2: Shared pieces (needed by every story)

- [X] T003 Add the five colour tokens from data-model.md §2 (`studio-dark`, `kraft-back`, `kraft-fold`, `drawing-leaf`, `drawing-petal`) to `:root` and `@theme inline` in `src/app/globals.css` and to `src/lib/design-tokens.ts`, with labels under `styleGuide.colors` in `messages/en.json` and `messages/ar.json`. Add the contrast pairs `primary` on `accent` and `paper` at 0.86 and 0.82 on `pomegranate`.
- [X] T004 Add one CSS utility for the boards' `.fit` button (full width while its column is under 600px, natural width above) in `src/app/globals.css`.
- [X] T005 [P] Rebuild `src/components/home/section-heading.tsx` to the boards' heading: accent word, optional text, optional action beside it on desktop, sizes set per page (home h2 32/52px, story pages 32/48px).
- [X] T006 [P] Strip the outline and sill from `src/components/arch-window.tsx` and keep the pan (R6). Keep the frame's shape from `Final` and `StoryContact`.
- [X] T007 [P] Add `flush` and `media` to `src/components/layout/page-opening.tsx` (R11), without changing how today's users of it look.

---

## Phase 3: User Story 1 - The home page leads a shopper to flowers (P1) 🎯 MVP

**Goal**: the home page from `contracts/boards/Final.dc.html`, with Arabic from `ArHome.dc.html`.

**Independent test**: open `/en` and `/ar` at 390 and 1440 wide beside the boards, and follow every link.

- [X] T008 [US1] Write `tests/unit/strip-position.test.ts`, then `src/lib/home/strip-position.ts`: `slideFromScroll(offset, maxOffset, count)` ignores the offset's sign, returns the nearest of `count` evenly spread positions, always 0 to `count - 1`, and 0 when nothing can scroll or `count` is 0 or 1 (data-model.md §3).
- [X] T009 [US1] Add the Home text from `contracts/text.md` to `messages/en.json` and `messages/ar.json`. Run `/humanizer` on the new English lines.
- [X] T010 [US1] Rebuild `src/components/home/home-hero.tsx` as the shop window, with its CSS in `src/app/globals.css`: panes, sill on phones, names on desktop only, the heights in R3, and today's entrance. Keep one h1, one photo and one link, and keep the photo the page's only high-priority image.
- [X] T011 [US1] Rebuild `src/components/home/flower-gallery.tsx` as the arched doorway with five photos in named grid areas. Keep `photo-zoom` and the `home-gallery-title` id.
- [X] T012 [US1] Create `src/components/home/occasion-strip.tsx` (client) with its CSS in `src/app/globals.css`: names, photo row, description, dots and "Shop these flowers" follow one current occasion (R4). Each photo link is named after its occasion, and the dots change without animation. With JavaScript off, every description shows (R5). Uses T008.
- [X] T013 [US1] Rebuild `src/components/home/shop-by-occasion.tsx`: heading, `OccasionStrip` below `lg`, and from `lg` the rows with the arched photo. Restyle `src/components/home/occasion-index.tsx` and its CSS to the board's rows and keep their motion (R6). Works with one to four occasions. Uses T006, T012.
- [X] T014 [US1] Create `src/components/home/pick-photos.tsx` (client: moves the position dot, no dots with one photo) and `src/components/home/pick-card.tsx` (R7): first photo link is the one keyboard stop and the only element with `product-card-link`; small tag with the price and the name below on phones; large tag with name and price on desktop; heart; sold-out tag; long names wrap inside the tag, clear of the heart.
- [X] T015 [US1] Rebuild `src/components/home/featured-products.tsx` with `PickCard`: the board's `pk-row` grid, sticky heading column on desktop, link to `/shop`. Left out when there are no picks; tidy with one, two or three. Uses T014.
- [X] T016 [US1] Create `src/components/home/step-drawings.tsx` from the four drawings in `Final.dc.html`, with colours from tokens, and rebuild `src/components/home/studio-steps.tsx`: an `<ol>`, still, with the dotted thread down on phones and across on desktop, mirrored in Arabic (R9).
- [X] T017 [US1] Rebuild `src/components/home/note-band.tsx` and its CSS in `src/app/globals.css` as the kraft envelope (R8): opens as it scrolls past without holding the page, starts once most of it is on screen and is fully open by the middle; rests open with reduced motion, without JavaScript and without scroll timelines; shrinks to fit a 320px screen; it stays open while the keyboard is on its button, as today; the sample card is `aria-hidden`.
- [X] T018 [US1] Put the sections in the board's order in `src/app/[locale]/page.tsx`: hero, gallery, occasions, picks, steps, gift card. Keep the metadata, `revalidate = 300` and the photo warm-up.
- [X] T019 [US1] Update `tests/e2e/home.spec.ts` and `tests/e2e/home-hero.spec.ts` to the new page: section order; one image in the hero; names on the window from `lg` only and `aria-hidden`; the button fully on screen at 390x664 and 390x844 in both languages (SC-008); on a phone, tapping a name and swiping keep name, photo, text, dot and link in step in both languages; a pick opens its product; its heart saves it to the wishlist; no sideways scrolling at 320, 820 and 1024; with JavaScript off, every occasion can be opened.

**Checkpoint**: the home page is complete on its own.

---

## Phase 4: User Story 2 - The About page tells the studio's story (P2)

**Goal**: About from `contracts/boards/StoryAbout.dc.html`.

**Independent test**: open `/en/about` and `/ar/about` beside the board, change a delivery slot as staff, and see the table follow.

- [X] T020 [US2] Add the About text from `contracts/text.md` to `messages/en.json` and `messages/ar.json`, with all six Arabic plural forms for days and hours; `delivery.body` replaces `delivery.ahead`. Run `/humanizer` on the English.
- [X] T021 [US2] Rebuild `src/components/about/about-hero.tsx` with `PageOpening flush`: the photo runs from the dark band into the page, loads early and keeps its entrance. Uses T007.
- [X] T022 [US2] Rebuild `src/components/about/about-journey.tsx`: an `<ol>` of photo, number, title and text; one, two or four columns by space; dotted thread on desktop. Keep `photo-zoom`.
- [X] T023 [US2] Rebuild `src/components/about/about-delivery.tsx` (R12): one table that becomes labelled blocks on phones, only the enabled slots, the sentence's days and hours from the store's rules, and no section when every slot is off.
- [X] T024 [US2] Rebuild `src/components/about/about-close.tsx` (dark, gold arch mark, buttons to `/shop` and `/occasions`) and set the order in `src/app/[locale]/about/page.tsx`.

**Checkpoint**: About is complete on its own.

---

## Phase 5: User Story 3 - The Contact page answers or connects (P2)

**Goal**: Contact from `contracts/boards/StoryContact.dc.html`.

**Independent test**: open `/en/contact` and `/ar/contact` beside the board; use the email, phone and My orders links; open and close each answer with the keyboard.

- [X] T025 [US3] Add the Contact text from `contracts/text.md` to `messages/en.json` and `messages/ar.json`, including the plural fix in the delivery answer. Rebuild `src/components/contact/contact-intro.tsx` with `PageOpening` and `ArchWindow` as its `media`, keeping its entrance. Uses T006, T007.
- [X] T026 [US3] Create `src/components/contact/contact-ways.tsx`: email with a `mailto:` button, phone with its number and a `tel:` button, studio and hours. Email and number stay left to right in Arabic.
- [X] T027 [US3] Rebuild `src/components/contact/contact-help.tsx`: five native `<details>`, the first open, figures from the store's rules, today's opening motion with the board's chevron, and the "Go to My orders" button. Set the order in `src/app/[locale]/contact/page.tsx`.

**Checkpoint**: Contact is complete on its own.

---

## Phase 6: User Story 4 - The Privacy page is easy to find your way in (P3)

**Goal**: Privacy from `contracts/boards/StoryPrivacy.dc.html`.

**Independent test**: open `/en/privacy` and `/ar/privacy` beside the board and follow each link in "On this page".

- [X] T028 [US4] Add `contentsLabel` to `messages/en.json` and `messages/ar.json`, create `src/components/privacy/privacy-contents.tsx` (from `lg` only, sticky below the header), and rebuild `src/app/[locale]/privacy/page.tsx`: the notice in its own box first, then six numbered sections with the ids in `contracts/sections.md`. Keep today's policy text and `LAST_UPDATED` (R13).

**Checkpoint**: all four pages are built.

---

## Phase 7: Clean up and check

- [X] T029 Remove what only the old pages used (FR-007): `src/components/home/{in-view-stage,steps-hover,step-illustrations}.tsx`, `src/components/brand/flower-drawings.tsx`, their CSS and the wax seal, `hero-shade` and old arch window CSS in `src/app/globals.css`, and unread keys in both message files. Search for users before each removal. Add the removed components to `tests/unit/no-old-brand.test.ts` and the rebuilt files to `tests/unit/one-layout-switch.test.ts`.
- [X] T030 Write `tests/e2e/story-pages.spec.ts` for About, Contact and Privacy in both languages: section order; the table's slots match the delivery settings; email, phone and My orders links; first answer open and the rest usable by keyboard and with JavaScript off; "On this page" lands with the heading below the header; no serious axe findings; no sideways scrolling at 320, 820 and 1024. Update the selectors in `tests/e2e/photo-zoom.spec.ts` if they moved.
- [X] T031 Look at each of the four pages once beside its board at 390 and 1440, in both languages, and go through "Things to try" in `specs/025-home-and-story/quickstart.md`. Check that each page's address, title, description and link preview are unchanged (FR-006). Check a sold-out pick's tag by eye. Fix what differs and note what stays different on purpose. Repeat T002's speed runs and compare (SC-007).
- [X] T032 [P] Update `CLAUDE.md` (the 025 row, home hero and page openings, picks card, new tokens, removed pieces) and tick 025 in `docs/plan.md`.
- [X] T033 Run `npm run typecheck`, `npm run lint`, the unit tests and the e2e list in `specs/025-home-and-story/quickstart.md`. Free port 3000 afterwards. Report the differences kept, then show the commit message and ask before committing.

---

## Dependencies & Execution Order

- **Phase 1, then Phase 2**: T002 must run before any page changes. Phase 2 comes before every story.
- **Stories**: independent of each other once Phase 2 is done. Order: US1, US2, US3, US4.
- **Inside US1**: T008 before T012 and T014; T012 before T013; T014 before T015; T018 after all sections; T019 last.
- **Phase 7**: after all four stories. T029 before T030, T031 and T033.
- **Shared files**: most tasks touch `src/app/globals.css` or the message files, so few are marked [P].

## Parallel Example

```text
T005 section-heading.tsx, T006 arch-window.tsx and T007 page-opening.tsx (three separate files)
```

There is little to gain from running the stories side by side, because they share the CSS and
message files.

## Implementation Strategy

The home page (US1) is the smallest part worth showing on its own. The feature is still built and
committed as one piece, because half-rebuilt pages aren't merged. `/simplify` and the full test suite
come after this list, before the merge into `redesign`.
