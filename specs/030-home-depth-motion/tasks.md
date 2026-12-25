# Tasks: Home Page Depth and Movement

**Input**: Design documents from `specs/030-home-depth-motion/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: included, because the project requires them (unit tests for rules, e2e for main flows).

**How to run this list**: one pass from T001 to the end. The phases only set the order; there are no owner stops
between them.

**For every task that builds a piece**: copy sizes, colours and timing from the mock's code in
`contracts/board-css/` (direction 1, look A only: research R1). Behaviour and `data-slot` names are in
`contracts/sections.md`, text in `contracts/text.md`. Load `/animate` before building anything that moves. Phone style first,
`lg:` for desktop, logical sides, mirrored in Arabic (FR-004), with its motion-off state built at the same time (FR-005).
Decoration is hidden from screen readers and takes no clicks (FR-006), and nothing needs hovering (FR-007). After each
task run the fast checks in quickstart.md.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: different files from the tasks next to it, and needs none of them
- **[Story]**: the user story in spec.md

---

## Phase 1: Setup

- [ ] T001 Measure today's speed from a production build of `/en`, `/ar` and `/en/shop`, before any page changes, as research R16 says: three runs each, one at a time. Also record the live site's PageSpeed for `/en`, phone and desktop, for the check after merging. Write the numbers in `specs/030-home-depth-motion/research.md` under R16 (SC-002, SC-003). Playwright's own Chromium (build 1254) is missing on this computer: ask the owner before `npx playwright install chromium`, needed by T025.
- [ ] T002 [P] Copy the pictures used by look A from the mock (artifact version `1798178918-dfcd`, folder `img/`) into `src/assets/images/shelf/`: ten shelf cut-outs and the harvest basket with their shadows, the three vases (`bud`, `wide`, `jar`, front and back), `leaf-shadow` and `window-light`. Add a row for each to `src/assets/images/CREDITS.md`. Check by eye: clean edges, no faces, no text (FR-038).

---

## Phase 2: Shared pieces (needed by the stories)

- [ ] T003 Add the nine colour tokens from data-model.md §3 to `:root` and `@theme inline` in `src/app/globals.css` and to `src/lib/design-tokens.ts`, with labels under `styleGuide.colors` in `messages/en.json` and `messages/ar.json`.
- [ ] T004 Add the text from `contracts/text.md` to `messages/en.json` and `messages/ar.json`. Run `/humanizer` on the new English lines. Leave `home.featured` until T024.
- [ ] T005 [P] Create `src/lib/motion/scroll-frames.ts` and `src/lib/motion/use-scroll-frame.ts` (research R3): one passive listener for the page, once per frame, only while the section is near the screen, nothing with motion off, cleaned up when the piece leaves the page.
- [ ] T006 [P] Write `tests/unit/garden-plan.test.ts`, then `src/lib/garden/garden-plan.ts` from the planning part of `garden.js` (data-model.md §5): the same input always gives the same garden, and no stem stands outside its width.
- [ ] T007 Create `src/lib/garden/drawn-garden.ts` (the drawing and bending of `garden.js`) and `src/components/garden/drawn-garden.tsx` (research R7): loaded only when near the screen, its space reserved in CSS in `src/app/globals.css`, `aria-hidden`, no pointer events. On touch, clumps rise once, buds open when scrolling stops, and only a tap bends them. Drawn once, grown and open, with motion off. Uses T006.
- [ ] T008 Create `src/components/home/wall-decor.tsx` with `WallLeaf`, `WindowLight` and `PlantRow`, and their CSS in `src/app/globals.css`: pictures with a slow sway, paused off screen, never over text or photos. Uses T002.

---

## Phase 3: User Story 1 - Pick a flower from the studio shelf (P1) 🎯 MVP

**Goal**: "On the studio shelf" replaces the picks.

**Independent test**: on a phone and a desktop, in both languages, tap each place until it comes round again, and open a
product from its tag.

- [ ] T009 [US1] Create `src/lib/home/shelf-flowers.ts` with the ten products, their places and measures (data-model.md §1). Write `tests/unit/shelf-places.test.ts`, then `src/lib/home/shelf-places.ts` (§2): leaves out products that aren't listed or aren't in stock, featured first and then by `position` inside a place, no product twice, no empty places, places in §1's order, an empty list for no products (FR-031, FR-033, FR-035, FR-036).
- [ ] T010 [US1] Add `getShelfProducts()` to `src/lib/catalog/queries.ts`: the products listed in T009, with name, price, `featured`, `position` and `inStock`, never the stock count.
- [ ] T011 [US1] Create `src/components/home/shelf-place.tsx` (client) and its CSS in `src/app/globals.css`, from `P`, `V`, `flower`, `spotOf` and `shelf` in `mock.js` (research R10): vase, flower, tag, toss, growth, `settle` for pots, tag swing, idle sway. A press moves on at once, and quick presses end with one flower and its own tag. One tag link of 44px or more, wrapping, with the pending mark. Status line after a press. A plain picture for a place with one product or without JavaScript. Text arrives as props. A 160 ms fade with motion off (FR-032, FR-034). Uses T002.
- [ ] T012 [US1] Create `src/components/home/shelf-pause.tsx` (client): "Pause movement" and "Play movement" stop and start everything on the page that moves by itself (research R11). Hidden without JavaScript and with motion off; not remembered (FR-037). Covers T008's sway.
- [ ] T013 [US1] Create `src/components/home/studio-shelf.tsx` (`home-shelf`): heading, text, pause, "See all products", window light, and one shelf of four from `lg` or two shelves of two on phones. Put it in place of `FeaturedProducts` in `src/app/[locale]/page.tsx` with `getShelfProducts()`, and leave the section out when it is empty (FR-030, FR-039). Uses T008 to T012.

**Checkpoint**: the shelf works on its own on today's page.

---

## Phase 4: User Story 2 - Walk past the moments garden (P2)

**Goal**: five photos standing in a drawn garden, flowing with the scroll on desktop and swiped on phones.

**Independent test**: scroll through it at an even pace on desktop and swipe it on a phone, in both languages.

- [ ] T014 [US2] Write `tests/unit/moments-flow.test.ts`, then `src/lib/home/moments-flow.ts`: `flowShare(top, sectionHeight, screenHeight)` from `r3.js` (data-model.md §4). 0 until the first photo is well in view, 1 before the last one leaves, smooth at both ends, never going back.
- [ ] T015 [US2] Rebuild `src/components/home/flower-gallery.tsx` and its CSS in `src/app/globals.css` from look A: heading, then the five existing photos as a `<ul>` in FR-020's order with their kraft labels, in a row that scrolls sideways by hand, sized in CSS only (research R6). First photo whole and the next one peeking on phones. Keep `photo-zoom`, `photo-steady`, the photo descriptions and the `home-gallery-title` id. Remove the arched door with its `.arch-door` CSS, and the grid (FR-020, FR-022).
- [ ] T016 [US2] Create `src/components/home/moments-row.tsx` (client, `moments-row`): the named group that takes focus and arrow keys; from `lg` with motion on it sets `data-flow` and follows the page with T005 and T014, mirrored in Arabic, far flowers at -0.14 and near ones at +0.07, with no jump when it starts, and switches cleanly on resize. Swiped by hand with motion on, the far flowers drift by 0.12. Add the two `DrawnGarden` layers from `r3.js`. The page's scroll is only read, never set (FR-002, FR-021).

---

## Phase 5: User Story 3 - The page feels deep and joined up (P2)

**Goal**: the window stays still while the next wall slides over it; shadows and plants join the sections.

**Independent test**: scroll from top to bottom and back on a phone and a desktop.

- [ ] T017 [US3] Create `src/components/home/window-cover.tsx` (client) round `HomeHero` and `FlowerGallery` in `src/app/[locale]/page.tsx`, with its CSS in `src/app/globals.css` and small changes in `src/components/home/home-hero.tsx` (research R4): sticky under the header (and the offline notice) only while it fits down to the end of its button, measured again on a size change; normal scrolling otherwise, without JavaScript and with motion off; the photo drifts 3.5% and the shade rises to 50%; focus on the covered hero returns the page to the top. The first screen doesn't change (FR-003, FR-010).
- [ ] T018 [US3] Add the sill with its plants (four on desktop, three on phones) to the top of `src/components/home/flower-gallery.tsx`, a leaf shadow there and in `src/components/home/shop-by-occasion.tsx`, and two plants at the end of the occasions, with T008's pieces. The occasions keep working as today (FR-011).

---

## Phase 6: User Story 4 - The drawings come alive (P3)

**Goal**: step drawings that play, the thread to the envelope, and flowers in the footer.

**Independent test**: point at each step and move across the footer on desktop; on a phone scroll past the steps and tap the
footer flowers.

- [ ] T019 [US4] Redraw `src/components/home/step-drawings.tsx` from `ink.js` in parts that can move, drawn finished by the server. Create `src/components/home/step-stage.tsx` (client) with its CSS in `src/app/globals.css`: the pen draws once, only for a step not yet on screen; then the scene plays on hover, or without a mouse in the middle of the screen (research R12). Use both in `src/components/home/studio-steps.tsx`, with the outline flowers along its foot (FR-040).
- [ ] T020 [US4] Create `src/components/home/thread-to-card.tsx` and one wrapper round the steps and `NoteBand` in `src/app/[locale]/page.tsx`: the thread runs from the last step to the envelope, uncovered by the scroll, measured again whenever either section changes size (research R13), mirrored in Arabic, fully shown with motion off or without JavaScript. Adjust the foot of `src/components/home/note-band.tsx` for the rounded footer; the envelope itself doesn't change (FR-041).
- [ ] T021 [US4] Add the two garden layers round the large name in `src/components/layout/site-footer.tsx` with `data-slot="site-footer"`, on every shop page, with the front row below the links. The rounded top is on the home page only, decided in `src/app/globals.css` by the gift card being on the page (research R8). Admin pages stay without a footer (FR-042).

---

## Phase 7: Finish

- [ ] T022 Set `--section-height` again for each changed home section and the footer, and check that nothing sticks out of a section with `skip-offscreen` (research R5), in `src/components/home/{flower-gallery,shop-by-occasion,studio-shelf,studio-steps,note-band}.tsx` and `src/components/layout/site-footer.tsx`.
- [ ] T023 [P] Create `src/components/style-guide/shelf-sample.tsx` (a shelf place, a small garden, a step drawing) and show it with the new colours in `src/app/[locale]/style-guide/page.tsx`.
- [ ] T024 Delete `src/components/home/{featured-products,pick-card,pick-photos}.tsx`, `getFeaturedProducts`, `home.featured` in both message files, and `KraftTag`'s `growing` size with its CSS if nothing uses it. Add the names to `tests/unit/no-old-brand.test.ts`, and update the file list in `tests/unit/one-layout-switch.test.ts`.
- [ ] T025 Update `tests/e2e/home.spec.ts` and `tests/e2e/helpers/shop.ts` as research R17 says, and add its new checks there and in `tests/e2e/home-hero.spec.ts` and `tests/e2e/layout.spec.ts`. Checks of movement open their own page with `reducedMotion: "no-preference"`: shelf by tap, quick taps and keyboard, names and prices equal to the product page; a sold-out product leaves the shelf (in `tests/e2e/stock-availability.spec.ts`, which runs apart because it changes stock); garden flow in both directions while the page keeps moving; swipe; pause; the window staying still, and Tab back to its covered button returning to the top; motion off; JavaScript off; no sideways scrolling at 320, 1024 and 1920; footer links clickable; axe in both languages (SC-004 to SC-007).
- [ ] T026 Look at `/en` and `/ar` once next to the mock at 390 and 1440, at `/en/shop` for the footer, and go through "Things to try" in `specs/030-home-depth-motion/quickstart.md`. Fix what differs and note what stays different on purpose (FR-001, SC-001). Say plainly if Firefox, Zen or a real phone was not tried.
- [ ] T027 Repeat T001's measurements of `/en`, `/ar` and `/en/shop` the same way and compare (SC-002, SC-003). If a number is worse, find the cause and fix it before going on.
- [ ] T028 [P] Update `CLAUDE.md` (the 030 row, home sections, shelf, garden and scroll follower, footer, new tokens, motion rules, removed pieces) and `docs/plan.md` (the step, and what was picked and why under the animation round).
- [ ] T029 Run `npm run typecheck`, `npm run lint`, the unit tests and the e2e list in `specs/030-home-depth-motion/quickstart.md`. Free port 3000 afterwards. Report the differences kept and the speed numbers, then show the commit message and ask before committing.

---

## Dependencies & Execution Order

- **Phase 1, then Phase 2**: T001 runs before any page changes, and alone. T002 is needed by T008, T011 and T018.
- **Phase 2**: T006 before T007. T005 is needed by US2, US3 and US4; T007 by US2 and US4; T008 by US1 and US3.
- **US1** needs T002, T003, T004 and T008. T009, T010, T011, T012, then T013.
- **US2** needs T005 and T007. T014 and T015 before T016.
- **US3**: T017 and T018 come after US2, because they wrap the section US2 rebuilds.
- **US4** needs T005 and T007 and is independent of the other stories. T019 before T020; T020 before T021.
- **Phase 7**: T024 after US1 and US2. T024 before T025, then T026, T027 and T029.
- **Shared files**: most tasks touch `src/app/globals.css`, so few are marked [P].

## Parallel Example

```text
T005 scroll-frames.ts and T006 garden-plan.ts (separate files)
```

US1 and US4 could be built side by side, but they share `globals.css` and `page.tsx`, so there is little to gain.

## Implementation Strategy

The shelf (US1) is the smallest part worth showing on its own. The feature is still built and committed as one piece.
`/simplify` and the full test suite come after this list, before the merge into `main`.
