# Contract: text

Only lines that change or are new. Everything else keeps today's text, including photo descriptions,
search titles and descriptions. `<em>` marks the accent word.

## Home

| Key (`home.`) | English | Arabic |
|---------------|---------|--------|
| `featured.body` | Our favourites from the studio right now. | أكثر ما نحبه في مشغلنا الآن. |
| `occasions.shopThese` (new) | Shop these flowers | تسوّق هذه الأزهار |
| `occasions.namesLabel` (new, screen readers) | Occasions | المناسبات |
| `steps.body` (new) | Every bouquet follows the same four steps in our studio. | تمر كل باقة بالخطوات الأربع نفسها في مشغلنا. |
| `note.title` | Your words, `<em>`on a card`</em>` | كلماتك `<em>`على بطاقة`</em>` |
| `note.body` | Add a gift message at checkout and we will tuck it in on a card. | أضف رسالة إهداء عند إتمام الطلب وسنضعها في بطاقة مع الباقة. |
| `note.sampleLine1` (new) | Welcome to your new home. | أهلًا بك في بيتك الجديد. |
| `note.sampleLine2` (new) | Fill it with flowers. | املأه بالزهور. |
| `note.sampleSign` (new) | Love, Omar | مع محبتي، عمر |

The home Arabic comes from the `ArHome` board.

## About

| Key (`about.`) | English | Arabic (new) |
|----------------|---------|--------------|
| `body` | We choose every stem for its colour and scent, tie each bouquet in our studio, and send it on the day you pick, with your words on a card. | نختار كل ساق لِلونها ورائحتها، وننسّق كل باقة في الاستوديو، ونرسلها في اليوم الذي تختاره ومعها كلماتك على بطاقة. |
| `journey.body` (new) | Four steps, the same for every order, from a single stem to a full basket. | أربع خطوات لا تتغير مع كل طلب، من ساق واحدة إلى سلة كاملة. |
| `delivery.body` (replaces `delivery.ahead`) | Book any day up to {days} days ahead. Same-day orders close {hours} hours before each slot starts. | احجز أي يوم حتى {days} مقدمًا. يُغلق باب الطلب لليوم نفسه قبل {hours} من بدء كل موعد. |

## Contact

| Key (`contact.`) | English | Arabic |
|------------------|---------|--------|
| `waysLabel` (new, screen readers) | Ways to reach us | طرق التواصل معنا |
| `help.items.delivery.answer` | unchanged | Same sentence, with proper plural forms for the days and hours ("ساعتين", not "2 ساعة") |

The board words the tracking, cancelling and payment answers differently. Those are facts, so today's
text stays (FR-005).

## Privacy

| Key (`privacy.`) | English | Arabic |
|------------------|---------|--------|
| `contentsLabel` (new) | On this page | في هذه الصفحة |

## Rules

- `{days}` and `{hours}` are numbers written with `latn`, with English plurals and all six Arabic
  plural forms.
- Run `/humanizer` on the new English lines while building. The owner reads the Arabic.
