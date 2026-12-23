# Contract: new and changed text (028)

Run `/humanizer` on the English lines before they go in. Anything not listed keeps today's words, including
every error, notice and question. `<em>` is the accent. Browser titles keep their own plain keys (FR-007), so a heading
with an accent gets a new `heading` key beside `title` where both are needed.

## Account

| Key | English | Arabic |
|-----|---------|--------|
| `account.pageHeading` | My `<em>`account`</em>` | `<em>`حسابي`</em>` |
| `account.addressForm.addHeading` | Add an `<em>`address`</em>` | إضافة `<em>`عنوان`</em>` |
| `account.addressForm.editHeading` | Edit `<em>`address`</em>` | تعديل `<em>`العنوان`</em>` |
| `account.password.heading` | Password | كلمة المرور |

`account.password.setHeading` goes: both kinds of account now say "Password". "Log out" uses today's `accountMenu.logOut`
and `loggingOut`.

## My orders

| Key (`orders.`) | English | Arabic |
|-----|---------|--------|
| `heading` | My `<em>`orders`</em>` | `<em>`طلباتي`</em>` |
| `number` | Order {number} | الطلب {number} |
| `count` | one: Showing 1 order; other: Showing all {count} orders | zero: لا توجد طلبات؛ one: عرض طلب واحد؛ two: عرض طلبين؛ few: عرض {count} طلبات؛ many: عرض {count} طلبًا؛ other: عرض {count} طلب |
| `empty.title` | No orders `<em>`yet`</em>` | لا توجد طلبات `<em>`بعد`</em>` |
| `empty.occasions` | Shop by occasion | تسوّق حسب المناسبة |

The Arabic board writes the number as a word ("الأربعة"). The site writes digits, which work for any count.

## Wishlist

| Key (`wishlist.`) | English | Arabic |
|-----|---------|--------|
| `heading` | My `<em>`wishlist`</em>` | قائمة `<em>`أمنياتي`</em>` |
| `empty.title` | Your wishlist is `<em>`empty`</em>` | قائمة أمنياتك `<em>`فارغة`</em>` |

"Sold out" on the button is the kraft tag's own text.

## Reviews

| Key (`reviews.`) | English | Arabic |
|-----|---------|--------|
| `mine.pageHeading` | My `<em>`reviews`</em>` | `<em>`تقييماتي`</em>` |
| `mine.readyHeading` | Ready to `<em>`review`</em>` | جاهزة `<em>`للتقييم`</em>` |
| `mine.heading` | Your `<em>`reviews`</em>` | `<em>`تقييماتك`</em>` |
| `mine.deliveredOn` | Delivered {date} | تم التوصيل في {date} |
| `reason.editAgain` | Edit it to send it again. | عدّله لإرساله مرة أخرى. |
| `form.title` | Review `<em>`{product}`</em>` | تقييم `<em>`{product}`</em>` |
| `form.editTitle` | Edit your review of `<em>`{product}`</em>` | تعديل تقييمك لـ `<em>`{product}`</em>` |
| `form.crumbWrite` | Write a review | اكتب تقييمًا |
| `form.crumbEdit` | Edit your review | عدّل تقييمك |
| `form.addPhoto` | Add photo | أضف صورة |
| `form.newPhoto` | New | جديدة |
| `form.cancel` | Cancel | إلغاء |

## Login pages

| Key (`auth.`) | English | Arabic |
|-----|---------|--------|
| `login.heading` | Welcome `<em>`back`</em>` | أهلًا `<em>`بعودتك`</em>` |
| `login.lead` | Your orders, addresses and saved flowers, in one place. | طلباتك وعناوينك وأزهارك المحفوظة في مكان واحد. |
| `signUp.heading` | Create an `<em>`account`</em>` | إنشاء `<em>`حساب`</em>` |
| `signUp.lead` | Keep your orders, addresses and wishlist in one place. | احتفظ بطلباتك وعناوينك وقائمة أمنياتك في مكان واحد. |
| `checkEmail.heading`, `forgotPassword.sentHeading` | Check your `<em>`email`</em>` | تحقّق من `<em>`بريدك الإلكتروني`</em>` |
| `checkEmail.lead` | One more step, then you're in. | خطوة واحدة ويصبح حسابك جاهزًا. |
| `checkEmail.spamTip` | Can't find it? Look in your spam folder, or send it again. | لم تجد الرسالة؟ ابحث في مجلد الرسائل غير المرغوب فيها، أو أعد إرسالها. |
| `forgotPassword.heading` | Forgot your `<em>`password?`</em>` | نسيت `<em>`كلمة المرور؟`</em>` |
| `resetPassword.heading` | Choose a new `<em>`password`</em>` | اختر `<em>`كلمة مرور جديدة`</em>` |
| `resetPassword.changedHeading` | Password `<em>`changed`</em>` | تم `<em>`تغيير كلمة المرور`</em>` |
| `resetPassword.invalidHeading`, `verifyEmail.invalidHeading` | Link `<em>`not valid`</em>` | الرابط `<em>`غير صالح`</em>` |
| `verifyEmail.verifiedHeading` | Your email is `<em>`verified`</em>` | تم `<em>`تأكيد بريدك الإلكتروني`</em>` |
| `verifyEmail.alreadyVerifiedHeading` | Already `<em>`verified`</em>` | تم التأكيد `<em>`مسبقًا`</em>` |
| `verifyEmail.expiredHeading` | Link `<em>`expired`</em>` | انتهت `<em>`صلاحية الرابط`</em>` |
| `verifyEmail.browseShop` | Browse the shop | تصفّح المتجر |

The address in `checkEmail.sentTo` and `forgotPassword.sentBody` gets a tag for medium weight and left-to-right text; the
words stay. `forgotPassword.intro` becomes the line in the opening.

## Error pages

| Key | English | Arabic |
|-----|---------|--------|
| `notFound.description` | Sorry, we could not find the page you were looking for. This bud hasn't opened yet. | عذرًا، لم نتمكن من العثور على الصفحة التي تبحث عنها. هذا البرعم لم يتفتّح بعد. |
| `errorPage.heading` | Something `<em>`went wrong`</em>` | حدث `<em>`خطأ ما`</em>` |
| `errorPage.connectionTitle` | We couldn't reach `<em>`the store`</em>` | تعذّر الوصول إلى `<em>`المتجر`</em>` |

`errorPage.title` stays for the browser tab of the page without a header.

## Kept although a board says it differently

| Board | Site keeps | Why |
|-------|------------|-----|
| "Please show only the flowers: no faces." | The full rule, with no religious content | Constitution VII |
| "At least 8 characters" under the new password | "…, different from your current password." | It is a rule (FR-005) |
| "Not published because …" | "Why it wasn't published: …" | Today's reasons are written to follow it |
| "Delivery Thursday 17 December", "Delivered 30 November" | The site's date formats, with the year | 019: one set of date rules |
| "Your account" as the name of the account links | Today's name for that row | Same meaning |

## Removed

`auth.eyebrow`, `account.addressForm.back`, `account.password.setHeading`, and any key the build leaves unused.
