# Research: Account, Login and Error Pages (028)

Decisions made before building. R1 to R4 are shared, the rest follow the pages. "Today" means the code on
`redesign` at `2742333`.

## R1. What the pages are built from

**Decision**: the 17 board files in [contracts/boards/](contracts/boards/) (canvas version
`1797998775-fa74`) are the source of every size, space and colour. Their `@container (min-width: 900px)`
becomes Tailwind's `lg`. Each phone board differs from its desktop board in one line, the width it is shown
at, so one copy of each is saved. Content sits in `page-wrap` with 40px above and 96px below.

**Why**: 024 FR-001. **Not chosen**: pictures, or the unused `.au` drafts still in the boards' styles.

## R2. The links between the account pages

**Decision**: a new `account/account-nav.tsx` draws the boards' `.qt` row (icon and name, the current one on
paper), and `AccountShell` passes it to `PageOpening` as `children`, in the `opening-tabs` slot that keeps a
row still. It reuses `CategoryTabsScroll`, so a narrow screen scrolls to the current link and shows a chevron
only where there is more. The links are drawn 40px high with a 44px tap area.

`CategoryNav look="quiet"` stays, for the staff panel only, until 029.

**Not chosen**: a third look on `CategoryNav`. Its entries have no icons and it is about products.

## R3. Status labels

**Decision**: one new `ui/status-pill.tsx` draws the boards' `.st`: a coloured ground, a dot and the word.
`OrderStatusBadge`, `PaymentStatusBadge` and `ReviewStatusBadge` keep their names, props and test hooks and
draw this pill, and so does "Default" on an address.

| Pill | Ground / text | Used for |
|------|---------------|----------|
| `pending` | `#F1E3CC` / `#6B4A1E` | Pending, Waiting for payment, Awaiting approval, New photo |
| `preparing` | `#F4DCD7` / `#8A3A49` | Preparing |
| `out` | `#E3E8F0` / `#34455E` | Out for delivery |
| `done` | `#DCE5D3` / `#3B5530` | Delivered, Paid, Published, Default |
| `neutral` | `#ECE6E4` / `#5E5250` | Cancelled, Pay on delivery, Not published |
| `failed` | `#F4DCD7` / `#9B2F3F` | Payment failed |

