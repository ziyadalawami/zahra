# Contract: new and changed text (026)

Run `/humanizer` on the English lines before they go in. Anything not listed keeps today's words.
`<em>` is the accent. `N` stands for `{count, number, latn}` and `H` for `{hours, number, latn}`.

## Shop

| Key | English | Arabic |
|-----|---------|--------|
| `shop.heading` | Shop `<em>`flowers and plants`</em>` | تسوّق `<em>`الزهور والنباتات`</em>` |
| `shop.categoryHeadings.bouquets` | {category}, `<em>`tied by hand`</em>` | {category} `<em>`ننسّقها يدويًا`</em>` |
| `shop.categoryHeadings.singleFlowers` | {category}, `<em>`stem by stem`</em>` | {category}، `<em>`ساقًا بعد ساق`</em>` |
| `shop.categoryHeadings.plants` | {category}, `<em>`potted and ready`</em>` | {category} `<em>`جاهزة في أصصها`</em>` |
| `shop.categoryHeadings.giftBoxes` | {category}, `<em>`ready to give`</em>` | {category} `<em>`جاهزة للإهداء`</em>` |
| `shop.tabCount` (screen readers) | one: N product; other: N products | zero: لا منتجات; one: منتج واحد; two: منتجان; few: N منتجات; many: N منتجًا; other: N منتج |
| `filters.color` | Colour | اللون (no change) |
| `shop.fewMatches.title` | one: One product left with these filters; other: N products left with these filters | one: بقي منتج واحد مع هذه التصفية; two: بقي منتجان مع هذه التصفية; few: بقيت N منتجات مع هذه التصفية; many: بقي N منتجًا مع هذه التصفية; zero, other: بقي N منتج مع هذه التصفية |
| `shop.fewMatches.body` | Remove a filter to see more. | أزل أحد الخيارات لترى المزيد. |
| `shop.fewMatches.clear` | Clear all filters | امسح التصفية كلها |
| `shop.sameDay.label` | Same-day delivery | التوصيل في اليوم نفسه |
| `shop.sameDay.title` | one: Order one hour before a slot, …; other: Order H hours before a slot, `<em>`it arrives today`</em>` | one: اطلب قبل الموعد بساعة، …; two: اطلب قبل الموعد بساعتين، …; few: … بـH ساعات، …; many, zero, other: … بـH ساعة، `<em>`ويصل اليوم`</em>` |
| `shop.sameDay.link` | See delivery times | اعرض مواعيد التوصيل |

`Bouquets` and the other names come from the database as `{category}`. A category without its own line
shows just its name.

## Occasions

| Key (`occasions.`) | English | Arabic |
|-----|---------|--------|
| `headings.wedding` | Flowers for `<em>`a wedding`</em>` | أزهار `<em>`للزفاف`</em>` |
| `headings.newHome` | Flowers for `<em>`a new home`</em>` | أزهار `<em>`للمنزل الجديد`</em>` |
| `headings.graduation` | Flowers for `<em>`graduation`</em>` | أزهار `<em>`للتخرّج`</em>` |
| `headings.newBaby` | Flowers for `<em>`a new baby`</em>` | أزهار `<em>`للمولود الجديد`</em>` |
| `headings.getWellSoon` | Flowers to say `<em>`get well soon`</em>` | أزهار `<em>`مع تمنيات الشفاء`</em>` |
| `headings.thankYou` | Flowers to say `<em>`thank you`</em>` | أزهار `<em>`لتقول شكرًا`</em>` |
| `headings.sympathy` | Flowers for `<em>`sympathy`</em>` | أزهار `<em>`للمواساة`</em>` |
| `headings.justBecause` | Flowers `<em>`just because`</em>` | أزهار `<em>`بلا مناسبة`</em>` |
| `others` | Other `<em>`occasions`</em>` | مناسبات `<em>`أخرى`</em>` |
| `close.title` | No reason `<em>`at all?`</em>` | بلا أي `<em>`مناسبة؟`</em>` |
| `close.body` | Browse everything in the studio, from a single stem to a full basket. | تصفّح كل ما في الاستوديو، من ساق واحدة إلى سلة كاملة. |

