# Data model: Cart and Checkout (027)

No table, column or migration changes. These are the shapes in code that do.

## Cart line (`CartLineView`, `src/lib/cart/localize-cart.ts`)

One new field: `categoryName: string`, the product's category in the page's language. `readCartRows` selects
the category's `nameEn` and `nameAr`. There is no fallback to the other language.

## Answer of the first step (`CheckoutActionState`)

`saveCheckoutDetailsAction` can now also answer a coupon button.

| Field | Meaning |
|-------|---------|
| `status` | `idle`, `error`, and new: `coupon` |
| `nonce` | New for every answer, so the form remounts |
| `values` | Everything typed, given back on every answer; an unticked box or a time not chosen comes back as empty, never as the saved value |
| `fieldErrors`, `formError` | As today |
| `coupon` | What the tag shows now: see below. Absent means "as the page loaded" |

**`coupon`**

| Field | Meaning |
|-------|---------|
| `applied` | `{ code, amountMinor }` or null |
| `carried` | True when no draft exists yet, so the code travels in the form (research R8) |
| `totals` | From `orderTotals` on the server |
| `notice` | `applied`, `replaced`, `removed` or null |
| `refusal` | The typed code, reason, and today's extras (minimum, shortfall, wait), or null |

**Form fields added**: `intent` (`continue`, `applyCoupon`, `removeCoupon`; anything else counts as
`continue`), `code` (typed) and `carriedCode` (hidden). All are checked with Zod. Amounts are never read
from the form.

## Where the coupon is

| Moment | Draft exists | No draft yet |
|--------|--------------|--------------|
| Applied on step 1 | Saved on the draft | In the form only |
| Removed on step 1 | Cleared on the draft | Gone from the form |
| "Continue", still valid | Already there | Checked again, saved with the draft |
| "Continue", not valid any more | Review step says why, as today | Details saved, stays on step 1 with the reason |
| Attempt limit used up on other codes | Stays on the draft | Dropped, with the reason |
| Leaves without continuing | Stays on the draft | Gone, with everything typed |

## Coupon attempt (`attemptCoupon`, server only)

- **Takes**: customer, device, typed code, subtotal, time.
- **Gives**: the coupon and its discount, or one of today's reasons: `format`, `invalid`, `expired`,
  `usedUp`, `alreadyUsed`, `belowMinimum`, `tooManyAttempts`.
- **Order**: shape of the code, attempt limit, evaluation. Only a refusal by evaluation counts as a failure.

## Order opening (`orderOpening`, pure)

- **Takes**: `placed`, the payment notice, whether it is paid, the order's status.
- **Gives**: `placed` or `later` (research R13).

## States of the first step

| State | Address fields | Save to my addresses |
|-------|----------------|----------------------|
| No saved addresses | Shown | Shown |
| Saved address chosen | Hidden, still sent | Hidden |
| "A new address" chosen | Shown, cleared | Shown |
| Saved address chosen, an address field refused | Shown, with the error | Hidden |
| Back from the review step with an edited name or phone | Shown and filled in, as "A new address" (research R9) | Shown |
| No JavaScript | Always shown | As the page was loaded |
