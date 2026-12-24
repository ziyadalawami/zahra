# Research: Cart and Checkout (027)

Decisions made before building. R1 to R4 are shared, the rest follow the pages. "Today" means the code
on `redesign` at `0ecc67d`.

## R1. What the pages are built from

**Decision**: the seven board files in [contracts/boards/](contracts/boards/) (canvas version
`1797998775-fa74`) are the source of every size, space and colour. Their `@container (min-width: 900px)`
becomes Tailwind's `lg`. Phone boards are the same code shown narrower, so one copy of each is saved.
The boards draw two layouts, `.co-lay` (cart, checkout) and `.od-lay` (order), both 7 to 5 from `lg`.

**Why**: 024 FR-001. **Not chosen**: pictures, or the older drafts on the canvas.

## R2. Fields

**Decision**: the shared `Input` and `Textarea` take the board's look: 52px high, 8px corners, 14px sides,
`card` ground, and today's `--input` border (3.48 to 1 on card, 3.34 to 1 on paper). `Input` gains
`size="sm"` (44px) for the coupon, and for staff rows that stand beside a small button. On kraft that
border is only 2.79 to 1, so fields on the tag use `border-muted-foreground` (5.93 to 1). The gift
card's border on the kraft envelope uses it too (4.20 to 1).

The account, auth and staff forms get the taller field with it. Their layouts don't change, and one look
at each kind of page checks nothing breaks (FR-033).

**Why**: one field look on the site; 024 D-08 left exactly this open.
**Not chosen**: a second field component for checkout, which 028 would have to merge again.

## R3. The kraft summary tag

**Decision**: one new component, `checkout/summary-tag.tsx`: kraft-light ground, punched hole, centred
heading, then its children. Cart, both checkout steps and the order page use it.

- **Totals**: `DeliveryCharges` stays the only totals list. It changes from an async server component to
  one that uses hooks, with the currency as a prop, so the first step can show new totals after a coupon.
  The staff order page keeps using it.
- **Products**: `CheckoutCartList` becomes the tag's product list (56px photo, quantity, line total).
- **Staying in view**: a small hook (`use-tall-sticky.ts`) sets the tag's `top`. A tag that fits stops
  24px under the header. A taller one scrolls with the page until its foot shows, then stops, so its
  button is always reachable. Without JavaScript it stops under the header, and its foot shows at the end
  of the page.

**Not chosen**: a scrolling list inside the tag, because a scroll area inside a scrolling page is hard to
use and can hide products.

## R4. Links, frame and steps

- `text-link` becomes `TextLink kind="single"` in the address notice, coupon form, summary, order payment
  and the test payment page. The class stays for `order-list` until 028.
- `max-w-6xl` columns become `page-wrap` on the cart, both checkout pages and the order page.
- `CheckoutSteps` becomes a child of `PageOpening` (`children`). Done steps have a tick and the hidden
  word "Completed"; the current one keeps `aria-current="step"`. With an empty cart there are no steps.

## R5. Cart lines need the category

**Decision**: `readCartRows` also selects the product's category names, and `localizeCart` adds
`categoryName` to each line. No other query changes.

**Why**: FR-013 shows the category, and the cart doesn't read it today.

The list of removed and changed lines, the shared stock notices, the quantity control's behaviour and the
line's leaving motion (`list-gone`) stay as they are.

## R6. The empty cart

**Decision**: `EmptyState` gains `look="ring"`: the icon in an 88px ring, a large `h2` with an accent word,
and a second button. The cart and checkout use it. The wishlist and orders keep today's look until 028,
which switches them and removes the old one. The `empty-enter` motion stays. As on the board, the dark
opening with "Your cart" stays above the message, without an item count. Empty checkout keeps its own
opening, without steps.

## R7. One form for the first step

**Decision**: the details `<form>` wraps both columns, so the coupon field and "Continue to summary" in the
tag belong to it. One Server Action, `saveCheckoutDetailsAction`, reads which button was pressed:

| `intent` | What happens |
|----------|--------------|
| none, `continue` | Today's checks, save the draft, go to the review step |
| `applyCoupon` | Check the code (R8), stay, give back every typed value |
| `removeCoupon` | Remove it, stay, give back every typed value |

