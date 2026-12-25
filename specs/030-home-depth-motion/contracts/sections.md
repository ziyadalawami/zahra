# Contract: sections

Sizes, spacing, colours and timing come from the mock's code in [board-css/](board-css/) (what counts there: research R1).
This page lists what the mock can't say: the component, the behaviour and the hooks. The mock's `64rem` rules become
`lg:`. Every section keeps `aria-labelledby` its heading. All decoration is `aria-hidden` and takes no pointer events.

## Home, in page order

| Section | Component, `data-slot` | Mock code | Behaviour |
|---------|------------------------|-----------|-----------|
| Shop window | `HomeHero`, `home-hero` | `.rise`, `.dim` | Unchanged at rest. Sticks and dims under the next section (research R4). |
| Moments | `FlowerGallery`, `home-gallery` | `.counter`, `.moments`, `.m-a`, `.walk`, `r3.js` look A | The sill with four plants (three on phones), then heading, garden, five photos (`<ul>`) each with its label. Replaces the arched door and the grid. Flowing or swiped: research R6. The row is `moments-row`, with `data-flow` while it follows the page. |
| Occasions | `ShopByOccasion`, `home-occasions` | `.wall-leaf`, `.edge` | Works as today. Adds a leaf shadow and two plants at its foot. |
| Shelf | `StudioShelf`, `home-shelf` | `.shelfroom`, `spotOf`, `shelf` | Below. Replaces `FeaturedProducts`. Left out when it is empty. |
| Steps | `StudioSteps`, `home-steps` | `ink.js`, `.g-wall` | Drawings that move (research R12), low outline flowers along the foot. |
| Thread | `ThreadToCard` | `.thread-down` | Research R13. Decoration. |
| Gift card | `NoteBand`, `home-note` | `.gift-note` | Works as today; only its space at the foot changes, for the rounded footer. |

## The shelf

| Part | Hook | Behaviour |
|------|------|-----------|
| Head | | Title, text, `ShelfPause`, "See all products" (to `/shop`) |
| `ShelfPlace` | `shelf-place`, `data-place` | A `<li>` per place |
| The flower | `shelf-flower` | A `<button>` named by `home.shelf.swap`; a plain picture when the place has one product or before the script starts |
| The tag | `shelf-tag` | One link to `/products/{slug}`: name and price on kraft, at least 44px high, wraps, with the pending mark |
| Status line | `role="status"` | `home.shelf.now`, only after a press |

In the page's reading and tab order, a place's flower comes just before its own tag.

Timing: toss 500 ms, growth 700 ms after 190 ms, plants settle instead of growing, the tag swings 900 ms and its words change
at 150 ms, first arrival 950 ms with 110 ms between places.

## Shared pieces

| Piece | Where | Behaviour |
|-------|-------|-----------|
| `DrawnGarden` | moments (two layers), steps, footer (two layers) | Research R7. Options from `r3.js`. |
| `WallLeaf`, `WindowLight`, `PlantRow` | moments, occasions, shelf | Pictures with their slow sway. |
| `useScrollFrame` | thread (the hero and moments follow the scroll in CSS) | Research R3. |
| `SiteFooter` | every shop page | Two garden layers round the large name; `data-slot="site-footer"` for tests. The rounded top on the home page only (research R8). |

## Removed

`featured-products.tsx`, `pick-card.tsx`, `pick-photos.tsx`, the `.arch-door` CSS, `getFeaturedProducts`, the `home.featured`
text, and `KraftTag`'s `growing` size once nothing uses it. Their names go into `no-old-brand.test.ts`.
`strip-position.ts` stays, because the occasions use it.
