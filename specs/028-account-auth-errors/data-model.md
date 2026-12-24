# Data model: Account, Login and Error Pages (028)

No table, column or migration changes, and nothing new is stored. These are the shapes in code that do change.

## Order in the list (`OrderListItem`, `src/lib/checkout/localize-order.ts`)

| Field | Change |
|-------|--------|
| `photos` | New: `(string \| null)[]`, one path for each of the first three items in the order's own sequence. Null when the product was deleted or has no photo; the page shows the stand-in |
| `slot`, `discount` | Gone. They stay on the order page (FR-017) |
| the rest | As today: number, status, total, currency, dates, payment |

`listOrders` selects `items` (by `position`, at most 3) with the product's first photo path, and stops selecting the
slot and coupon columns. An order always has at least one item, so `photos` is never empty.

## Second line of an order row

| Order | Second line |
|-------|-------------|
| `canRetryPayment` is true (pending, by card, unpaid or failed, time left) | Payment status and "Pay now" |
| Anything else | None |

## Saved product

`WishlistItemView` and `localizeWishlistItem` are removed. `readWishlist` selects the shop card's fields and
`localizeProductCard` gives a `ProductCardView`. It needs at least one photo, which the admin panel already requires.

## Product ready to review

| Field | Meaning |
|-------|---------|
| product fields | As today |
| `deliveredAt` | New: when the order was last marked delivered, from `order_status_changes`; null without a record |

A product in several delivered orders shows once, with the newest order's date, as today's sequence gives it.

## Heading of an auth page

| Page | State | Heading | Card |
|------|-------|---------|------|
| `/login` | always | Welcome back | Form |
| `/signup` | form, or refused | Create an account | Form |
| | sent | Check your email | Drawing, resend |
| | account made, email not sent | Check your email | Error, resend |
| `/forgot-password` | form | Forgot your password? | Form |
| | sent | Check your email | Drawing |
| `/reset-password/{token}` | link works | Choose a new password | Form |
| | changed | Password changed | Tick |
| | link doesn't work, on opening or on sending | Link not valid | Way to a new link |
| `/verify-email/{token}` | verified, already verified | Your email is verified, Already verified | Tick |
| | expired, wrong | Link expired, Link not valid | Form for a new link |

## Design tokens (`design-tokens.ts`, `globals.css`)

`sky` `#E3E8F0`, `sky-foreground` `#34455E`, `sage` `#DCE5D3`, `stone` `#ECE6E4`, `field-off` `#F4EFEA`, with their
text pairs in `CONTRAST_PAIRS` at 4.5 to 1.
