# Research: Home Page Depth and Movement (030)

Each decision says what is built, why, and what was not chosen. Sizes, colours and timing are in the mock's own code
([contracts/board-css/](contracts/board-css/)), not here.

## R1. The mock's code is the source

**Decision**: the six files in `contracts/board-css/` are the approved mock's own code (artifact version
`1798178918-dfcd`). Only its direction 1 with look A counts: rules under `.d2`, `.d3`, `[data-v=b]`, `[data-v=c]`,
`.m-c`, `.pane` and `.card5`, and the code for `LOOK==='b'` and `'c'`, belong to rejected versions. Pictures come from the
artifact's `img/` folder.

**Why**: the mock patches the finished page with a script. The site needs the same result as components that the server
draws, so values are copied and the patching isn't.

## R2. No new package

**Decision**: CSS for hover, sway and entrances; the browser's own `element.animate()` for the toss and the growth; one
small scroll follower of our own (R3).

**Why**: everything in the mock already runs this way. **Not chosen**: an animation library (about 30 KB for all visitors,
for two movements).

## R3. What follows the scroll

**Decision** (changed 2026-12-25): the browser's own scroll-driven animations (`animation-timeline`) move the moments garden, the
window's photo and its shade, and the far flowers under a swiping finger. The thread, which is drawn and not moved, keeps
the script: `useScrollFrame` (`src/lib/motion/`) has one passive listener and runs once per frame, only while the thread is near the
screen. Neither ever sets the page's scroll (FR-002).

**Why**: a script starts only once the page is awake, so a shopper who scrolled at once saw the garden stand still and then
jump. CSS follows from the first paint, and off the main thread. The first plan ruled it out because Firefox and Zen lacked
it. They have it now (checked in Zen 1.28b, Gecko 162). A browser without it gets the row to swipe by hand
and a window that doesn't darken.

## R4. The still window

**Decision**: the hero and the moments section share one wrapper. The hero is `position: sticky` under the header, and the
moments section, with its plant sill on top, passes over it. The window's photo drifts by 3.5% and a shade rises to 50%
as it is covered.

- The drift and the shade are CSS on the page's scroll (R3).
- It sticks only when the hero, down to the end of its button, fits between the header (and the offline notice) and the
  foot of the screen. The script measures this again when the hero or the window changes size, so large text counts too.
  Otherwise, and without JavaScript, it scrolls normally, because its button would be covered before anyone could reach it.
- When the keyboard goes back to the hero's button while it is covered, the page returns to the top.
- The first screen doesn't change: the sill starts just under it.

**Not chosen**: `position: fixed` (needs the hero's height copied elsewhere); fixed screen heights (on the live site the
button ends 5px below a 320 x 920 screen).

## R5. Sections that overlap, and `skip-offscreen`

`content-visibility: auto` clips whatever sticks out of a section, and the mock turned it off. It must stay on phones,
because it keeps the first paint fast (025 SC-007).

**Decision**: nothing sticks out of a section that has it. The sill and plants are inside the section they stand in. The
steps and the gift card share one wrapper that holds the thread. `--section-height` is updated for every section that
changes size. The hero's wrapper has no `skip-offscreen`.

## R6. The moments garden

**Decision**: layout in CSS only. One unit, `--wz: clamp(0.76px, calc((100svh - 76px) / 950), 1px)` on desktop and
`0.62px` below `lg`, multiplies the mock's numbers. The desktop track is `max(2450 * var(--wz), 140vw)` wide, and each photo
stands at a share of that width.

- The server sends a row that scrolls sideways by hand, at every size. This is the phone version, the version without
  JavaScript and the version with motion turned off.
- From `lg`, with motion allowed and where the browser can (R3), it follows the page in CSS from the first paint: the smooth
  start and end, far flowers at -0.14 and near ones at +0.07 of the movement, as in `r3.js`. The two have the same size and
  starting place, so nothing jumps. The script only takes the row out of the tab order and loads its photos early, when idle.
- The hand-moved row is a named group that takes focus, so arrow keys move it. While it flows it is not a stop.
- When the row is swiped by hand with motion on, the far flowers drift by 0.12 of the movement, as in `r3.js`.
- The photos keep their hover zoom (`photo-zoom`), which the site has today. The mock had none.

