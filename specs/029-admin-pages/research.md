# Research: Admin Pages (029)

Each decision says what is built, why, and what was not chosen. Sizes and colours are in the boards
([contracts/boards/](contracts/boards/)), not here.

## R1. The admin frame in place of the shop's header and footer

**Decision**: a small client component, `layout/shop-chrome.tsx`, in the locale layout reads
`useSelectedLayoutSegment()`. When the first segment is `admin` it renders only the page; otherwise it renders the
header, `<main id="main-content">` and the footer as today. Header and footer are passed in as props, so they are
still made on the server and the shop's static pages stay static.

The frame is rendered by each admin **page**, after `requireAdmin`, through `admin/admin-page.tsx`. The admin layout
keeps only its text provider.

**Why**: layouts stay mounted when staff move between pages, so numbers in a layout would grow old, and a layout
runs without the role check. Rendered after the check, the frame can't reach anyone else (FR-016). The segment is
known on the server, so nothing flashes and it works without JavaScript.

**Not chosen**: a `(shop)` route group for all other pages (moves about 30 folders and every import of them for the same
result); hiding the header with CSS (it stays in the page for screen readers).

## R2. "Not found" and errors inside the admin pages

**Decision**: new `admin/not-found.tsx` and `admin/error.tsx`. Both show today's scene (`ErrorScene`) with
`fullWindow` inside their own `<main id="main-content">`, because the shop's `<main>` isn't there. The 404 page offers
"Dashboard" first, then today's link to the shop. The error page uses the same component as `[locale]/error.tsx`, so
its words and the connection message don't change.
`ErrorScene` gets an option to stand still here, because it enters softly on the shop's pages (FR-003).

An address that doesn't exist, such as `/en/admin/nothing`, matches `[...rest]`. Its segment is not `admin`, so it keeps
the shop's header and today's 404 page.

Neither page shows the admin frame or the shop's header (FR-012): the frame's own reads may be what failed.

**Why**: only staff can reach the admin 404 page, because each page checks the role before it calls `notFound()`. The
file itself reads nothing.

## R3. The numbers in the menu

**Decision**: `readAdminCounts()` (`src/lib/admin/admin-counts.ts`) runs `sweepOverduePayments("render")`, then counts
Pending orders and reviews awaiting approval (`countAwaiting`, which exists) together. It is wrapped in React's
`cache`, so the dashboard and the frame share one read. A number of 0 shows nothing. The visible number is hidden from
screen readers, which get "4 pending" or "3 awaiting approval" instead.

`requireAdmin` starts this read as soon as the check has passed, without waiting for it, so it runs beside the page's
own reads and not after them (SC-009). The started read handles its own failure, so a page that stops early leaves no
unhandled error; the frame still sees the failure when it waits for the numbers.

**Why**: both counts use existing indexes. Without the sweep, unpaid orders past their time limit would be counted.

**Not chosen**: an address the browser asks for the numbers; the spec wants them read when the page opens.

## R4. Frame pieces

**Decision**:

| Piece | Component | Notes |
|-------|-----------|-------|
| Everything together | `admin/admin-page.tsx` (server) | Takes the section and the staff session; reads the counts; `<main id="main-content">` |
| Side menu, from `lg` | `admin/admin-side-menu.tsx` | Sticky, full window height, scrolls inside itself |
| Top bar and section row, below `lg` | `admin/admin-top-bar.tsx`, `admin/admin-tabs.tsx` | The row uses `CategoryTabsScroll`, like the account links |
| Phone foot | `admin/admin-foot.tsx` | After `<main>`, a `<footer>` |
| Section list | `src/lib/admin/admin-sections.ts` | Key, address and icon, in the board's order; used by both menus |

`OfflineNotice` stands at the top of the frame, because the shop's header held it; the sticky menu starts below it
with `--offline-notice-height`. "Log out" uses `useLogOut` from 028. `LanguageSwitch` gets the tone `row` for the two
feet. The icons are the Lucide ones closest to the board's drawings, at its 18px.
The logo is the arch mark at rest, not the header's moving one (FR-003).

Only one of the two menus is displayed at a time, so each keeps the name "Admin sections".

## R5. Lists: a table on desktop, cards on phones

**Decision**: `admin/admin-table.tsx` holds the shared table frame, head and cell styles, and `admin/admin-card.tsx` the
phone card. Each list keeps its own columns and card lines. The switch moves from `md` to `lg`. On phones the whole
card is one link, named by the entry. Test hooks on rows stay.

