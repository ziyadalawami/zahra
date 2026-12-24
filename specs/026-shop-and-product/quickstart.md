# Quickstart: checking Shop and Product Pages (026)

## Start

```bash
docker compose up -d db
npm run dev            # http://localhost:3000
```

Boards: https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq (the shop, product and Arabic pages).

## Look at each page once, next to its board

At 390 and 1440 wide: `/en/shop`, `/en/shop/bouquets?occasion=graduation&color=pink&min=40`,
`/en/occasions`, `/en/occasions/graduation`, `/en/products/tulip-carnival`, its `/reviews`, `/ar/shop` and
`/ar/products/tulip-carnival`. On a phone also the filter sheet, search and menu. Fix what differs; report
what stays different on purpose (plan.md lists the known ones).

## Things to try

| Check | Expected |
|-------|----------|
| Turn on a filter, then open each tab | The tab's number was the number of products there |
| Filters on the desktop shop | The sheet comes from the side; nothing changes until "Show N products" |
| Close the sheet with Escape | The choices are dropped; focus is back on "Filters" |
| Desktop category, short window | The filter sheet scrolls inside itself; its buttons stay in view |
| First page of the shop, then sort or filter | The same-day tile is there, then gone |
| Turn every delivery slot off in admin, then on again | The tile goes, then comes back |
| Tile button | About opens at the delivery times |
| Type "tul", then change it quickly | Only results for the last text; "See all results" lists the same first products |
| Arabic: type a name without its marks | It is found, and the right letters are marked |
| Search twice, reopen, "Clear" | Recent searches show newest first, then go |
| Search with the network off, then Enter | The panel says so; the offline notice stays in view above it |
| Product at 800 wide with a mouse | Arrows change the photo; on a phone there are none |
| Phone search open, press Tab to the end | Focus never lands on the hidden header, page or footer |
| Product with one photo; sold out; no reviews | No bars or small photos; can't be added, heart works; "No reviews yet" |
| Arabic product | "قبل ساعتين" |
| End of a product | Up to four others, never itself |
| Menu as guest, customer, staff, on a 320 x 568 screen | Right links; everything can be reached |
| 320 wide, every page | No sideways page scrolling |
| JavaScript off | Filter, sort, search, change photo and add to the basket |
| Reduced motion | Sheet, menu and search fade or appear; nothing slides |

## Tests

After each task: `npm run typecheck`, `npm run lint`, and the related unit files, with the guard tests:

```bash
npx vitest run tests/unit/one-layout-switch.test.ts tests/unit/no-old-brand.test.ts tests/unit/theme-contrast.test.ts tests/unit/messages-parity.test.ts tests/unit/no-physical-direction-classes.test.ts tests/unit/no-direct-formatting.test.ts tests/unit/no-bound-actions.test.ts tests/unit/client-messages.test.ts
```

Before the commit, with `--no-deps`: `shop`, `filters`, `search`, `shop-sort`, `shop-pagination`,
`occasions`, `product`, `product-gallery`, `reviews`, `reviews-moderation`, `responsive`, `layout`,
`wishlist`, `cart`, `language`, `login`, `logout`, `offline-forms`, `photo-zoom`, `story-pages`,
`style-guide`, `brand-board-match`, `home`, `stock-availability`, `google-login`,
`wishlist-no-js` and `reviews-no-js` (all in `tests/e2e/`).

**Speed (SC-009)**: with a production build, measure `/en/shop` and `/en/products/tulip-carnival` in
Playwright's Chromium at 390x844 (CPU 4x, 1.6 Mbps down, 150 ms delay) before the first change and after
the last. Take the middle of three runs. Largest contentful paint and layout shift must be no worse.

**Search (SC-003)**: on the same slow connection, results show within one second of the last letter.

The full suite runs once, before merging.
