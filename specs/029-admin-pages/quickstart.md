# Quickstart: checking the Admin Pages (029)

## Start

```bash
docker compose up -d db
npm run dev                              # http://localhost:3000
npm run admin:grant -- you@example.com   # once, for a verified account
```

Boards: https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq (the admin pages). Use a store with orders in every status, one
paid order that was cancelled, products with 0, 3 and 20 in stock, a review with photos and one without, and a coupon in
each status.

## Look at each page once, next to its board

At 390 and 1440 wide, in English: all 14 boards. In Arabic, the same pages mirrored. Icons too. Fix what differs; report
what stays different on purpose (plan.md lists the known ones).

## Things to try

| Check | Expected |
|-------|----------|
| Any admin address as a guest, and as a customer | Login page with the note; the home page. No frame, name or number |
| `/en/admin/orders/AAAA-AAAA`, and `/en/admin/nothing` | "Page not found" without the shop's header; with it |
| All nine sections from the menu, phone and desktop | One press each; the current one is marked and in view |
| An order's page | "Orders" stays marked; "All orders" on top |
| Approve the last waiting review, then open another page | The number beside "Reviews" is gone |
| A low window (1280x500) | The side menu scrolls to "Log out" |
| Language link on a filtered list; "Log out" | Same page and filters; logged out |
| Dashboard with nothing waiting | No attention strip |
| Dashboard: each period, a custom range, a wrong range, 30 days | Figures follow; today's errors; the chart stays readable |
| Orders: a status, then a date, then page 2, then another status | The date stays; back to page 1 |
| "More filters" with nothing in use; with a coupon | Closed; open. "Clear these filters" keeps the status |
| A wrong order number | Today's message by the field |
| Orders: cash, paid, failed, unpaid, refund needed, refunded | One label each, per data-model.md |
| On a phone, from the dashboard: open a pending order and move it to "Preparing" | Under 1 minute (SC-002) |
| Change a status with and without the email; cancel the question; two windows at once | Today's words and results |
| A failed card order that was paid on the second try | Attempts, reference and "Paid by card" in the history |
| Products: add, change stock by +5 and -3, save with mistakes | Errors by the fields; typed text and photos stay |
| Photos: add, move, main, hover, remove, a tiny file | As today; focus stays on the photo |
| "Cancel" and "Delete product" in the form | Nothing saved; the question first, with the note about carts and past orders |
| Reviews: publish with an undecided photo, reject without a reason | Today's messages |
| A review that mentions a religious holiday late in a long text | Warning in the list and on its page |
| Delivery: a full slot, a slot that is off, overlapping times | "Full" and "Off"; the error by the field |
| Coupons: switch type, save, use it, open it again | Only that type's fields; code and type locked |
| Customers: search, sort, page 2, a customer with many orders | Search stays with the sort |
| A category with no products | Empty photo ground |
| Long names, emails and codes; Arabic text on the English page | Wraps, keeps its direction |
| Every page from 320 to 1440 wide | No sideways page scrolling |
| Keyboard only: menu, filter orders, change a status, reorder a photo, publish a review | Focus ring at every stop, every control has a name |
| JavaScript off: change a status, save a product, approve a review, save delivery and a coupon, "More filters" | All work |
| Offline while saving | Amber message; the notice at the top; typed text stays |
| Shop, cart, account and login pages | Header, footer and labels as before |

## Tests

After each task: `npm run typecheck`, `npm run lint`, and the related unit files, with the guard tests:

```bash
npx vitest run tests/unit/admin-entries.test.ts tests/unit/one-layout-switch.test.ts tests/unit/no-old-brand.test.ts tests/unit/theme-contrast.test.ts tests/unit/messages-parity.test.ts tests/unit/no-physical-direction-classes.test.ts tests/unit/no-direct-formatting.test.ts tests/unit/no-bound-actions.test.ts tests/unit/client-messages.test.ts
```

Before the commit, with `--no-deps`, the specs in `tests/e2e/` whose names start with `admin`, `coupons`, `offline` or
`reviews`, and `delivery-fee`, `delivery-slots`, `slot-capacity`, `stock-availability`, `stock-orders`, `order-cancel`, `order-cancel-race`, `order-emails`,
`order-tracking`, `card-payments`, `payments-a11y`, `formatting`, `style-guide`, `layout`, `routing`, `language`,
`logout`, `responsive`, `home`, `shop`, `shop-pagination`, `http-security` and `brand-board-match`. Research R15 lists the ones whose
lines change.

**Speed (SC-009)**: with a production build, measure `/en/admin`, `/en/admin/orders`, `/en/admin/products` and one
product's page as staff in Playwright's Chromium at 390x844 (CPU 4x, 1.6 Mbps down, 150 ms delay) before the first change
and after the last. Take the middle of three runs. Largest contentful paint and layout shift must be no worse.

The full suite runs once, before merging.