**Not chosen**: measuring the window in a script (layout shift, and nothing without JavaScript); pinning the section
(the owner disliked it).

## R7. Drawn flowers

**Decision**: `src/lib/garden/` holds the flowers. `garden-plan.ts` is pure: from a seed, width and options it says where
each flower stands, its kind, height and lean. `drawn-garden.ts` draws and moves them, a direct port of `garden.js`.
`<DrawnGarden>` is a small client component that loads `drawn-garden.ts` only when its place comes near the screen,
so no page's first load carries it.

- Touch screens: finished clumps rise once, nothing is redrawn while the page scrolls, buds open when scrolling stops, and
  only a tap bends the flowers. Desktop garden: clumps too. Redrawing on scroll fell to about 15 frames a second on a
  slowed phone.
- Motion off: drawn once, grown and open. Without JavaScript there are no drawn flowers; they are decoration.
- Its space is reserved in CSS, so nothing shifts. It stops when off screen and cleans up when the page changes.
- It takes no pointer events, so links under it work (FR-006).

- Drawn on canvases (changed 2026-12-25), in slices of 5 ms, and only the parts whose flowers changed. The colours are read
  from the CSS variables, so they still follow the tokens.

**Not chosen**: flowers drawn by the server (several hundred shapes in the HTML of every page); SVG, as built first: the
browser walked its hundreds of shapes on every frame, even at rest.

## R8. The footer

**Decision**: two rows of flowers, behind and in front of the large name, on every shop page. The rounded top that
overlaps the section above is for the home page only, where the dark gift card ends in it; other pages keep today's
straight top. The front row stands below the links. The footer is
the same on every page; CSS rounds it only when the page holds the gift card (`:has([data-slot="home-note"])`).

**Why**: on a light page the curve would show the page's background in its corners. The mock only showed the home page.

## R9. The shelf's products

**Decision**: a fixed list in `src/lib/home/shelf-flowers.ts` gives, by product address (slug), the cut-out picture, its
shadow, its size, and which place it fits. The four places and their products are the mock's (data-model §1).
The pure `shelfPlaces(products)` fills them: only listed products with stock, featured first, then the store's order. A
place with nobody is left out.

- Read: `getShelfProducts()` replaces `getFeaturedProducts()`, with the same five-minute refresh. The page already refreshes
  early when staff save a product or an expired payment returns stock.
- A product belongs to one place, so it can't stand twice (FR-033).
- **Featured**: today's four featured products are all bouquets, and they need two vases. So two show first and the other
  two come with the first tap. The mock also puts a single flower and a plant on the first view.

**Why no database field**: only we make cut-outs for now. When staff can upload them (Later list), the list moves to the
database.

