# Contract: board sections and components (029)

Sizes, colours and spacing come from the boards in [boards/](boards/). This file says which component each section
becomes, how it behaves, and the `data-slot` the tests use. "Kept" hooks don't change. All paths are in
`src/components/admin/` unless they say otherwise.

## Shared

| Piece | Component | Behaviour | `data-slot` |
|-------|-----------|-----------|-------------|
| Whole frame (`.ad`) | `admin-page.tsx`, new | Research R1, R4 | `admin-frame` |
| Side menu (`.ad-side`) | `admin-side-menu.tsx`, new | From `lg`; stays in view and scrolls inside itself. Foot: who is logged in, "Back to the store", language, "Log out" | `admin-nav`, `admin-nav-count` |
| Top bar (`.ad-top`) | `admin-top-bar.tsx`, new | Below `lg`: logo to the dashboard, "Admin", store icon to the shop | `admin-top-bar` |
| Section row (`.ad-tabs`) | `admin-tabs.tsx`, new | Below `lg`: one line, current section in view, numbers too | `admin-nav`, `admin-nav-count` |
| Phone foot (not drawn) | `admin-foot.tsx`, new | Below `lg`, at the end of the page | `admin-foot` |
| Heading (`.ad-head`, `.ad-acts`) | `admin-heading.tsx`, new | Link back above it, h1, one line, labels beside or under it, actions at the end from `lg` | `admin-heading` |
| Panel (`.cardp`, `.fsec`) | `admin-panel.tsx`, new | A section with its h2 and line | none |
| Table (`.tw`, `.tbl`) | `admin-table.tsx`, new | From `lg`; scrolls inside its panel when it must, then it can be focused and has a name | none |
| Card (`.mrow`, `.mlist`) | `admin-card.tsx`, new | Below `lg`; the whole card is one link | none |
| Choices (`.chip`) | `filter-links.tsx`, new | Research R6 | per use |
| Page links | `pagination-links.tsx` | "Page 1 of 7", then Previous and Next | none |
| Switch (`.sw`) | `ui/switch.tsx`, new | Native checkbox, 44px tap area | `switch` |
| History (`.hist`) | `admin-history.tsx`, new | Ordered list | per use |
| Buttons at the end (`.savebar`) | `save-bar.tsx`, new | Research R10. On a phone the main button comes first, full width | `save-bar` |
| Notices (`.note`) | `admin-notice.tsx` | As today, in the look from 027 | kept |

## Dashboard: `AdminDashboard`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Greeting | `admin-heading.tsx` | `greetingFor`; name wraps and keeps its direction | `admin-heading` |
| Needs attention (`.att`) | `dashboard/dashboard-attention.tsx`, new | One link per kind; no strip when nothing waits | `admin-attention`, `admin-refunds-needed`, `admin-reviews-awaiting` (kept), `admin-stock-attention` |
| Period | `DashboardPeriodPicker` | Links; the custom dates stay visible beside them as today | kept |
| Four figures (`.kp`) | `DashboardSummaryCards` | Two a row on phones, four from `lg` | kept |
| Chart (`.bars`) | `DashboardOrdersChart` | Research R9 | kept |
| Top products (`.lrow`) | `DashboardTopProducts` | Photo, name, category, units, and the amount as today | kept |
| Orders by status | `DashboardStatusCounts` | Each leads to its orders | kept |
| Stock alerts | `DashboardStockAlerts` | Photo, name, how many are left; two totals stay as links | kept |

## Orders: `AdminOrders`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Status choices | `filter-links.tsx` | All, then the five statuses | `order-status-filter` |
| Search, "More filters" | `OrderListFilters` | Research R6. Error for a wrong number as today | `order-list-filters` (kept), `order-more-filters` |
| Coupon chip (not drawn) | in the page | As today | `order-filter-chip` (kept) |
| Count | in the page | Follows the filters | `admin-order-count` |
| Table and cards | `AdminOrderTable` | Number, placed, delivery day and time, recipient, total, status, payment. A shorter form with four columns for a customer's orders | `admin-order-list`, `admin-order-row` (kept), `admin-order-payment` (kept) |

## One order: `AdminOrder`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Heading | `admin-heading.tsx` | Number left to right; placed; status and payment labels | `admin-order-status` (kept) |
| Change the status | `OrderStatusForm` | Research R8 | `order-status-form`, `order-status-confirm` (kept) |
| Products and charges | `AdminOrderDetail` | `OrderLines` and `DeliveryCharges` as today, in the board's look | `order-line` (kept) |
| Status history | `admin-history.tsx` | Research R8 | `admin-order-history` (kept) |
| Delivery and gift | `AdminOrderDetail` | Date, time, recipient, phone, address, notes; the message on kraft, only when there is one | kept |
| Customer | `AdminOrderDetail` | Name, email, link to the customer | kept |
| Payment | `AdminOrderPayment` | Attempts fit the narrow column or scroll inside it | kept |

