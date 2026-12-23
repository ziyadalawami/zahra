# Research: Shop and Product Pages (026)

Decisions for [plan.md](plan.md). Nothing is left to clarify.

## R1. Where the look comes from

**Decision**: Build from the saved boards in [contracts/boards/](contracts/boards/) (canvas version
`1797970114-15fc`). The board's `@container (min-width: 900px)` becomes `lg:`. Only one copy of each
board is saved: the phone and desktop boards hold the same page code and differ only in preview size.

**Rationale**: 024 FR-001. The files don't change if the canvas does.

**Alternatives**: reading the canvas for each task (slow, can change); screenshots (not allowed).

## R2. One catalog read for every listing

**Decision**: `getShopCatalog()` loses its category parameter and always returns the whole catalog
(cached, as now). `loadListing` picks the category or occasion from it in memory. Its cache key changes
because the entries change.

**Rationale**: the tab numbers need every category's products on every listing. The order stays the
same, because both reads sort by `position`. Occasion pages and "You may also like" use the same read.

**Alternatives**: a second counting query per request (an extra read that could disagree with the list).

## R3. Counts on tabs and occasions

**Decision**: Two pure functions in `shop-query.ts`, both built on `matchesShopQuery`:

- `countByCategory(allFacets, query, currency)`: matches per category, and in total for "All".
- `countByOccasion(scopeFacets, query, currency)`: for each occasion, the products of the current
  category that have it and match the search, colours and prices, ignoring the chosen occasions.
  An occasion at 0 stays choosable, in lighter text.

The server uses them for the tabs and side column. The sheet uses the second one on its draft, so its
numbers follow unapplied choices.

**Rationale**: one matching rule, so counts and lists can't disagree (SC-004). "Ignoring the chosen
occasions" is needed because occasions add to each other: a second one would otherwise show too few.

## R4. The category tabs

**Decision**: `CategoryNav`'s `editorial` look becomes the boards' tab row on the dark opening, with an
optional count per entry. It moves into `PageOpening` through `children`. The row still scrolls inside
itself with its arrows, whose colours now follow their ground: dark here, light in the account
and admin rows. Screen readers hear "Bouquets, 4 products".

**Rationale**: after this feature only the shop uses that look (occasion tabs go, R12), so it is
replaced, not joined by a third look. `quiet` (account, admin) doesn't change.

## R5. Filters: one form, two places

**Decision**: `ShopFilters` stays one GET form with its two modes.

- `instant`: the side column on desktop category pages. Each change applies at once; its button is
  shown only before JavaScript runs. The column is sticky and scrolls inside itself when it is taller
  than the screen.
- `draft`: the sheet, on phones and on the desktop shop. `MobileFilters` becomes `FilterSheet`.

Without JavaScript the "Filters" button is a `<details>` that shows the form in the page, as today.
Colours become checkboxes drawn as chips with a swatch.

**Rationale**: both behaviours exist and are tested. Real checkboxes work without JavaScript; the
board's toggle buttons would not.

## R6. The sheet's shape and movement