The answer comes back as state with the typed values, as errors do today, so nothing is lost with or
without JavaScript, and the page address doesn't change.

- **Enter key**: the browser presses the form's first submit button. A `hidden` "continue" button is first,
  so Enter in a name field never applies a coupon. In the coupon field, JavaScript makes Enter press
  "Apply". Without JavaScript, Enter there continues without applying the code; "Apply" itself works.
- **Unticked boxes**: a browser doesn't send them, so today a saved tick can come back after an answer.
  Every answer now returns an unticked box, and a time not chosen, as empty.
- **After a coupon answer**: focus goes to the applied code, or to the field when the code was refused or
  removed, and the result is announced.
- **Waiting**: all three buttons are off while an answer is on its way, and only the pressed one shows it.
- **Saved addresses** still use their own GET form (`/checkout?address=…`) without JavaScript. Forms can't
  be nested, so an empty form stands outside, and the radios and "Use this address" point to it with the
  `form` attribute.
- **Remounting**: after an answer the form remounts with the returned values, as today. The chosen address
  is state in the parent, so it survives. `addressSource` follows that state instead of being written
  into the page by id.

**Not chosen**: a second form for the coupon. It works with JavaScript, but without it, applying a code
would empty the whole form (FR-023).

## R8. A coupon before anything is saved

The draft row holds the coupon, but on a first visit there is no draft, and its recipient, address and date
are required.

**Decision**: no database change.

- **With a draft**: the coupon is saved on it at once, as the review step does.
- **Without one**: the accepted code travels in the form as a hidden field and is saved with the draft on
  "Continue". If the customer leaves first, it goes, together with everything else they typed.

The hidden field is customer input, so it is never trusted. Every answer that carries it checks it again
with the same rules and the same attempt limit as a typed code. If the code can't be used any
more when the customer continues, the details are saved, the page stays with the reason beside the coupon
field, and the code is dropped. Pressing "Continue" again goes on without it.

This makes one rare difference from the review step: a customer who uses up the attempt limit on wrong
codes also loses the carried code. Checking it without the limit would let anyone test codes freely.

The rules move out of `applyCouponAction` into one server-only function, `attemptCoupon`
(`src/lib/coupons/coupon-attempt.ts`): clean the code, check the limit, evaluate, record a failure, log.
Both steps call it, so they can't differ, and the limit is shared: 10 failures per customer and 30 per
device in 15 minutes. `sweepOverduePayments` runs first in both. The new totals come from `orderTotals` on
the server.

**Not chosen**: making the draft's columns optional (a migration, and an unfinished draft could reach the
review step); a cookie (one more thing stored, and it outlives the visit).

## R9. Saved addresses as choice cards

**Decision**: a new `ui/choice-card.tsx` draws the board's `.radcard`: a native radio with a border, and a
rose border, 1px ring and light rose ground when chosen. Saved addresses, delivery times and payment
choices use it.

- Choosing a card fills name, phone and address as today. The address block is `hidden` while a saved
  address is chosen, but its fields are still sent, so the server checks them as today.
- It has `noscript:block`, so without JavaScript it always shows. (Checked in Chromium: Tailwind's
  `noscript` variant applies only with scripting off.)
- If any address field comes back with an error, the block shows and focus moves to that field.
- The name and phone can still be edited for one order. To change the address or
  its notes, the customer chooses "A new address", which clears the fields, as today.
- Today's matching rule stays: a saved address is chosen again on return only if the name, phone and address
  all still match. After editing the phone for one order and coming back, the page shows "A new address"
  with everything filled in, and offers to save it.

## R10. The open calendar

**Decision**: `Calendar` (react-day-picker 10) stands on the page in the board's `.cal` panel, with no
popover. `ui/popover.tsx` is used only by this field and its sample, so it is deleted.

- The calendar is in the server's HTML, so nothing jumps when scripts load. `today` comes from the store's
  clock on the server, so the server and browser draw the same days.
- The plain date field shows only without JavaScript (`hidden noscript:block`, and `noscript:hidden` on the
  calendar). It stands first in the form and leaves once scripts run, when the hidden `deliveryDate`
  field takes over, so the date is sent once.
- The calendar is a labelled group with the id `checkout-deliveryDate`, so focus after an error lands on
  it. It doesn't take focus on load (`autoFocus` goes).
