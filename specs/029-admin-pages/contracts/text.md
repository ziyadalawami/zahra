# Contract: new and changed text (029)

Run `/humanizer` on the English lines before they go in. Anything not listed keeps today's words, including every
error, notice, question and hint. `<em>` is the accent. Browser titles keep their own plain keys, so a heading with an
accent gets a new `heading` key beside `title`. Numbers use `{x, number, latn}`. All keys are under `admin.`.

## Frame

| Key | English | Arabic |
|-----|---------|--------|
| `frame.tag` | Admin | الإدارة |
| `frame.backToStore` | Back to the store | العودة إلى المتجر |
| `frame.loggedInAs` | Logged in as {name} | الحساب: {name} |
| `frame.pendingOrders` (screen readers) | {count} pending | zero: لا طلبات قيد الانتظار؛ one: طلب واحد قيد الانتظار؛ two: طلبان قيد الانتظار؛ few: {count} طلبات قيد الانتظار؛ many: {count} طلبًا قيد الانتظار؛ other: {count} طلب قيد الانتظار |

The number beside "Reviews" uses today's `reviewsAwaiting` for screen readers. "Log out" uses `accountMenu.logOut` and
`loggingOut`.

## Headings with an accent

| Key | English | Arabic |
|-----|---------|--------|
| `orders.detail.heading` | Order `<em>`{number}`</em>` | الطلب `<em>`{number}`</em>` |
| `products.editHeading` | Edit `<em>`{name}`</em>` | تعديل `<em>`{name}`</em>` |
| `products.newHeading` | Add a `<em>`product`</em>` | إضافة `<em>`منتج`</em>` |
| `categories.editHeading`, `occasions.editHeading` | Edit `<em>`{name}`</em>` | تعديل `<em>`{name}`</em>` |
| `coupons.newHeading` | New `<em>`coupon`</em>` | قسيمة `<em>`جديدة`</em>` |
| `coupons.editHeading` | Coupon `<em>`{code}`</em>` | القسيمة `<em>`{code}`</em>` |
| `reviews.detailHeading` | Review of `<em>`{product}`</em>` | تقييم `<em>`{product}`</em>` |

The list pages and a customer's name have no accent, as on the boards.

## Dashboard

| Key | English | Arabic |
|-----|---------|--------|
| `dashboard.greeting.morning` | Good morning, `<em>`{name}`</em>` | صباح الخير، `<em>`{name}`</em>` |
| `dashboard.greeting.afternoon` | Good afternoon, `<em>`{name}`</em>` | مساء الخير، `<em>`{name}`</em>` |
| `dashboard.greeting.evening` | Good evening, `<em>`{name}`</em>` | مساء الخير، `<em>`{name}`</em>` |
| `dashboard.lead` | How the shop is doing, {date}. | أحوال المتجر، {date}. |

The date is `formatDeliveryDate` of the store's today. The attention links use today's `home.stock.outOfStock`,
`refundsNeeded` and `reviewsAwaiting`.

## Orders

| Key | English | Arabic |
|-----|---------|--------|
| `orders.filters.more` | More filters | خيارات تصفية أخرى |
| `orders.filters.clearMore` | Clear these filters | مسح هذه الخيارات |
| `orders.payment.refunded` | Refunded | استُرد المبلغ |
| `orders.detail.placedOn` | Placed {date} | قُدّم في {date} |
| `orders.detail.historyPlaced` | Placed | تقديم الطلب |
| `orders.detail.historyPaid` | Paid by card | الدفع بالبطاقة |
| `orders.statusForm.title` | Change the status | تغيير الحالة |
| `orders.statusForm.lead` | In the next step you choose whether to email the customer. | في الخطوة التالية تختار إن كنت تريد مراسلة العميل. |
| `orders.statusForm.newStatus` | New status | الحالة الجديدة |
| `orders.statusForm.choose` | Choose a status | اختر حالة |
| `orders.statusForm.submit` | Review change | مراجعة التغيير |
| `orders.pagination.previous`, `next` | Previous, Next | السابق، التالي |

The board says "The customer gets an email when the status changes." That is only true when staff leave the box ticked,
so the line above replaces it (FR-005).

## Products

| Key | English | Arabic |
|-----|---------|--------|
| `products.form.sections.priceCategory` | Price, category and stock | السعر والفئة والمخزون |
| `photos.moveEarlier` | Move photo {n} earlier | تقديم الصورة {n} |
| `photos.moveLater` | Move photo {n} later | تأخير الصورة {n} |

A low stock label uses today's `dashboard.stock.stockCount` ("2 left"), and 0 uses `products.stock.levelOut`. `moveUp`
and `moveDown` go. "Remove photo" and the photo rules keep today's words; the board's shorter photo line leaves
out rules that still apply.

The delete question shows today's `products.delete.warning` under `confirmBody`.

## Reviews

| Key | English | Arabic |
|-----|---------|--------|
| `reviews.tabs.pendingCount` | Awaiting approval ({count}) | بانتظار الموافقة ({count}) |
| `reviews.count` | {count} reviews; one: 1 review | zero: لا تقييمات؛ one: تقييم واحد؛ two: تقييمان؛ few: {count} تقييمات؛ many: {count} تقييمًا؛ other: {count} تقييم |
| `reviews.publish` | Publish review | نشر التقييم |
| `reviews.reject` | Reject review | رفض التقييم |
| `reviews.takeDown` | Take down review | إزالة التقييم من المتجر |

The reason field keeps "Reason (for rejecting or taking down)", which covers both buttons. The warning in the list is
today's `contentRuleWarning`, with the word.

## Customers, coupons, occasions

| Key | English | Arabic |
|-----|---------|--------|
| `customers.since` | Customer since {date} | عميل منذ {date} |
| `customers.cardLine` | Joined {date} · {orders} | انضم في {date} · {orders} |
| `coupons.count` | {count} coupons; one: 1 coupon | zero: لا قسائم؛ one: قسيمة واحدة؛ two: قسيمتان؛ few: {count} قسائم؛ many: {count} قسيمة؛ other: {count} قسيمة |
| `coupons.cardMin` | {discount} · orders from {amount} | {discount} · للطلبات من {amount} |
| `coupons.cardUses` | Used {uses} of {limit} · until {date} | الاستخدام {uses} من {limit} · حتى {date} |
| `coupons.form.sections.code` | Code and discount | الرمز والخصم |
| `coupons.form.sections.limits` | Limits | الحدود |
| `occasions.description` | The eight occasions customers shop by. You can change their names and lines in both languages. | المناسبات الثماني التي يتسوّق العملاء حسبها. يمكن تغيير أسمائها وأوصافها باللغتين. |
| `occasions.edit` | Edit text | تعديل النص |

`{orders}` is today's `customers.detail.ordersCount`. The board marks a coupon's date, total uses and uses per customer
as optional; they are required today, so the fields don't say "optional" (FR-005).

## Text that goes

`panelTitle`, `nav.home`, `home.title`, `home.attention` if no heading uses it, `orders.detail.historyEmpty`,
`orders.statusForm.legend`, `orders.statusForm.current`, `orders.status.legend` if the choices don't use it as their
name, `products.stock.levelLow`, `photos.moveUp`, `photos.moveDown`, `occasions.productCount`,
`products.delete.title`. A key goes only after a search shows that nothing uses it, the header's account menu included.