**Not chosen**: one generic list that takes column settings. The six lists differ too much for it to be simpler.

## R6. Filters

**Decision**:

- **Choices as links**: `admin/filter-links.tsx` renders `ChipLink`s with `aria-current`, inside a named `<nav>`. Used by
  order status, coupon status, customer sort and the dashboard's period. Every link keeps the other filters and
  drops the page number. Review tabs use it too.
- **Search forms** stay GET forms with `next/form`. A hidden field carries the chosen status or sort.
- **"More filters"** on the orders page is a native `<details>` inside the same form, holding date, time slot, payment
  and coupon. The server renders it open when one of them is in use. "Clear these filters" is a link that drops the
  four and keeps status and number. The coupon chip that arrives from a coupon's page stays, above the list.
- **Products** keep one form with category, stock and name.

**Why**: links and forms work without JavaScript and stay in the address, as today. The addresses don't change
(FR-007): the same names and values, so old bookmarks work.

## R7. One payment label

**Decision**: `adminPaymentLabel(order)` in `src/lib/admin/admin-payment-label.ts`, pure and unit tested, returns the
first that applies: `refundNeeded`, `refunded`, `paid`, `failed`, `cash`, `unpaid`. `AdminPaymentLabel` shows it with
`StatusPill`. Used in the order list and beside the order's status at the top of its page. The payment section
keeps `PaymentStatusBadge`, method and refund as today.

**Why**: the order of the six is a rule (FR-022), and a mistake in it would hide a refund.

## R8. One order

**Decision**:

- **Status form**: a `<select>` named `newStatus` with an empty first choice, then "Review change". The fields and the
  action don't change, and today's confirmation replaces the panel's contents.
- **History**: `admin/admin-history.tsx`, a list with the board's dotted line, also used for review decisions.
  `orderHistory(order)` in `src/lib/admin/order-history.ts`, pure and unit tested, puts every entry in time order:
  placed (`placedAt`, by the customer), paid by card (`paidAt`, card orders only), then the changes. It reads
  oldest first, as on the board; today newest came first.
- **Delivery and gift** reuse `KraftTag` colours and the envelope's gift text from 027 where the board draws them.

**Why**: `placedAt` and `paidAt` are already on the order. A cash order's `paidAt` is the delivery itself, which the
history already lists.

## R9. Dashboard

**Decision**:

- **Greeting**: `greetingFor(minute)` in `src/lib/admin/greeting.ts`, pure and unit tested: morning from 5:00,
  afternoon from 12:00, evening from 17:00 until 5:00. The minute comes from `storeDateTime`. Arabic uses "مساء
  الخير" for both later parts, because it has no usual third greeting.
- **"Needs attention"**: `dashboard/dashboard-attention.tsx`, one link per kind with something in it: out of stock
  leads to `/admin/products?stock=out`, refunds to today's address (cancelled orders that
  are paid; refunded ones are in that list too, marked "Refunded"), reviews to `/admin/reviews`. It replaces today's two notices and keeps their test hooks.
- **Chart**: today's component with the board's sizes and colours. Its hover box, peak number, labels for long
  periods and table stay.
- **Rows with photos**: `readTopProducts` and `readStockAlerts` also select the product's category name and first photo.
- **Stock alerts keep their two totals** as links, because they are the only way to the full "low stock" list.

## R10. Products

**Decision**:

- **One form, buttons at the end**: the action bar (`admin/save-bar.tsx`) stands after the `<form>`, not inside it. "Save
  product" belongs to the form through `form="product-form"`; "Delete product" keeps its own form. A form can't stand
  inside another. The waiting state comes from `useActionState`, because `useFormStatus` doesn't reach a button
  outside its form. The delete question opens as a full-width row above the buttons, with today's note about carts and past
  orders in it. Its messages ("already deleted", a failed delete) stand in the same row.
- **Enter saves**: the form keeps its hidden first "Save" button. Without it, Enter without JavaScript would press
  the photo upload button.
- **Photo grid**: `PhotoManager` keeps all its behaviour. Its buttons become icon buttons named "Move photo 2
  earlier", "Move photo 2 later" and "Remove photo 2". Below each photo stay the main and hover choices and the two
  descriptions, which the board leaves out. The `<noscript>` parts stay.
