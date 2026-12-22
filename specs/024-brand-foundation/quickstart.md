# Quickstart: checking Brand Foundation (024)

How to check each group against its boards (FR-004, FR-030). Values are in
[contracts/pieces.md](contracts/pieces.md); differences go in [differences.md](differences.md).

## Before you start

```bash
docker compose up -d db
npm run dev            # http://localhost:3000
```

The canvas: https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq. The boards to compare with are listed in
the spec's table "Where each piece is drawn on the canvas".

## At each of the four stops

1. **Fast checks** (as `CLAUDE.md` says): `npm run typecheck`, `npm run lint`, and the unit tests the
   group touched, always including `theme-contrast`, `no-old-brand`, `one-layout-switch`,
   `no-physical-direction-classes`, `no-direct-formatting`, `no-bound-actions`, and `messages-parity`
   when messages changed.
2. **Measurement test** for the group:
   `npx playwright test tests/e2e/brand-board-match.spec.ts --no-deps -g "<group name>"`.
   It opens `/en/style-guide`, `/ar/style-guide` and one real page per piece at 390 and 1440 wide and
   compares computed styles with the value table. Expected: all pass; any accepted difference is
   marked with its D-number in the table.
3. **Side-by-side pictures**: open the board in the canvas and the same piece on the dev server at
   **390, 768, 1023, 1024 and 1440** wide, in **English and Arabic**. Expected:
   - 390 to 1023: the phone layout, nothing overflowing, overlapping or cut off.
   - 1024 and 1440: the desktop layout.
   - The same sizes, weights, colours, spacing, corners and borders as the board.
4. **Write down** every difference found in [differences.md](differences.md) (never fix or keep one
   without a row), then **stop** and ask the owner to check the group on the dev server.

## What each group shows

| Group | Where to look | Board |
|-------|---------------|-------|
| 1. Colours, type, buttons, links | `/style-guide` (palette, type, buttons, icon buttons, badge, links, focus) | `ShopShop`, `DecidedLinks` |
| 2. Logo, header, footer | every page; hover the logo; add to the cart for the badge; Tab through the header | `ShopShop` / `ShopShopPhone`, `Final` (footer) |
| 3. Opening, tag, card | `/shop`, `/shop/bouquets`, `/occasions/graduation`, `/cart`, `/account`, `/privacy`; a sold-out product | `ShopShop`, `ShopCategory`, `ShopOccasion`, `CheckoutCart`, `AccountAccount`, `StoryPrivacy` |
| 4. Emails, previews, style guide | place a test order (`EMAIL_TRANSPORT=log` prints it; open the HTML), the tab icon, `/en/style-guide` and `/ar/style-guide` in full | `EmailOrder`, `EmailOrderAr` |

## Extra checks before the feature ends

- **Reduced motion**: turn it on in the browser's rendering settings; nothing moves, changes only fade.
- **Keyboard only**: Tab through the header, a product list and the style guide; the ring is always
  visible (rose on light, gold on dark).
- **Touch**: in the browser's phone mode, tap links and cards; no hover state stays stuck.
- **320px**: no sideways scroll on any page.
- **No JavaScript**: the header, links, buttons and cards look right; only the logo stops opening.
- **Old pages**: home, product, checkout, account, admin, 404 still work and show only the new
  colours, corners and logo (`no-old-brand` passes).
- **E2E specs that touch the change** (before the implementation commit, `--no-deps`): the
  measurement spec, `cart`, `shop`, `occasions`, `product`, `search`, `wishlist`, `stock-availability`,
  `offline-forms`, `order-emails`, `routing`, `style-guide` (the exact list is in `tasks.md`).
