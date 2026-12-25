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

## R3. One scroll follower

**Decision**: `src/lib/motion/scroll-frames.ts` keeps one passive scroll listener and runs its followers once per frame.
`useScrollFrame(ref, follow)` adds one while its section is near the screen. Three pieces use it: the hero's shade,
the desktop garden and the thread. It only reads the scroll position, never sets it (FR-002).

**Why**: it works in Firefox and Zen, where CSS scroll timelines don't. **Not chosen**: `animation-timeline` (no Firefox;
the envelope keeps it, with its resting state there, as today).

## R4. The still window

**Decision**: the hero and the moments section share one wrapper. The hero is `position: sticky` under the header, and the
moments section, with its plant sill on top, passes over it. The window's photo drifts by 3.5% and a shade rises to 50%
as it is covered.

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
- From `lg`, with motion allowed, the script switches it to follow the page (`data-flow`): the smooth start and end, far
  flowers at -0.14 and near ones at +0.07 of the movement, as in `r3.js`. The two have the same size and starting place, so
  nothing jumps.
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

**Not chosen**: flowers drawn by the server (several hundred shapes in the HTML of every page); canvas (its colours
wouldn't follow the tokens).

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

**Decision**: it stops everything on the page that moves by itself: the swaying flowers, leaf shadows and window light.
What answers the shopper (scroll, tap, hover) still works. It isn't remembered for the next visit. It is hidden without
JavaScript and with motion turned off, when nothing moves by itself. Sections off the screen are paused in any case.

## R12. The step drawings

**Decision**: `step-drawings.tsx` is redrawn from `ink.js`: the same lines, split into parts that can move. They are still
drawn by the server, finished. A small client wrapper starts the pen only if the step isn't on the screen yet, so
nothing already seen disappears. After that, hover plays the scene; without a mouse, reaching the middle of the screen
does.

## R13. The thread

**Decision**: today's thread between the steps stays. A second piece runs from the last step to the envelope, measured in
the page and mirrored in Arabic, and is uncovered by the scroll. It is measured again whenever the steps or
the gift card change size, not only on resize: on phones their height is a guess until they are drawn (R5). Motion off:
fully shown.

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

## R17. Tests that change

| Spec | Change | Because |
|------|--------|---------|
| `home.spec.ts` | `home-featured` becomes `home-shelf`; the featured order becomes the shelf's four places; the pick test becomes a shelf test | FR-030 |
| `helpers/shop.ts` | `cardSlugs` no longer looks on the home page | FR-030 |
| `wishlist.spec.ts` | None: it opens the home page only for its account menu | |
| `one-layout-switch`, `no-old-brand`, `theme-contrast` | New files, removed names, new colours | New pieces |
| `photo-zoom.spec.ts` | None: the five photos keep the hooks it looks for | R6 |

**New unit tests**: `shelf-places` (stock, featured first, no product twice, empty places) and `garden-plan` (same seed,
same garden; nothing outside its width) and `moments-flow` (starts at 0, ends at the end, never goes back).

**New browser checks**, in `home.spec.ts`, `home-hero.spec.ts` and `layout.spec.ts`. The suite runs with motion turned off,
so the checks of movement (toss, flow, pause, the still window) open their own page with `reducedMotion: "no-preference"`: tap, quick taps and keyboard on the shelf; a tag opens its
product; the garden flows while the page's scroll moves on, both ways round in Arabic; swipe on a phone; motion off; without
JavaScript; a sold-out product leaving the shelf (`stock-availability.spec.ts`); the covered button returning with the keyboard; no sideways scrolling; footer links clickable; axe in both languages.