**Not chosen**: letting the four featured products take all four places (no single flowers or plants, against the
section's own text, and the vases would have to change with each flower).

## R10. The toss

**Decision**: `ShelfPlace` is a client component. The server gives it every product of its place, with the tag already
drawn (name, price, link), so prices keep using `Price`. Its words arrive as props too, so the home page's text doesn't join
what every page sends to the browser (`client-messages.ts`). A press moves to the next product at once; the old picture stays
only for its 500 ms toss and is then removed. Later presses start from the current state, so quick taps always end with
one flower and its own tag.

- The button is named after the product and what it does; a polite status line tells screen readers which product stands
  there now. The button stays the same element, so focus is kept.
- Only the first picture of a place is loaded. The others load when the shelf is near and the browser is idle.
- One product in a place: a plain picture, no button. Without JavaScript or before it starts: the same, with working tags.
- Motion off: the new flower fades in (160 ms).

## R11. "Pause movement"

**Removed 2026-12-31**: what swayed for ever now sways once and rests (`sway-once.tsx`), so there is nothing to pause.

**Decision at first**: it stops everything on the page that moves by itself: the swaying flowers, leaf shadows and window light.
What answers the shopper (scroll, tap, hover) still works. It isn't remembered for the next visit. It is hidden without
JavaScript and with motion turned off, when nothing moves by itself. Sections off the screen are paused in any case.

## R12. The step drawings

**Removed 2027-01-01** (animation round, the owner's choice): the pen, the scenes and `StepStage`. The drawings stay
as below, drawn by the server and still. What follows is how it was.

**Decision**: `step-drawings.tsx` is redrawn from `ink.js`: the same lines, split into parts that can move. They are still
drawn by the server, finished. A small client wrapper starts the pen only if the step isn't on the screen yet, so
nothing already seen disappears. After that, hover plays the scene; without a mouse, reaching the middle of the screen
does.

From `lg` the pen draws line by line, each line with one animation. On phones it crosses the whole drawing in one sweep (changed
2026-12-25): 138 lines animating at once cost a slowed phone about 15 frames a second.

## R13. The thread

**Decision** (changed while building): today's thread between the steps stays. A second piece stands on the edge between the
steps and the gift card, in a box without height, and runs from the last step to the envelope. It is two fixed drawings, one
for phones and one from `lg`, mirrored in Arabic, and is uncovered by the scroll. Motion off or without JavaScript: fully shown.

**Why not measured in the page, as planned**: both ends of the thread stand at fixed distances from that edge, so nothing has
to be measured, and a guessed section height on phones (R5) can't put it in the wrong place.

## R14. Colours

**Decision**: the mock's wood and hall colours become tokens (data-model §3) in `globals.css`, `design-tokens.ts` and the
style guide. Everything else uses existing ones.

## R15. Pictures

**Decision**: cut-outs, vases, plants, leaf shadow and window light go into `src/assets/images/shelf/` as WebP and through
`next/image`, below the first screen and loaded late. `CREDITS.md` gets a row for each. The cutting scripts stay out of the
repository: the pictures were also cleaned by hand-tuned settings, and staff upload will need its own way.

## R16. Measuring speed

**Decision**: before the first change, measure a production build of the home page and `/en/shop` (for the footer), then
again at the end, one run at a time: LCP, layout shift, blocking time, transferred weight, and frame times while scrolling
on a phone slowed 4 times. The live site's PageSpeed for `/en`, phone and desktop, is
recorded before anything is merged and checked again after, because the old numbers can't be measured later. Reference from the mock: 33 ms at the
95th of 100 frames.

**Before (2026-12-25, commit `792388d`)**. Local production build, Chromium at 390 x 844, 4x slower processor, 1.6 Mbps and
150 ms, middle of three runs. Frames: two scrolls through the whole page per address.

| Page | LCP | Layout shift | Blocking time | Weight at load | Scripts | Frame, middle / 95th | Frames over 34 ms |
|------|-----|--------------|---------------|----------------|---------|----------------------|-------------------|
| `/en` | 1648 ms | 0 | 414 ms | 755 KB | 236 KB | 16.7 / 16.8 ms | 0.4% |
| `/ar` | 1828 ms | 0 | 1287 ms | 861 KB | 236 KB | 16.7 / 16.7 ms | 0% |
| `/en/shop` | 1908 ms | 0 | 1374 ms | 533 KB | 252 KB | 16.7 / 16.8 ms | 2.6% |

**After (2026-12-25)**, measured the same way:

| Page | LCP | Layout shift | Blocking time | Weight at load | Scripts | Frame, middle / 95th | Frames over 34 ms |
|------|-----|--------------|---------------|----------------|---------|----------------------|-------------------|
| `/en` | 1676 ms | 0 | 513 ms | 735 KB | 240 KB | 16.7 / 16.8 ms | 0% |
| `/ar` | 1756 ms | 0 | 569 ms | 841 KB | 240 KB | 16.7 / 16.7 ms | 0% |
| `/en/shop` | 1540 ms | 0 | 519 ms | 601 KB | 261 KB | 16.7 / 16.7 ms | 0% |

Blocking time changes a lot from run to run, so the old commit was built again and both were measured in turn, four runs
each. `/en`: 464-485 ms before, 523-532 ms after (middle runs), LCP 1524-1592 before and 1672-1684 after. `/en/shop`: 558-578
before, 536-546 after, with the same weight. On `/en` the scripts do about the same work in total (600 ms before, 574 after); it
falls into longer pieces. Both numbers are on a processor slowed 4 times. The live PageSpeed check after merging decides SC-002.

**Correction (2026-12-25).** The two frame columns above, before and after, are not valid: the simulated finger never moved
the page. Measured again with scrolling that moves it (desktop slowed 2 times, phone 4 times, graphics card on), the new
page was much slower than the old one, and three faults were fixed: `body:has(...)` for the footer's rounded top, together
with an unnamed `group-has-checked` in the review photo picker, made every change to the page restyle all of it (30 ms
each, now 0.1 ms); the shop window only began to hold after the page was idle, and jumped back for anyone already
scrolling; the gardens were drawn in one go (0.4 s), redrawn as they slid, and leaned from the page's scrolling. Frames
per second after that, still noisy: desktop about 32-38 (before this feature 40-60), phone about 28-31 (42-49). Without the
drawn gardens: 46-47 and 35. The rest is their many SVG shapes, which the browser walks on every frame.

**Second round (2026-12-25)**, after the owner still found the page messy at first scroll. What was found, and fixed:

- **The photos' stand-ins, on the live site too.** `placeholder="blur"` puts a live SVG blur the size of the photo behind it. Firefox
  paints it on the thread that scrolls. For the hero, built with `getImageProps`, it is never removed, so a 3090 x 1932 blur was
  painted again on every frame. `softPlaceholder` (`src/lib/soft-placeholder.ts`) shows the same tiny copy, stretched, without the filter.
- **The moments followed a script** that wasn't awake yet (R3).
- **A hidden loading bar** (`shop-progress`) in every link animated all the time, on every page. It now moves only while a
  page is loading.
- **SVG gardens** (R7) and **the pen on phones** (R12).

Measured with old and new built the same way and run in turn; the numbers move by 5 or more from run to run.

| Where | Before this feature | Now |
|-------|---------------------|-----|
| Firefox, desktop: longest freeze in a scroll | 267-917 ms | 33-133 ms |
| Firefox, desktop: frames per second | 39-53 | 49-59 |
| Chromium, desktop slowed 2 times | 57-60 | 53-54 |
| Chromium, phone slowed 4 times | 50-54 | 44-52 |
| The same phone, scrolled the moment it opens | 32-34 | 24-28 |
| `/en`, slowed phone: LCP / layout shift / weight | 1856 ms / 0 / 772 KB | 1776 ms / 0 / 713 KB |
| `/ar`, the same | 1820 ms / 0 / 880 KB | 2036 ms / 0 / 865 KB |

Not measured on a real phone.

Live site before, PageSpeed for `/en`: phone 95 (LCP 2.9 s, blocking 0 ms, shift 0, speed index 3.2 s); desktop 99 (LCP 0.5 s,
blocking 0 ms, shift 0, speed index 1.3 s).

## R17. Tests that change

| Spec | Change | Because |
|------|--------|---------|
| `home.spec.ts` | `home-featured` becomes `home-shelf`; the featured order becomes the shelf's four places; the pick test becomes a shelf test | FR-030 |
| `helpers/shop.ts` | `cardSlugs` no longer looks on the home page | FR-030 |
| `wishlist.spec.ts` | None: it opens the home page only for its account menu | |
| `one-layout-switch`, `no-old-brand`, `theme-contrast` | New files, removed names, new colours | New pieces |
| `photo-zoom.spec.ts` | None: the five photos keep the hooks it looks for | R6 |

**New unit tests**: `shelf-places` (stock, featured first, no product twice, empty places) and `garden-plan` (same seed,
same garden; nothing outside its width) and `moments-flow` (which photo a flower stands behind; the movement itself is CSS and is checked in the browser).

**New browser checks**, in `home.spec.ts`, `home-hero.spec.ts` and `layout.spec.ts`. The suite runs with motion turned off,
so the checks of movement (toss, flow, pause, the still window) open their own page with `reducedMotion: "no-preference"`: tap, quick taps and keyboard on the shelf; a tag opens its
product; the garden flows while the page's scroll moves on, both ways round in Arabic; swipe on a phone; motion off; without
JavaScript; a sold-out product leaving the shelf (`stock-availability.spec.ts`); the covered button returning with the keyboard; no sideways scrolling; footer links clickable; axe in both languages.
