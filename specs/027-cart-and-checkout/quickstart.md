# Quickstart: checking Cart and Checkout (027)

## Start

```bash
docker compose up -d db
npm run dev            # http://localhost:3000
```

Boards: https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq (the checkout and Arabic pages). Use a verified
account with two saved addresses, one of them the default, and a coupon made in admin.

## Look at each page once, next to its board

At 390 and 1440 wide: `/en/cart` with three products, `/en/cart` empty, `/en/checkout`,
`/en/checkout/review`, the order page just after placing, `/ar/cart` and `/ar/checkout`. Then the Arabic
review and order pages, which have no board. Fix what differs; report what stays different on purpose
(plan.md lists the known ones).

## Things to try

| Check | Expected |
|-------|----------|
| Change a quantity; remove a line; remove the last one | Totals and counts follow; the empty cart appears without a reload |
| Lower a product's stock in admin, reload the cart | The line warns and offers the fix; "Checkout" is off |
| Cart with many products on a low desktop window | The tag's button can always be reached |
| First checkout, no draft: type a name, apply a coupon | The name stays, the page stays, the total drops |
| Then press "Continue to summary" | The review step has the same code and total |
| Wrong code; then remove a code | The reason shows by the field; nothing typed is lost |
| Turn the coupon off in admin, then continue (no draft) | Details saved, the reason shows, "Continue" then works without it |
| Eleven wrong codes, some on each step | The eleventh says how long to wait |
| Press Enter in the name field; in the coupon field | Continues; applies the code |
| Choose a saved address, then "A new address" | Address fields hide, then show empty |
| A saved address whose street is refused | The fields open, with the error and focus on it |
| Choose a time, then a day it can't take | The time clears and the page says so |
| Calendar with the keyboard, in both languages | Arrows move by day, the right way in Arabic; full days are announced |
| Calendar at 320 and 1024 wide | Days are at least 44px; no sideways scrolling |
| Review: switch between card and cash | Button, line under it and cash box follow |
| Cash without ticking the box | The reason shows above the button, with focus |
| Change a price in admin before placing | No order; the page says what changed |
| Coupon that brings the total to 0 | Only cash, today's explanation, no test-mode note |
| Pay by card; cancel on the payment page; try again; switch to cash | Today's messages and actions |
| Order pages: pending, preparing, on the way, delivered, cancelled | Right heading, status, progress and actions |
| Cancel a just-placed order, then open its `?placed=1` address | No thanks; it shows as cancelled |
| Long names, a ten-line gift message, Arabic text on the English page | Wraps, keeps its lines and direction |
| 320 to 1440 wide, every page | No sideways page scrolling |
| JavaScript off, cart to placed order, with a coupon on step 1 | Works, and typed text stays |
| Offline, then press a button | The amber toast; nothing is lost |
| Account, log in and staff forms | Still tidy with the taller fields |

## Tests

After each task: `npm run typecheck`, `npm run lint`, and the related unit files, with the guard tests:

```bash
npx vitest run tests/unit/one-layout-switch.test.ts tests/unit/no-old-brand.test.ts tests/unit/theme-contrast.test.ts tests/unit/messages-parity.test.ts tests/unit/no-physical-direction-classes.test.ts tests/unit/no-direct-formatting.test.ts tests/unit/no-bound-actions.test.ts tests/unit/client-messages.test.ts
```

Before the commit, with `--no-deps`, the specs in `tests/e2e/` whose names start with `cart`, `checkout`,
`coupons`, `delivery`, `order` or `payments`, and `slot-capacity`, `card-payments`, `stock-orders`,
`account-addresses`, `account-no-js`, `admin-orders`, `admin-delivery`, `admin-payments`, `offline-forms`, `tampering`, `input-checks`,
`layout`, `responsive`, `style-guide`, `brand-board-match` and `wishlist`.

**Speed (SC-008)**: with a production build, measure `/en/cart` and `/en/checkout` in Playwright's Chromium
at 390x844 (CPU 4x, 1.6 Mbps down, 150 ms delay) before the first change and after the last. Take the
middle of three runs. Largest contentful paint and layout shift must be no worse.

The full suite runs once, before merging.
