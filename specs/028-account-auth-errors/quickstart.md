# Quickstart: checking Account, Login and Error Pages (028)

## Start

```bash
docker compose up -d db
npm run dev            # http://localhost:3000
```

Boards: https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq (the account, login, error and Arabic pages). Use a verified
account with orders in every status, two saved addresses, a few saved products (one sold out), and reviews that are
waiting, published and refused. Email links show in the dev server's console.

## Look at each page once, next to its board

At 390 and 1440 wide, in English: every page in the spec's board table. In Arabic: My orders next to `ArOrders`, then
the others, which mirror the English board. Icons too. Fix what differs; report what stays different on purpose
(plan.md lists the known ones).

## Things to try

| Check | Expected |
|-------|----------|
| Sign up, open the link, log in | Heading changes with each result; "Browse the shop" works |
| Open the same link again; a wrong link | "Already verified"; "Link not valid" with a form for a new one |
| Sign up with an address at `send-fail.test` | "Check your email" with today's error, and focus on the error |
| Log in from checkout, with a wrong password, then the right one | The reason shows first; the email stays; back to checkout |
| Forgot password with a known and an unknown address | The same answer |
| New password: two different ones; then a used link | Error by the field; "Link not valid" with "Request a new link" |
| Google login off (`GOOGLE_LOGIN` unset) | No button and no "or" |
| A slow connection between login pages | The page doesn't jump when it arrives |
| My orders with 1 order, 4 orders, an order of five products, a deleted product | Count is right; three photos; stand-in photo |
| Unpaid card order; one whose payment failed | Second line with the status and "Pay now"; other orders have none |
| Account links at 320 wide, on My reviews | One line; the current link is in view |
| My account: scroll on a desktop | The section list stays and marks the section being read |
| Ten addresses | The limit notice instead of "Add address" |
| Delete the default address; "Set as default" on another | Today's question and notices |
| Google-only account | "Password" with "Set a password" |
| "Log out" on My account | Logged out, home page |
| Wishlist: heart, "Remove", "Move to cart" | The card goes, count and header follow, message in the corner |
| The same with the network failing once | The card comes back with the error |
| Remove the last product | The empty page appears without a reload |
| Reviews: write, "Cancel", edit, delete | Nothing saved on cancel; the question before deleting |
| Photos: a fifth one, a tiny one, remove and undo a sent one | Today's messages; the count follows |
| Stars with arrow keys, in both languages | Fill from the start side; the number is announced |
| `/en/nothing`, `/ar/nothing`, `/nothing.txt` | Same dark design, with and without the header |
| Offline while sending; connection lost while sending | Amber toast; connection page, "My orders" first |
| Long names, a 40-letter address label, Arabic text on the English page | Wraps, keeps its direction |
| Every page from 320 to 1440 wide | No sideways page scrolling |
| Keyboard only, one walk in each language: log in, open an order, add an address, move a wishlist product, write a review, both error page buttons, log out | Every stop shows the focus ring, nothing is skipped or hidden under the header, every control says its name |
| Browser titles and addresses | The same as before |
| JavaScript off: sign up, log in, reset, addresses, wishlist, a review with a photo | All work |
| Staff: orders, reviews, dashboard, forms | Still tidy with the new status labels |

## Tests

After each task: `npm run typecheck`, `npm run lint`, and the related unit files, with the guard tests:

```bash
npx vitest run tests/unit/one-layout-switch.test.ts tests/unit/no-old-brand.test.ts tests/unit/theme-contrast.test.ts tests/unit/messages-parity.test.ts tests/unit/no-physical-direction-classes.test.ts tests/unit/no-direct-formatting.test.ts tests/unit/no-bound-actions.test.ts tests/unit/client-messages.test.ts
```

Before the commit, with `--no-deps`, the specs in `tests/e2e/` whose names start with `account`, `auth`, `google`,
`login`, `logout`, `offline`, `order`, `password`, `resend`, `reviews`, `sign-up` or `wishlist`, and `cart`,
`checkout-access`, `checkout-saved-address`, `payments-a11y`, `shop`, `product`, `card-payments`,
`coupons-checkout`, `delivery-slots`, `ownership`, `rate-limits`, `throttling`, `routing`, `language`, `layout`,
`formatting`, `responsive`, `style-guide`, `brand-board-match`, `admin-access`, `admin-orders`, `admin-payments` and
`admin-dashboard`. Research R15 lists the ones whose lines change.

**Speed (SC-008)**: with a production build, measure `/en/login`, `/en/orders`, `/en/wishlist` and `/en/account` in
Playwright's Chromium at 390x844 (CPU 4x, 1.6 Mbps down, 150 ms delay) before the first change and after the last.
Take the middle of three runs. Largest contentful paint and layout shift must be no worse.

The full suite runs once, before merging.