- Days are 44px or more at every width (FR-012), so the calendar needs 308px plus its padding. Under
  360px the panel reaches the window's edges to get it. On a desktop the calendar and times stand side by
  side only where both fit, from about 1265px wide; between 1024px and that, the times wrap under the
  calendar. It is plain wrapping, not a second layout switch. The board's fixed 7 to 5 split would leave
  days about 32px wide at 1024px.
- The chosen day in words stands under the delivery times, in an `aria-live="polite"` line.

## R11. The gift card

**Decision**: a new `checkout/gift-envelope.tsx` draws the board's still envelope: kraft, the flap line and
a white card with the arch mark. `GiftMessageField` puts the text area in it; the review and order pages
put the message in it. The home page's `NoteBand` envelope is a separate piece, drawn for its scroll motion.

The limit (250, counted as the server counts), counter and announcements stay. The words keep `dir="auto"`
and their line breaks. With no message, the page says "No gift message" and draws no envelope.

## R12. The review step's button is in the tag

**Decision**: `PlaceOrderForm` lays out both columns and takes the delivery panel, products and coupon as
slots. The form itself (`id="place-order"`) holds the payment choices and the cash box. The coupon keeps its
own form in the tag, so it isn't nested. The button stands in the tag with `form="place-order"`.

- Waiting state comes from `useActionState`'s third value, because `useFormStatus` doesn't reach a button
  outside its form. The one-at-a-time guard stays.
- The button's words, the line under it and the cash box follow the chosen payment with CSS `:has()` on
  the wrapper of both columns, so they work without JavaScript.
- A refusal shows in the tag, just above the button, and takes focus (FR-028).
- The test-mode note moves above the cards, and shows only when a card is offered.
- `applyCouponAction` still redirects to the review step.
- When the date can't be used any more, the button isn't shown, as today.

## R13. The order page

**Decision**: one component tree for every visit. A pure function, `orderOpening`
(`src/lib/checkout/order-opening.ts`), picks the opening:

| Situation | Heading |
|-----------|---------|
| Status is Pending, and `?placed=1`, or `?payment=returned` with the payment confirmed | "Thank you, your order is placed", why to keep the number |
| Anything else | "Order {number}" and the status |

So an old link with `?placed=1` doesn't thank anyone for a cancelled order. A card payment that isn't
confirmed yet gets the second heading and "Check again".

- The number is on a `KraftTag size="large"` (new size), always left to right.
- "Your payment was received" shows in the opening. The other notices show above the progress panel.
- `OrderLines`, `DeliveryAddress` and `OrderStatusBadge` are shared with the staff order page. The order
  page's tag gets its own list, with the review links, and `OrderLines` stays for staff until 029.
- `CancelOrderForm` and the payment forms change look only.

## R14. Progress

**Decision**: `OrderTimeline` is rebuilt from `.tl`: a dotted rose thread, 28px dots, a column on phones and
a row from `lg` (today it changes at `md`). `buildOrderTimeline` doesn't change.

- Steps still to come use `muted-foreground` at full strength (7.39 to 1), not the board's 55%.
- "Out for delivery" shows the chosen date and time until it is reached. "Delivered" shows nothing.
- The ring that draws itself after placing stays (`order-step-trace`).

## R15. Speed

**Decision**: measure `/en/cart` and `/en/checkout` with 026's method (production build, Chromium at
390x844, CPU 4x, 1.6 Mbps, 150 ms delay, middle of three) before the first change and after the last. The
largest paint and the layout shift must be no worse (SC-008). The calendar's code already loads on the
checkout page today, so it adds HTML, not scripts.

## R16. Tests

**Decision**: today's specs are updated in place. Journeys and messages don't change, so mostly the helpers
do: `setDeliveryDate` (no trigger), `continueToReview` and `placeOrder` (the button's place). New unit tests:
`orderOpening`, the category in `localizeCart`, the first step's new form fields. `attemptCoupon` reads and
writes the database, so the coupon e2e specs cover it. New e2e: a coupon on the
first step, with and without a draft, and without JavaScript; the address fields hiding and opening on an
error. One test changes meaning: "edits apply to this order only" now edits the phone, because the
address notes are hidden while a saved address is chosen.
