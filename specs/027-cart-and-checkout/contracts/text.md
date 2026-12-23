# Contract: new and changed text (027)

Run `/humanizer` on the English lines before they go in. Anything not listed keeps today's words, including
every error and notice. `<em>` is the accent. Browser titles keep their own keys (`cart.title`,
`checkout.title`, `checkout.reviewTitle`, `orders.confirmation.title`).

## Cart

| Key (`cart.`) | English | Arabic |
|-----|---------|--------|
| `heading` | Your `<em>`cart`</em>` | سلة `<em>`التسوق`</em>` |
| `line.meta` | {category} · {price} each | {category} · {price} للقطعة |
| `giftBand` | Add a gift message at checkout and we write it on a card that travels with the flowers. | أضف رسالة إهداء عند إتمام الطلب، ونكتبها على بطاقة ترافق الأزهار. |
| `continueShopping` | Continue shopping | متابعة التسوق |
| `summary.waysToPay` | Pay by card or in cash on delivery | ادفع بالبطاقة أو نقدًا عند الاستلام |
| `empty.title` | Your cart is `<em>`empty`</em>` | سلتك `<em>`فارغة`</em>` |
| `empty.occasions` | Shop by occasion | تسوّق حسب المناسبة |

The item count uses `cart.summary.items`, which has all plural forms.

## Checkout

| Key (`checkout.`) | English | Arabic |
|-----|---------|--------|
| `detailsHeading` | Where should the flowers `<em>`go?`</em>` | إلى أين نرسل `<em>`الزهور؟`</em>` |
| `reviewHeading` | Review your `<em>`order`</em>` | مراجعة `<em>`طلبك`</em>` |
| `steps.done` (screen readers) | Completed | مكتملة |
| `gift.placeholder` | Write your message | اكتب رسالتك |
| `summary.delivery` | Delivery | التوصيل |
| `payment.methodLegend` | How would you like `<em>`to pay?`</em>` | كيف تودّ `<em>`الدفع؟`</em>` |
| `empty.title` | Your cart is `<em>`empty`</em>` | سلتك `<em>`فارغة`</em>` |
| `empty.occasions` | Shop by occasion | تسوّق حسب المناسبة |
| `coupon.notAdded` | We saved your details, but this code wasn't added. Continue without it, or try another one. | حفظنا بياناتك، لكن لم يُضَف هذا الرمز. تابع بدونه أو جرّب رمزًا آخر. |

`coupon.notAdded` follows today's reason (for example "This code has expired.") when a code stops working
between "Apply" and "Continue" (research R8). The line under the order button reuses `payment.cardNote`,
`recipientPays`, `buyerPays` and `nothingDue`.

## Order page

| Key (`orders.`) | English | Arabic |
|-----|---------|--------|
| `confirmation.placedTitle` | Thank you, your order is `<em>`placed`</em>` | شكرًا لك، `<em>`تم تقديم طلبك`</em>` |
| `confirmation.placedLead` | We'll email you as it moves along. Keep this number: the courier may ask for it. | سنراسلك بالبريد الإلكتروني عند كل مرحلة. احتفظ بهذا الرقم، فقد يطلبه المندوب. |
| `confirmation.heading` | Order `<em>`{number}`</em>` | الطلب `<em>`{number}`</em>` |
| `confirmation.delivery` | Delivery | التوصيل |
| `cancel.intro` | While your order is pending you can still cancel it. | يمكنك إلغاء طلبك ما دام قيد الانتظار. |
| `cancel.introPaid` | While your order is pending you can still cancel it. We'll refund your card payment. | يمكنك إلغاء طلبك ما دام قيد الانتظار، وسنعيد إليك مبلغ الدفع بالبطاقة. |

The delivery step still to come shows the date and time with the existing formats, so it needs no new text.

## Kept, although a board says it differently

| Board | Kept | Why |
|-------|------|-----|
| "The courier calls this number on the delivery day." | Today's hint, which also says how to write the number | FR-005 |
| "Coupon SPRING10" on the order | "Discount (SPRING10)" | One name for it everywhere |
| "We tie it on the morning of delivery" | Nothing | Spec, Assumptions |
| "200 characters left" | 250 | Spec, Assumptions |

## Removed

`cart.line.unitPrice`, `checkout.date.choose`, `checkout.coupon.heading`, `checkout.summary.payment`,
`checkout.summary.cashOnDelivery`, `orders.confirmation.numberHint` and any other key that nothing uses
after the change. Search for each one before deleting it.