- **Stock**: today's two fields (a start number, or "change by" with the current number).
- **Switch**: new `ui/switch.tsx`, a native checkbox drawn as a switch. It stays a checkbox for screen readers and
  tests. Used for "Feature on the home page" and "Offered to customers".
- **Chips**: `ChipRadio` joins `ui/chip.tsx` for scent, coupon type and photo decisions; occasions and colours use
  `ChipCheckbox`.

## R11. Categories and occasions

**Decision**: `listAdminCategories` also selects the first photo of the category's first product in shop order;
occasions use `occasion-photos.ts`. `AdminCatalogList` draws both boards. An occasion shows its line in the page's
language, and both names. The occasion's product count goes, from the read and the text.

## R12. Reviews

**Decision**: `listForAdmin` returns `mentionsTerm`, the word `findReligiousTerm` finds in the full text, not in the
shortened one. The row warns with today's sentence. The tab "Awaiting approval" shows its number from
`readAdminCounts`. On the review's page, the buttons keep today's rules for which of them show.
One form goes round both columns, as on the checkout page, so the photo choices and the reason reset together after an
answer. No other form stands on that page.

**Not chosen**: checking the shortened text, which would miss a word near the end.

## R13. What goes away

- The `text-link` utility (024 D-09): the "All orders" links above headings, "Clear", and "Show the numbers" become
  `TextLink kind="single"` or the board's row links. `no-old-brand.test.ts` lists it.
- `AdminNav`, `AdminPageHeader` (replaced by `AdminHeading`), `AdminReviewTabs`, `CustomerListFilters`' sort row and the
  status radios.
- `CategoryNav look="quiet"`, which only the admin menu used, with its style guide sample.
- Text that nothing uses after this: listed in [contracts/text.md](contracts/text.md).

## R14. Shared pieces the shop uses

`StatusPill`, `Input`, `Button`, `ChipLink`, `CategoryTabsScroll`, `ErrorScene` and `Alert` are used as they are. New
looks are added as options, never by changing a default. The label colours are in data-model.md, "Label colours". `PaginationLinks` is admin only, so it takes the board's look
directly.

## R15. Tests that change

Tests keep checking the same behaviour. These lines change because the page does:

| Spec | Change | Because |
|------|--------|---------|
| `helpers/orders`, `admin-orders`, `admin-access`, `admin-actions-replay`, `admin-no-js`, `admin-payments` | "New status" is a select, and the button says "Review change" | FR-026 |
| `order-cancel-race`, `order-emails`, `coupons-limits`, `shop-pagination`, `slot-capacity`, `stock-orders` | They press "Change status" themselves: same change | FR-026 |
| `order-cancel` | Looks for "by the customer" in the entry "Pending → Cancelled", because "Placed" says it too | FR-027 |
| `admin-orders` | Status filter is a link; the history starts with "Placed" instead of "hasn't been changed yet"; number of choices counted in the select | FR-019, FR-027 |
| `admin-orders`, `admin-payments`, `coupons-admin`, `offline-forms` and others that read list rows | The visible row is found at desktop width; same hooks | R5 |
| `admin-payments` | The row says "Paid" without "Card"; the method is checked on the order's page | FR-022 |
| `admin-order-slot-filter` | Without JavaScript, "More filters" is opened first | FR-020 |
| `admin-dashboard`, `admin-access` | The heading is the greeting | FR-023 |
| `admin-access`, `admin-actions-replay` | Adds: no frame, number or name for guests and customers; frame hook name | FR-016 |
| `admin-stock-overview` | "5 left" instead of 5 with "Low stock" | User Story 4 |
| `admin-products`, `admin-photos` | "Move photo 2 earlier" and "later" | R10 |
| `admin-catalog-text` | Categories have photos too | FR-036 |
| `reviews-moderation`, `reviews`, `reviews-no-js` | Button names from the board | contracts/text.md |
| `coupons-admin` | Status filter is a link; which value stays when the search is sent | FR-019 |
| `formatting` | Only if a date moves to another place | R8 |

**New checks, in the existing specs**: the frame on a phone and a desktop with the current section marked, "Log out"
and the language link (`admin-access`); the greeting and attention strip (`admin-dashboard`); the review warning in
the list (`reviews-moderation`); no sideways scrolling and axe on each admin page (`admin-access`, both languages).

**Unit tests**: `admin-payment-label`, `order-history` and `greeting` are new. `admin-entries` stays as it is.
`one-layout-switch`, `no-old-brand`, `client-messages` and `theme-contrast` get the new files, names and colour pairs.
