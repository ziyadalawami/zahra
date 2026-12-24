# Data Model: Shop and Product Pages (026)

No table, column or migration changes. Everything below is worked out from what is stored, or kept in
the shopper's browser.

## 1. Listing pages

`loadListing` returns what it does today, plus:

| Field | Type | Meaning |
|-------|------|---------|
| `categoryCounts` | `{ all: number; bySlug: Record<string, number> }` | Products each tab leads to, matching the current search and filters |
| `occasionCounts` | `Record<OccasionSlug, number>` | Products of this category each occasion would bring (research R3) |
| `showSameDayTile` | `boolean` | Research R7; false while every delivery slot is off |

`facets` still holds only the products of the open category or occasion.

**Rules**

- A tab's number equals the total on the page it opens with the same filters.
- `occasionCounts` ignores the chosen occasions but not the search, colours or prices.
- Counts include sold-out products, because the lists do.
- The few-matches panel shows when `countActive(query) > 0` and `window.total` is 1 to 3.

## 2. Search

| Type | Fields |
|------|--------|
| `SearchAnswer` | `total: number`, `products: SearchHit[]` (0 to 5) |
| `SearchHit` | `slug`, `name`, `categoryName`, `price` (formatted text), `inStock`, `image: { path }`, `match: { start, end } \| null` |

**Panel states**: `idle` (fewer than two letters), `loading`, `ready` (with or without products), `failed`.
Any change to the text cancels the request. Only an answer for the current text is shown.

**Constants**: `SEARCH_MIN_LENGTH = 2` (counted after normalizing), `SEARCH_MAX_LENGTH = 100` (today's),
`SEARCH_PREVIEW_SIZE = 5`, wait of 200 ms.

## 3. Recent searches (browser only)

`localStorage["zahra-recent-searches"]`: a JSON list of texts, newest first.

- 5 texts at most, each 1 to 100 letters after trimming.
- The same text (compared with `normalizeSearchText`) appears once; searching it again moves it first.
- Anything that isn't a list of texts is read as an empty list.
- Never sent to the store by itself. Choosing one opens `/shop?q=…`, like typing it.

## 4. Product page

`getProductBySlug` also reads the product's occasions (slug and names, in occasion order).
`ProductDetailView` gains `occasions: { slug, name }[]`.

"You may also like" is a list of 0 to 4 `ProductCardView`, picked by `relatedProducts` (research R15) from
the catalog rows.

## 5. Reviews page

`getReviewPage` also returns `spread: RatingSpread`, five rows from 5 stars to 1:

| Field | Meaning |
|-------|---------|
| `stars` | 5, 4, 3, 2, 1 |
| `count` | Published reviews with that rating, 0 when none |
| `share` | `count / total`, for the bar's width; 0 when there are no reviews |

The five counts add up to the total shown.

## 6. Colour tokens

No new brand colour is expected: the boards' sage, blush, kraft-light and photo ground are the existing
`accent`, `secondary`, `kraft-light` and `photo-ground`. The sheet's shade is a darker, stronger one than
today's; it is made from `studio-dark` with opacity. New text and ground pairs (tab numbers on
pomegranate, dates on kraft-light) go into `theme-contrast.test.ts`.