The board says "this week"; the site doesn't change weekly, so it goes. The description under an
occasion's heading is the staff's own text; the board's added sentence about delivery stays out.

## Product

| Key | English | Arabic |
|-----|---------|--------|
| `product.occasions` | For | مناسبة لـ |
| `product.delivery.sameDay` | Same-day delivery when you order {one: one hour; other: H hours} before a slot starts | توصيل في اليوم نفسه عند الطلب قبل {one: ساعة; two: ساعتين; few: H ساعات; many, zero, other: H ساعة} من بدء الموعد |
| "Add to cart" button when sold out | Sold out (`catalog.soldOut`, in place of `catalog.outOfStock`) | نفدت الكمية |
| `product.related.title` | You may `<em>`also like`</em>` | قد `<em>`يعجبك أيضًا`</em>` |
| `product.related.seeAll` | See all in {category} | عرض كل ما في {category} |
| `flowerInfo.title` | Flower `<em>`info`</em>` | معلومات `<em>`الزهور`</em>` |
| `flowerInfo.lifespanLabel` | How long it lasts (no change) | مدة بقائها (no change) |
| `flowerInfo.meaningLabel` | What it says | ماذا تقول |
| `flowerInfo.careLabel` | Caring for them | نصائح العناية (no change) |

The board says "Lasts in the vase", which is wrong for a potted plant, so today's label stays. "See all
in Bouquets" works with any category name; the board's "See all bouquets" would need its own line for
each one.

## Privacy

Added at the end of `privacy.sections.cookies.body`, with `LAST_UPDATED` set to the day it is built:

- English: Your recent searches are kept on your own device, not with us, and you can clear them in the search panel.
- Arabic: أما عمليات بحثك الأخيرة فتُحفظ على جهازك وحده ولا نحتفظ بها لدينا، ويمكنك مسحها من لوحة البحث.

## Reviews

| Key (`reviews.`) | English | Arabic |
|-----|---------|--------|
| `section.allHeading` | Reviews of `<em>`{product}`</em>` | تقييمات `<em>`{product}`</em>` |
| `spread.label` | Rating summary | ملخص التقييمات |
| `spread.outOf` | out of 5 | من 5 |
| `spread.stars` | one: 1 star; other: N stars | one: نجمة واحدة; two: نجمتان; few: N نجوم; many: N نجمة; zero, other: N نجمة |
| `spread.count` (screen readers) | one: N review; other: N reviews | zero: لا تقييمات; one: تقييم واحد; two: تقييمان; few: N تقييمات; many: N تقييمًا; other: N تقييم |
| `newestFirst` | Newest first | الأحدث أولًا |
| `crumb` | Reviews | التقييمات |

## Search

| Key (`search.`) | English | Arabic |
|-----|---------|--------|
| `close` | Close search | إغلاق البحث |
| `resultCount` | one: N product; other: N products | one: منتج واحد; two: منتجان; few: N منتجات; many: N منتجًا; zero, other: N منتج |
| `searching` | Searching… | جارٍ البحث… |
| `noMatch` | Nothing matches “{query}”. Try another word, or start from an occasion. | لا شيء يطابق «{query}». جرّب كلمة أخرى أو ابدأ من مناسبة. |
| `failed` | We can't show results here right now. Press Enter to search the shop. | لا يمكننا عرض النتائج هنا الآن. اضغط Enter للبحث في المتجر. |
| `seeAll` | See all results | عرض كل النتائج |
| `recent` | Recent searches | عمليات البحث الأخيرة |
| `clearRecent` | Clear | مسح |
| `byOccasion` | Shop by occasion | تسوّق حسب المناسبة |

The menu reuses `nav.*`, the account links' text, `contact.districtValue` and `contact.hoursValue`.

## Rules

- Both files get every key; Arabic plurals have all six forms.
- Numbers and times go through `locale-format.ts` or `{x, number, latn}`.
- Search titles and descriptions of every page stay as they are. `shop.title`, `occasions.title` and plain
  product names are still used there.
- Keys nothing uses any more are deleted.
