# Contract: board sections and components (026)

Sizes, colours and spacing come from the boards in [boards/](boards/). This file says which component each
section becomes, how it behaves, and the `data-slot` the tests use. "Kept" slots don't change.

## Shared

| Piece | Component | Behaviour |
|-------|-----------|-----------|
| Path (`.crumb`) | `layout/page-crumbs.tsx`, taken out of `PageOpening` | Dark and paper versions; `page-crumbs` (kept) |
| Page numbers | `catalog/listing-pagination.tsx` | 44px squares, named arrows, today's gap rule |
| Sort | `catalog/listing-sort.tsx` | Label shown; button only without JavaScript |
| Chip (`.chip`) | `ui/chip.tsx` | A link or a checkbox label, 40px drawn with a 44px tap area; used by filters, product and search |

## Shop and category: `ShopShop`, `ShopCategory`, `ArShop`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Opening | `PageOpening` with crumbs on a category | Heading, lead, tabs | `page-opening` (kept) |
| Tabs | `CategoryNav look="tabs"` (replaces `editorial`) | Numbers from `categoryCounts`; links keep filters, search and sort | `category-tabs`, `tab-count` |
| Toolbar | in `shop-view.tsx` | Shop: Filters button at every width. Category: button below `lg` only | `shop-toolbar` (kept) |
| Side column | `ShopFilters mode="instant"` | Category from `lg`; sticky, own scroll | `shop-filters` |
| Filter sheet | `catalog/filter-sheet.tsx` (was `mobile-filters.tsx`) | Research R5, R6 | `sheet-content` (kept) |
| Applied filters | `ActiveFilters` | Remove one, or clear all; the sort stays | kept |
| Grid | `ProductGrid` with `columns` 3 or 4 | Two on phones; same card, hover and entrance | `product-grid` (kept) |
| Same-day tile | `catalog/same-day-tile.tsx` | After the sixth product; not while every slot is off (research R7) | `same-day-tile` |
| Few matches | `catalog/few-matches.tsx` | One to three products with a filter on | `few-matches` |
| No products | in `shop-view.tsx` | Today's words and "Clear all" | kept |

## Occasions: `ShopOccasions`, `ShopOccasion`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| All occasions | `OccasionGrid`, `OccasionTile` | Whole tile is one link; description from `lg`; "Coming soon" at 0 | `occasion-tile` (kept) |
| Close | `occasions/occasions-close.tsx` | Button to the shop | `occasions-close` |
| One occasion's opening | `PageOpening` with `media` | Crumbs, heading, description, count, `ArchWindow` | `page-opening` |
| Products | toolbar, `ProductGrid`, paging | Count and sort | `occasion-toolbar` (kept) |
| Other occasions | `occasions/other-occasions.tsx` | Seven links with 56 x 70 photos | `other-occasions` |
| No products | in the page | Words, link to the shop, then the other occasions | `occasion-empty` (kept) |

## Product: `ShopProduct`, `ArProduct`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Path | `PageCrumbs` on paper | Category link carries the photo back to its card | `page-crumbs` |
| Photos | `ProductGallery` | Research R13; one photo: no bars, small photos or arrows | `product-gallery*` (kept), `product-gallery-dots` |
| Category, name, tag, rating | in the page | Rating or "No reviews yet" links to `#reviews` | `rating-summary` (kept) |
| Buying row | `AddToCartForm`, `WishlistHeartForm variant="page"` | Research R14 | `add-to-cart` (kept) |
| Delivery facts | `ProductDeliveryFacts` | Three rows with icons | kept |
| "For" | `catalog/product-occasions.tsx` | Links to occasions; left out when there are none | `product-occasions` |
| Flower info | `FlowerInfo` | Three cards and numbered care steps | `flower-info` (kept) |
| Reviews | `ProductReviews` | Average or none, invitation, newest ten, link to all when there are more | kept |
| You may also like | `catalog/related-products.tsx` | Dark ground; up to four cards; left out when empty | `related-products` |

## All reviews: `ShopReviewsAll`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Opening | `PageOpening` with the product's photo | Four-step path | `page-opening` |
| Summary | `reviews/rating-spread.tsx` | Average, five rows; each row is read as "5 stars: 12 reviews"; holds `ReviewPrompt` | `rating-spread` |
| List | `ReviewCard look="panel"`, paging | Newest first; photos open large as today | `review-card` (kept) |

## Search: `ShopSearch`

| Part | Component | Behaviour | `data-slot` |
|------|-----------|-----------|-------------|
| Panel | `layout/header-search-toggle.tsx` | Research R10. Escape or X closes and focus returns; choosing anything closes it | `search-toggle`, `search-panel` (kept) |
| Field | `layout/search-box.tsx` | GET form to the shop | kept |
| Results | `layout/search-results.tsx` | Status line, up to five links, "See all results" | `search-results` |
| Recent | `layout/recent-searches.tsx` | Links and "Clear"; hidden when empty | `recent-searches` |
| Occasions | in the header's server part | All eight as chips | `search-occasions` |

Tab moves through the results as ordinary links; no arrow-key list is added.

## Phone menu: `ShopMenu`

| Part | Component | Behaviour | `data-slot` |
|------|-----------|-----------|-------------|
| Panel | `layout/mobile-menu.tsx` | Fills the screen under the bar; scrolls when tall | `mobile-menu-panel` (kept) |
| Main pages | `NavLink tone="menu"` | 64px rows; open page marked | |
| Account | `HeaderAccount variant="panel"` | Guest: Log in, back to the same page. Customer: four links, Log out; staff: Admin | kept |
| Foot | in `site-header.tsx` | Area, hours, language | `menu-foot` |

## Removed

`OccasionHeader`; the `editorial` look; `mobile-filters.tsx` (renamed); the occasion page's tabs; the product page's back link; the three copies of the Arabic title height; the
menu's shade; and every message, CSS block and style guide sample that only these used. Component names
go into `no-old-brand.test.ts`.