"Preparing" has a colour in the boards' styles, though no page shows it. "Failed" has none, so it uses the
site's error colour. Every pair is above the 4.5 to 1 that text needs; `theme-contrast` checks them. New colour tokens: `sky`, `sky-foreground`, `sage`,
`stone`, and `field-off` (`#F4EFEA`, a field that can't be changed).

Staff pages and the order page get the new pill with this; nothing else on them changes (FR-035).

**Not chosen**: a second set of badges for customers, which 029 would have to merge again. The old icons go:
the word already says what the colour does.

## R4. Links, buttons and frame

- `text-link` becomes `TextLink kind="single"` in the password form, the order list and the auth pages. "Cancel"
  on forms becomes an outline button, as on the boards. The class stays for staff pages until 029.
- `AccountSubmitButton` loses its `sm:` steps. It is as wide as its words on these pages, as on the boards.
  The order page keeps its full-width buttons on phones through a `full` prop.
- Labels of account and auth fields take the look the checkout fields got in 027.

## R5. My account

- **Panels**: `AccountSection` becomes the boards' `.acc-sec` panel. The password section's heading is
  "Password" for everyone, as on the board; its button still says "Change password".
- **Section list**: `AccountSectionNav` shows from `lg` only and stays in view. A small client part marks the
  section being read (`aria-current="true"`). It starts on Personal details, and without JavaScript stays there; the
  links work either way.
- **Log out**: a new `account/account-log-out.tsx` uses today's `useLogOut`, with its waiting text and error.
  Logging out needs JavaScript today, in the header too, so the button stays invisible, with its space kept,
  until the page is ready. **Not chosen**: a second, script-free way to log out, which nobody asked for.
- **Email**: drawn like the board's switched-off field but as plain text, as today. A real disabled field
  can't be reached with the keyboard, and 009 FR-006 says it is never a field.

## R6. Address pages

**Decision**: `AddressPageShell` keeps its name and becomes `PageOpening` with crumbs, then the form in one
panel (840px at most). The recipient's two fields stand side by side from `lg`, and so do area and city. The two
group headings stay for screen readers only; the board draws a line instead.

The board also has a tick box, "Use as my default address". **It is left out**: today the first address becomes
the default and "Set as default" changes it. The box would be a new rule for saving, and the spec keeps the rules
as they are (FR-006). The owner is told.

## R7. My orders

- **Reading**: `listOrders` also reads each order's first three items by position, with the product's first photo.
  `localizeOrderListItem` gives `photos`, up to three paths, with null for a missing product or photo. The delivery time
  and coupon are no longer read here.
- **Row**: a new `orders/order-photos.tsx` stacks the photos with `ProductThumb` at the board's 40 by 50. They
  have no text alternative, as on the order page: the order number names the link.
- **Pay now**: a link can't sit inside a link. An order that can still be paid gets a second line in its panel, with
  the payment status and "Pay now". `canRetryPayment` decides, as today.
- **Count**: the page shows every order, so the line counts them.

**Why three**: the board's stack is 112px wide and never shows more.

## R8. My wishlist

- **Card**: `ProductCard` with two small options: `quickAdd={false}` leaves out the basket on the tag, because it
  would add to the cart without taking the product off the list, beside a button that does both; `onWishlist` makes
  the heart start filled and hide its card.
- **Reading**: `readWishlist` selects what a shop card needs (category names, first and hover photo), and
  `localizeProductCard` turns it into the card. `localizeWishlistItem` and `WishlistItemView` go.
- **Heart**: it posts to today's action. On this page a press hides the card at once through `useHideRow`, a failure
  brings it back, and success refreshes the page, the same as "Remove". Without JavaScript it starts filled, so
  its first press removes.
- **Names**: heart and "Remove" do the same thing and keep the same name for screen readers, as on the board.
- **Leaving motion**: `WishlistItemRow` stays as it is. The list has its own grid with the shop's measures, not
  `ProductGridList`, which would add an entrance this page doesn't have.
- **Sold out**: the button reads "Sold out", like the tag. Today it reads "Out of stock".

## R9. Empty pages

`OrdersEmpty` and `WishlistEmpty` use the ring design from 027. It is then the only one, so the `look` prop and
the plain design go. The opening keeps its line, so the empty wishlist still says "No products saved".

## R10. My reviews

- **Ready to review**: the board shows "Delivered 30 November". `readReadyToReview` also reads when the order was
  marked delivered, from the recorded status changes, and the line shows that date in the site's format. Without a
  record there is no line. **Not chosen**: the planned delivery day, which may not be the day it arrived.
- **Your reviews**: the list draws the board's row itself: photo, product name (a link, as today), status, stars,
  words, photos, reason, actions. The customer's own name and the date go, as on the board. `ReviewCard` then has one
  look, the panel of the product pages, and loses `look`, `footer` and `showPhotoStates`.
- **Photos**: `ReviewPhotos` at the product page's 72 by 90, with each photo's state. Its square size stays for staff.
- **Reason**: today's sentence in a warning notice, followed by the board's "Edit it to send it again."

## R11. Writing a review

- **Opening**: `PageOpening`'s `beside` photo stands next to the title only. The board puts it next to the
  crumbs too, so a `besideCrumbs` option moves them into the same group.
- **Stars**: 48px. A star not chosen is an outline in `muted-foreground` and a chosen one is filled rose, so shape
  tells them apart too; the board's pale fill is only about 1.7 to 1. They stay in reading order with
  today's CSS, not the board's reversed order, which would read 5 to 1 to a screen reader.
- **Photos**: tiles of 96 by 120. A photo already sent keeps its native "Remove photo 1" tick box, drawn as the
  board's round button over a real 44px box, so it works without JavaScript; ticking it fades the photo and turns the
  cross into an undo sign. A new photo has a "New" label and its own remove button. "Add photo" is a label for
  the one file field. Until the page is ready, the plain file field shows, in a space of the same height.
- **Editing**: same page. The current status and reason stand above the form, "Delete review" under it.
- **Way back**: the crumbs and "Cancel" lead to My reviews. "Back to {product}" stays only on the page that says why a
  review isn't possible.

## R12. The login card

**Decision**: one new `auth/auth-frame.tsx` draws both parts, the dark opening (arch mark, `h1`, line) and the
card. Each form renders it itself, because the heading changes with the form's answer (FR-027) and the answer lives
in the form. The auth layout keeps only the space under the card. `AuthPanel`, its classes and the "Your account"
label go.

- **When a result replaces a form**, the frame stays in place and only its words and content change. Focus moves to
  the heading and the frame has `role="status"`, as `AuthPanel` had. If the result has an error (an email that
  couldn't be sent), focus goes to the error, as today.
- **Entrance**: the card keeps `hero-enter`. The opening doesn't move, as today there is none.
- **Loading** (`(auth)/loading.tsx`): the same frame with an empty space as high as the heading (no real heading, so
  screen readers don't announce an empty one) and the spinner in the
  card, without the entrance, so it doesn't play twice.
- **Not chosen**: the opening in the layout with a heading passed up through context. It would need
  JavaScript to show the right heading after a post.

## R13. Results on the auth pages

| Page | Design |
|------|--------|
| Check your email (sign-up, password link) | Envelope drawing, new `auth/letter-drawing.tsx`, plain CSS and hidden from screen readers. The spam tip is on the sign-up page only, because it offers "send it again" |
| Verified, already verified, password changed | Round tick, line, "Log in" |
| Verified, already verified | Also "Browse the shop" |
| Expired or wrong link | Line, then the form or link that gets a new one, as today |

The new words say nothing about whether an address has an account (FR-028). "Welcome back" shows to everyone.

## R14. Error pages

**Decision**: a new `error-scene.tsx` replaces `PageSection`, which only the error pages use. It takes a mark
(arch or ringed icon), a label, title, line and buttons as children, and uses no translations, links or
providers of its own. So the two pages without a header use it too, with plain `<a>` links; they fill the
whole window. The connection page uses today's toast; the board's drawing of it adds nothing.

The general error, which has no board, takes the ringed icon with `CircleAlert`.

## R15. Tests that change

Tests keep checking the same behaviour. These lines change because the page does:

| Spec | Change | Because |
|------|--------|---------|
| `delivery-slots` | My orders no longer shows "Afternoon"; the order page check above it stays | FR-017 |
| `coupons-checkout` | My orders no longer shows the code; the check moves to the order page | FR-017 |
| `account-profile` | Third heading is "Password" | R5 |
| `layout` | The log in page's heading is "Welcome back" | Board |
| `wishlist-limits` | The sold-out product says "Sold out", not "Out of stock" | R8 |
| `wishlist`, `wishlist-no-js` | "Remove" is found by its test hook, because the heart has the same name; the heart gets its own check | R8 |
| `orders` | Also: photos, count, no delivery time; the empty page's second link | FR-017, FR-018, FR-020 |
| `card-payments` | Same checks, on the new second line | R7 |
| `reviews`, `offline-review-photos` | Only if a tile changes how a photo is found; same labels | R11 |
| `logout` | One new check: "Log out" on My account | FR-014 |
| `routing`, `offline-forms` | One new check each: the order of the two buttons | FR-033 |

The first two are the owner's choice of 2026-12-23: delivery time, payment method and coupon leave the list. No test
checks the payment method there.

**Unit tests**: `localizeOrderListItem` (photos: three at most, missing product, missing photo) is new.
`one-layout-switch`, `no-old-brand`, `theme-contrast` get the new files, removed names and colour pairs.
