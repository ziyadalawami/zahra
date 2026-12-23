# Contract: board sections and components (028)

Sizes, colours and spacing come from the boards in [boards/](boards/). This file says which component each
section becomes, how it behaves, and the `data-slot` the tests use. "Kept" slots don't change.

## Shared

| Piece | Component | Behaviour | `data-slot` |
|-------|-----------|-----------|-------------|
| Account links (`.qt`) | `account/account-nav.tsx`, new | Research R2 | `opening-tabs`, `account-nav` |
| Status (`.st`) | `ui/status-pill.tsx`, new, inside the three badges | Research R3 | `order-status`, `payment-status`, `review-status` (kept) |
| Empty page (`.empty`) | `empty-state.tsx` | One design left | kept |
| Notice (`.note`) | `ui/alert.tsx` | From 027 | kept |
| Heading, line, account links | `AccountShell` with `PageOpening` | On all four pages, empty or not | `page-opening` (kept) |

## My account: `AccountAccount`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Section list (`.sec-nav`) | `AccountSectionNav` | From `lg`; stays in view; marks the section being read | `account-sections` |
| Personal details | `AccountSection`, `ProfileForm` | Email as plain text in a switched-off field's look | kept |
| Saved addresses | `AccountSection`, `SavedAddressList`, `SavedAddressCard` | "Add address" beside the heading, or the limit notice in its place under it. Card: name, "Default", recipient, phone, address, notes, actions | `saved-address`, `address-limit`, `delete-confirm` (kept) |
| Password | `AccountSection`, `ChangePasswordForm` or `SetPasswordLinkForm` | Explanation and "Forgot your password?" stay | `set-password-link` (kept) |
| Log out | `account/account-log-out.tsx`, new | Research R5 | `account-log-out` |

Section ids stay `details`, `addresses`, `password`; new: `logout`. Links to them stop clear of the header.

## Add and edit an address: `AccountAddress`

| Board section | Component | Behaviour |
|---------------|-----------|-----------|
| Opening | `AddressPageShell` with `PageOpening` | Crumbs: My account / this page |
| Form | `SavedAddressForm` in a panel | Research R6. "Save address", then "Cancel" to `/account#addresses` |

## My orders: `AccountOrders`, `ArOrders`, `AccountOrdersEmpty`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Row (`.ord`) | `OrderList` | One link: photos, number, dates, status, total, chevron. The number runs left to right | `order-list`, `order-card` (kept) |
| Photos (`.stack`) | `orders/order-photos.tsx`, new | Research R7 | `order-photos` |
| not drawn | in `OrderList` | Payment status and "Pay now", a second line in the panel | `order-card-payment`, `order-pay-now` (kept) |
| Count | in the page | FR-018 | `order-count` |
| Empty | `OrdersEmpty` | Shop, then occasions | `orders-empty` (kept) |

Hover shows on the border, as today; the board's lift waits for the animation round.

## My wishlist: `AccountWishlist`, `AccountWishlistEmpty`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Count | the opening's line | Follows the list | `wishlist-count` (kept) |
| Notice | `WishlistPageNotice` | Only without JavaScript, as today; otherwise the message in the corner | kept |
| Card | `WishlistItemRow`, `ProductCard`, `wishlist-item-actions` | Research R8 | `wishlist-item`, `wishlist-move`, `wishlist-remove` (kept) |
| Empty | `WishlistEmpty` | To the shop | `wishlist-empty` (kept) |

## My reviews: `AccountReviews`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Notice | `AccountStatus` | Above both lists, across the page | kept |
| Ready to review | `ReadyToReviewList` | Photo, name, delivered date, "Write a review" | `ready-to-review-list` (kept) |
| Your reviews | `MyReviewsList` | Research R10. The delete question opens inside its row | `my-reviews-list`, `delete-review-confirm` (kept) |

An empty list shows today's sentence in its column. On a phone, "Ready to review" comes first.

## Write or edit a review: `AccountWriteReview`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Opening | `PageOpening` with `beside`, `besideCrumbs` | Crumbs: My reviews / this page | `page-opening` |
| Stars (`.star-pick`) | `RatingInput` | Research R11 | `rating-input`, `rating-star` (kept) |
| Words | in `ReviewForm` | Hint and count on one line; both wrap | |
| Photos (`.drop`) | `ReviewPhotoPicker` | Research R11 | `review-photo-picker` (kept) |
| Buttons | in `ReviewForm` | "Send review" with an arrow, or "Save changes"; "Cancel" to My reviews | `review-form` (kept) |
| Editing, not drawn | in the page | Status and reason above, `DeleteReviewForm` under the panel | `review-current-status` (kept) |
| Not possible, not drawn | in the page | Same opening, today's words, "Back to {product}" | |

## Login pages: `AuthLogin`, `AuthSignup`, `AuthForgot`, `AuthReset`, `AuthCheckEmail`, `AuthVerified`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Opening (`.ac-op`) and card (`.ac-card`) | `auth/auth-frame.tsx`, new | Research R12 | `auth-opening`, `auth-card` |
| Why you're here, Google messages | `Alert`, `FormAlert` | First in the card | `login-reason` (kept) |
| Google (`.gbtn`, `.or`) | `GoogleLoginSection` | 52px button, "or" line; not there when Google login is off | `google-login`, `auth-divider` (kept) |
| Fields | `FormField`, `PasswordField` | Today's checks and messages | |
| Envelope | `auth/letter-drawing.tsx`, new | Decoration | `letter-drawing` |
| Tick | in `AuthFrame`'s children | Decoration | |

States and headings: [data-model.md](../data-model.md).

## Error pages: `ErrorsNotFound`, `ErrorsConnection`

| Page | Mark | Buttons, in this sequence | Component |
|------|------|---------------------------|-----------|
| 404 with a language | Arch, "Error 404" | Go to the shop, Back to home | `error-scene.tsx`, new, in `[locale]/not-found.tsx` |
| Connection | Ringed `WifiOff` | My orders, Try again | in `[locale]/error.tsx` |
| Fault in the store | Ringed `CircleAlert` | Try again, Back to home | in `[locale]/error.tsx` |
| Address without a language | Arch, "Error 404" | Go to the shop, Back to home, in English | in `app/not-found.tsx` |
| Site can't load | Ringed `CircleAlert` | Try again, Back to home | in `app/global-error.tsx` |

`data-slot="error-scene"`. The three error pages keep `role="alert"`; the 404 has none, as today. With a header it
fills at least the board's height; without one, the whole window.
