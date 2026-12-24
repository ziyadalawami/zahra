# Data model: Admin Pages (029)

No table, column or migration changes, and nothing new is stored. These are the shapes in code that change.

## Numbers in the menu (`AdminCounts`, `src/lib/admin/admin-counts.ts`)

| Field | Meaning |
|-------|---------|
| `pendingOrders` | Orders with status Pending, after overdue unpaid orders are cancelled |
| `reviewsAwaiting` | Reviews awaiting approval (`countAwaiting`, as today) |

## Payment label (`adminPaymentLabel`)

The first row that applies wins:

| Order | Label | Tone |
|-------|-------|------|
| `refundState` is NEEDED | Refund needed | `failed` |
| `refundState` is REFUNDED | Refunded | `neutral` |
| `paymentStatus` is PAID | Paid | `done` |
| `paymentStatus` is FAILED | Failed | `failed` |
| cash on delivery | Cash on delivery | `neutral` |
| anything else | Unpaid | `pending` |

## Label colours

`StatusPill` kinds, from the boards. Order, payment and review statuses that have a badge keep its kind.

| Label | Kind |
|-------|------|
| Coupon: active | `done` |
| Coupon: used up | `pending` |
| Coupon: expired, disabled | `neutral` |
| Customer: staff | `out` |
| Customer: email not verified | `neutral` |
| Delivery: full | `preparing` |
| Product: featured | `done` |
| Stock: out of stock | `preparing` |
| Stock: {n} left | `pending` |
| Photo: main | `done` |
| Photo: hover | `pending` |

## Order history (`orderHistory`)

One list, oldest first. When two times are equal, the order of this table counts.

| Entry | When | Who |
|-------|------|-----|
| Placed | `placedAt` | by the customer |
| Paid by card | `paidAt`; card orders only, and only when set | nobody |
| {from} → {to} | `changedAt` | a staff member, the customer, automatically, or a removed account, as today |

## Greeting (`greetingFor`)

| Store time | Greeting |
|------------|----------|
| 5:00 to 11:59 | morning |
| 12:00 to 16:59 | afternoon |
| 17:00 to 4:59 | evening |

## Changed reads

| Read | Change |
|------|--------|
| `readTopProducts` | Adds `photo` and `category`; both null for a deleted product |
| `readStockAlerts` | Adds `photo` |
| `listAdminCategories` | Adds `photo`: first photo of the first product in shop order, or null |
| `listAdminOccasions` | Adds the description in both languages; `productCount` goes |
| `listForAdmin` (reviews) | Adds `mentionsTerm`: the word found in the full text, or null |
| the order list, product list, customers, coupons | No change |

## Stock label in the product list

| Stock | Shows |
|-------|-------|
| 0 | "Out of stock", coloured |
| 1 to 5 | "{n} left", coloured |
| 6 or more | the number |