**Decision**: `SheetContent` gets a `side` of `end` (today's) or `responsive`: below `lg` it sits at the
bottom, from 48px under the top edge with 14px top corners; from `lg` it sits at the inline end, 24rem
wide. It slides in from the edge it sits on, with today's times and curve. With reduced motion it fades.

**Rationale**: the movement is today's; only its direction follows the new position (FR-003). A sheet
attached to the bottom that came in from the side would look wrong. Radix already keeps focus in and
the page still (FR-036). No board draws the desktop position, so it keeps today's width.

## R7. The same-day tile

**Decision**: `ProductGrid` takes an optional `tile`, shown as its own list item after the sixth
product, two columns wide. `showSameDayTile(...)` is a pure function: main shop, page 1, nothing active,
default sort, at least six products, at least one delivery slot turned on. The slots come from
`readDeliveryConfig()`, as on About, and are read only when everything else says yes. The hours come from `SAME_DAY_LEAD_MINUTES`. Its button goes to
`/about#delivery-times`, a new id on About's delivery section.

**Rationale**: two columns fill a phone row and half a desktop row, so it leaves no hole.

## R8. Live search

**Decision**: `GET /api/search?locale=&q=` ([contracts/search-api.md](contracts/search-api.md)) runs the
shop's own functions (`parseShopQuery`, `matchesShopQuery`, `sortListing`) over the cached catalog and
returns the total and the first five products, with prices already formatted. The panel waits 200 ms
after the last letter, cancels the request before it, and ignores any answer that isn't for the current
text. "See all results" and Enter go to `/shop?q=…`, as now.

**Rationale**: same functions, so the same products in the same order (FR-030). It reads memory, not the
database, on nearly every request, so it answers well within a second (SC-003). The search text isn't
logged.

**Alternatives**: sending the whole catalog to the browser (extra weight on every page, grows with the
shop); a Server Action (these run one at a time, so old searches would block new ones).

## R9. Marking the match

**Decision**: a pure `findMatch(name, query)` in `search-text.ts` returns where the match starts and ends
in the name as written, or `null`. It normalizes letter by letter and remembers which original letter
each came from. The panel puts `<mark>` around that part.

**Rationale**: the search ignores Arabic marks and letter forms, so a plain `indexOf` would miss or mark
the wrong letters. When the match is in the product's other language, nothing is marked.

## R10. The search panel

**Decision**: `HeaderSearchToggle` stays a `<details>` with one control that opens and closes it.

- Phones: the panel covers the screen below the offline notice (`--offline-notice-height`), if there is one. The field sits in the pomegranate bar and the same control, now
  an X, moves to the end of that bar.
- Desktop: the 560px card under the icon, with a maximum height and its own scroll. Pressing outside
  closes it.
- The occasions are part of the header's HTML, so they show at once and work without JavaScript. They
  come from `getShopOccasions()`; if that read fails, the part is left out and the page still loads.
- Loading, no match and "can't reach the store" are said in words in one status line, which screen
  readers hear.

**Rationale**: it keeps today's tested opening, focus and closing. Reading occasions in the header means
Contact and Privacy are also rebuilt when occasions change; they stay static pages.

**Alternatives**: fetching occasions on opening (they would arrive late and need JavaScript).

## R11. Recent searches

**Decision**: `localStorage` key `zahra-recent-searches`, a list of up to five texts, newest first. A text
is saved when the shopper submits it or opens a result. Pure functions in `src/lib/search/
recent-searches.ts` read, add and clean: same text (by `normalizeSearchText`) once, 100 letters at most,
anything unreadable becomes an empty list. Storage errors are ignored and the part isn't shown. One
list serves both languages. "Clear" removes the key. The Privacy page gets one sentence about it and a
new "last updated" date.

**Rationale**: FR-031. Saving only finished searches keeps half-typed words out.

## R12. Occasion pages

**Decision**: `OccasionTile` is rebuilt to the board (number, count; description from `lg`).
`OccasionHeader` is replaced by `PageOpening` with crumbs, count and an `ArchWindow` in `media`. The tabs
go; a new `OtherOccasions` lists the seven others. Each occasion's heading with its accent is its own
message, because "Flowers for thank you" would be wrong.

**Rationale**: the eight occasions are a fixed set in the code, so eight headings are safe. If staff rename
an occasion, the path, tiles and links follow and the heading stays; that is the price of a natural
sentence. Category headings avoid this by taking the category's name as a value.

## R13. Product page layout

**Decision**: a 7/5 grid from `lg`. Both columns are `sticky` and `self-start`, 24px under the sticky
header, so whichever is shorter stays in view. `PageCrumbs` moves out of `PageOpening` into its own
component with a paper version; its category link keeps the photo-moves-home transition of today's back
link, which it replaces.

`ProductGallery` stays one swipe strip at every size:

- below `lg`: the board's bars show the place; no thumbnails. Today's two arrow buttons stay, but only
  on devices with a mouse, because a mouse can't swipe
- desktop: 88px thumbnails in a column beside the photo; no arrows, as on the board

The strip still takes the arrow keys, and thumbnails are still links to `#photo-n`, so both work without
JavaScript. `PRODUCT_PHOTO_SIZES` changes to the new widths.

**Rationale**: the board draws two galleries; one strip gives the same look with half the images and keeps
the photo moving from the card.

**Alternatives**: a second, separate desktop gallery (every photo twice in the page, two things to test).

## R14. The buying row

**Decision**: quantity, "Add to cart" and the 52px heart share one grid row. The heart is its own form,
placed beside the first one, not inside it. Sold out: no quantity, a disabled "Sold out" button, and the
heart. Actions and messages don't change. At 320px the row wraps so that no control goes under 44px.

**Rationale**: FR-023; forms can't be nested, and both must work without JavaScript.

## R15. "You may also like"

**Decision**: a pure `relatedProducts(product, catalog, limit = 4)`: leave out the product itself, put
products in stock before sold-out ones, then same category, then a shared occasion, then the rest, each
in shop order. A sold-out product shows only when there aren't four in stock.

**Rationale**: FR-026. Stock comes first because a sold-out suggestion is a dead end.

## R16. Rating spread

**Decision**: `loadReviewPage` also groups published reviews by rating and returns five counts. The total
is their sum, so the two always agree. The existing index on product and status covers it. New cache key
`review-page-v2`, because old entries lack the counts.

**Rationale**: no stored data, one read, and the same `catalog` tag refreshes it after moderation.

## R17. Review cards

**Decision**: `ReviewCard` gets `look="panel"`, the boards' panel, for the product and reviews pages. "My
reviews" keeps the old look until 028, which then removes it.

**Rationale**: "My reviews" is out of scope, and changing it now would leave it half new.

## R18. The phone menu

**Decision**: `MobileMenu` keeps its behaviour. The panel becomes full width, pomegranate, under the header
bar, which stays in place with the menu button as the X. `HeaderAccount`'s `panel` variant gets the
board's rows, with Log in, Log out and Admin. Area and hours reuse Contact's messages.

A small shared hook, `usePageBehind(open)`, stops the page scrolling and makes `main`, the footer
and the "Skip to content" link `inert`. The menu and the phone search both use it, replacing the menu's own scroll lock. The phone search
also makes the rest of the header row `inert`, because its panel covers it; the menu doesn't, because the
bar stays in view above it.

**Rationale**: FR-034 to FR-036. The bar stays because it holds the basket and the way out.

## R19. One Arabic title height

**Decision**: `PageOpening`'s own `h1` gets the Arabic line height (1.3) and the three copies in About,
Contact and Privacy go.

**Rationale**: FR-009. One place, so later pages get it too.

## R20. Paging and other shared pieces

**Decision**: `ListingPagination` gets the boards' 44px squares, which also covers the reviews page.
`ListingSort` shows its "Sort by" label and the board's field. The page numbers' rule doesn't change.
The few-matches panel shows for one to three products when a filter is on; a search alone doesn't
count, because three results are a normal answer to a name.

## R21. Speed

**Decision**: measure the shop and one product page before the first change and after the last, the same
way as 025. The first product photos and the first gallery photo stay the only early images. The product
page's flower information, reviews and suggestions use `skip-offscreen`.

**Rationale**: SC-009, and 025 showed that this keeps the first paint fast on phones.
