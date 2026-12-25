# Data Model: Home Page Depth and Movement (030)

No database change, no migration, no new staff setting, nothing new stored in the browser.

## 1. Shelf flowers (`src/lib/home/shelf-flowers.ts`, fixed in the code)

| Field | Meaning |
|-------|---------|
| `slug` | The product it belongs to; one entry at most per product |
| `place` | `bud`, `wide`, `pot` or `jar`: the one place it fits |
| `picture`, `shadow` | The cut-out and its soft shadow |
| `height`, `dip`, `axis` | Height in the mock's units, how much stands inside the vase, and where the stem is across the picture (from `P` in `mock.js`) |

| Place (in order) | Vase | Products |
|------------------|------|----------|
| `bud` | slim white | coral-garden-rose, flame-tulip, ranunculus-stems |
| `wide` | wide cream | tulip-carnival (featured), sunset-tulips (featured) |
| `pot` | none, its own pot or basket | evergreen-desk-plant, crimson-bloom-basket, zebra-haworthia-pot |
| `jar` | green jar | blush-rose-posy (featured), vintage-rose-garden (featured) |

Desktop: one shelf in this order. Phones: `bud` and `wide` on the first shelf, `pot` and `jar` on the second.

Not on the shelf, as in the mock: keepsake-flower-box, ranunculus-harvest-basket (it stands on the sill as decoration)
and blooming-pincushion-cactus.

## 2. Filling the shelf (`src/lib/home/shelf-places.ts`, pure)

`shelfPlaces(products) -> { place, products[] }[]`

- `products` are rows with `slug`, `position`, `featured` and `inStock`, plus what the tag shows.
- Leaves out products that aren't in §1 or aren't in stock.
- Inside a place: featured first, then by `position`.
- Leaves out places with no product. Keeps the order in §1.

`getShelfProducts()` (`queries.ts`) reads the products whose slug is in §1. It replaces `getFeaturedProducts()`. The stock
count never leaves the server; only `inStock` is used (011).

**One place's state** (screen only): the current product's index. A press moves it by one and starts again after the last.

## 3. New colour tokens

In `:root`, `@theme inline`, `design-tokens.ts` and the style guide's labels, from `mock.css` and `r3.css`.

| Token | Value | Used for |
|-------|-------|----------|
| `shelf-top`, `shelf-front`, `shelf-edge`, `shelf-foot` | `#6A3944`, `#55303A`, `#4A2830`, `#3F2129` | the dark shelf |
| `sill-top`, `sill-front`, `sill-edge`, `sill-foot` | `#DCC6A4`, `#CBB08A`, `#C0A47C`, `#B3966E` | the light sill, and the label stakes |
| `drawing-hall` | `#F6D9A4` | the lit hall behind the drawn door |

Text pairs used: ink on kraft (tags and labels) and paper on pomegranate, both already checked.

## 4. The garden's position (CSS, "Moments" in `src/app/globals.css`)

The share of the way, 0 to 1, is the section's own scroll timeline (research R3; planned as a function, `flowShare`). 0 until the first photo is well in view, 1 before
the last one leaves, smooth at both ends, and it never goes back while the page moves on. Where the photos stand is in
`src/lib/home/moments-flow.ts`.

## 5. A drawn garden's plan (pure, `src/lib/garden/garden-plan.ts`)

`planGarden({ seed, width, height, density, kinds, size, tall }) -> stems[]`, each with kind, place, height, lean, tilt, size and
whether it opens by itself. The same input always gives the same garden.