From `lg`: status, products and history on the start side; delivery, customer and payment on the other. On a phone they
follow in the board's order.

## Customers: `AdminCustomers`, `AdminCustomer`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Sort choices | `filter-links.tsx` | Newest, most orders, highest spending; the search stays | `customer-sort` (kept) |
| Search | `CustomerListFilters` | As today | kept |
| Table and cards | `AdminCustomerTable` | Labels beside the name | kept |
| One customer | `AdminCustomerDetail` | Two figures, then details beside orders with page links. Nothing can be changed | kept |

## Products: `AdminProducts`, `AdminProduct`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Filters | `AdminProductTable` | Category, stock, name, "Search" | `product-list-filters` (kept) |
| Table and cards | `AdminProductTable` | "Edit" in the table; the card itself on phones. Stock per data-model.md | `admin-product-row`, `admin-product-stock`, `admin-stock-level` (kept) |
| Form sections | `ProductForm` | The board's order: names and description; price, category and stock; web address; occasions and colours; photos; flower info with care tips | `product-form` (kept, round the form and its buttons) |
| Photos (`.ph-grid`) | `PhotoManager` | Research R10 | `photo-manager`, `photo-card`, `photo-add`, `photo-uploads` (kept) |
| Buttons | `save-bar.tsx`, `DeleteProductForm` | Delete, Cancel, Save; adding has no Delete. The question, the note about carts and past orders, and the delete messages share one full-width row above the buttons | `delete-product`, `delete-product-confirm` (kept) |

## Reviews: `AdminReviews`, `AdminReview`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Choices | `filter-links.tsx` | Awaiting approval with its number, published, rejected | `review-tabs` |
| Count | in the page | Of the chosen status | `admin-review-count` |
| List | `AdminReviewTable` | Rows at every width, not a table: photo, name, stars, words, reviewer, photo count, date, warning | `admin-review-list`, `admin-review-row` (kept), `review-content-warning` |
| One review | `AdminReviewDetail`, `ModerationForm` | Product, stars, words and photos; beside them reviewer, decision, decisions | `moderation-photo`, `review-history` (kept) |

`ModerationForm` is one form round both columns, because the board puts the photo choices and the decision in different ones.

## Delivery: `AdminDelivery`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Time slots (`.slot-f`) | `DeliverySettingsForm` | One panel each; switch in its heading. A slot that is off keeps its fields | `delivery-slot-settings` (kept) |
| Fee, save | `DeliverySettingsForm` | As today | `delivery-settings-form` (kept) |
| Next 7 days | `DeliveryBookingsTable` | Beside the form from `lg`. "Full" keeps the count too, "Off" as today | `delivery-bookings`, `delivery-bookings-cell` (kept) |

## Coupons: `AdminCoupons`, `AdminCoupon`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| Status choices | `filter-links.tsx` | All and the four statuses | `coupon-status-filter` |
| Code search | `CouponListFilters` | Keeps the status | `coupon-list-filters` (kept) |
| Count | in the page | Follows the choices and the search | `admin-coupon-count` |
| Table and cards | `AdminCouponTable` | Uses per customer stays as a column; in the table the uses lead to the orders; on a phone they are text, because the card is a link | `admin-coupon-row`, `coupon-status` (kept) |
| Form | `CouponForm` | Two panels; the fields of the other type are hidden, without JavaScript too, as today | `coupon-editor`, `coupon-percentage-fields`, `coupon-fixed-fields`, `coupon-locked`, `coupon-uses` (kept) |
| Disable, enable (not drawn) | `CouponEnabledForm` | In its own panel above the form, with the status | `coupon-enabled-form` (kept) |

## Categories and occasions: `AdminCategories`, `AdminOccasions`

| Board section | Component | Behaviour | `data-slot` |
|---------------|-----------|-----------|-------------|
| List (`.cat-g`) | `AdminCatalogList` | Research R11 | `admin-catalog-row` (kept) |
| Edit page (no board) | `CatalogTextForm` | The product form's panel and buttons, English and Arabic side by side | `catalog-text-form`, `catalog-slug` (kept) |

## Style guide

New section with sample data: side menu, top bar and section row, table, phone card, switch, filter row, history. No
page landmarks inside the samples.
