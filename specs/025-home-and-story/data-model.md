# Data Model: Home and Story Pages (025)

No database change, no migration, no new staff setting.

## 1. What each page reads (all existing)

| Page | Data | From |
|------|------|------|
| Home picks | `ProductCardView`: slug, name, price, `inStock`, `mainImage`, `hoverImage` (may be missing) | `getFeaturedProducts` + `localizeProductCard`, 4 at most |
| Home occasions | `OccasionView`: slug, name, description; the first 4 in store order | `getOccasions` + `localizeOccasion` |
| About delivery times | the enabled slots: key, start and end minute, last order minute | `readDeliveryConfig`, `slotLastOrderMinute` |
| About and Contact rules | `MAX_DELIVERY_DAYS_AHEAD`, `SAME_DAY_LEAD_MINUTES`, `PAYMENT_WINDOW_MINUTES` | `src/lib/checkout`, `src/lib/payments` |
| Contact details | email, phone, hours | `STORE_CONTACT` |

Home and About keep `revalidate = 300`, which gives the five minutes in SC-006.

## 2. New colour tokens

In `:root` of `globals.css`, `@theme inline` and `design-tokens.ts` (with a style guide label in both
languages).

| Token | Value | Used for |
|-------|-------|----------|
| `studio-dark` | `#1C1012` | behind the hero photo; shade inside the panes |
| `kraft-back` | `#CDAE80` | inside of the envelope and its open flap |
| `kraft-fold` | `#D3B585` | the closed flap |
| `drawing-leaf` | `#D3DBC8` | leaves in the step drawings |
| `drawing-petal` | `#E8B9B6` | petals in the step drawings |

Existing tokens for the rest: window bars `pomegranate`, sill `pomegranate-hover`, knobs `mullion`,
sage `accent`, card paper `card`, lines `border`.

New contrast pairs (4.5:1): `primary` on `accent`; `paper` at 0.86 and at 0.82 on `pomegranate`.

## 3. The strip's position (screen state only)

`src/lib/home/strip-position.ts`, a pure function used by the occasions and the picks:

`slideFromScroll(offset, maxOffset, count) -> index`

- `offset` is the distance scrolled. Its sign is ignored, so Arabic works.
- The result is the nearest of `count` positions spread evenly from 0 to `maxOffset`.
- Always from 0 to `count - 1`. It is 0 when nothing can scroll or `count` is 0 or 1.

The current occasion starts at 0 and changes on a tap, on keyboard use of a name, or when a swipe
settles on another photo. It isn't stored anywhere.
