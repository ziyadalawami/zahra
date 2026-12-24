# Contract: sections

Sizes, spacing and layout come from the board file named in each heading. This page lists only what the
board can't say: the component, the behaviour and the hooks. Board rules inside
`@container (min-width: 900px)` become `lg:`.

Every section keeps `aria-labelledby` its heading. Text widths and side gutters come from `page-wrap`.

## Home (`boards/Final.dc.html`, Arabic `boards/ArHome.dc.html`)

| Section | Component, `data-slot` | Behaviour |
|---------|------------------------|-----------|
| Shop window | `HomeHero`, `home-hero` | One h1, one photo, one link. Desktop: the words lie over the photo's foot, 22/56/22 panes, both names in the top middle pane (`aria-hidden`, page's language first). Phones: three small panes over one large one, a sill, then the words. Height: research R3. |
| Gallery | `FlowerGallery`, `home-gallery` | Five photos by named grid areas (`n w k` / `b w p`), mirrored in Arabic. Keeps `photo-zoom`. |
| Occasions | `ShopByOccasion`, `home-occasions` | Desktop: rows (`occasion-tile`) with the arched photo. Phones: `OccasionStrip` (`occasion-strip`), research R4 and R5. "See all occasions" is a button beside the heading on desktop and a link under the main button on phones. |
| Picks | `FeaturedProducts`, `home-featured` | `PickCard`, research R7. Left out when there are none. The heading column sticks on desktop. |
| Steps | `StudioSteps`, `home-steps` | An `<ol>` of four, still. Phone rows alternate sides. |
| Gift card | `NoteBand`, `home-note` | Research R8. The h2 and text sit above the envelope; the button below goes to `/shop`. |

**Buttons on phones and tablets** (the board's `.fit`): full width while the column is under 600px, natural
width above it. This is a width rule in CSS, not a second layout switch.

## About (`boards/StoryAbout.dc.html`)

| Section | Component, `data-slot` | Behaviour |
|---------|------------------------|-----------|
| Opening | `AboutHero`, `about-hero` | `PageOpening flush`; the photo starts in the band and ends on paper. The photo loads early. |
| Steps | `AboutJourney`, `about-journey` | An `<ol>` holding photo, number, title and text together. Dotted thread behind the photos on desktop. Keeps `photo-zoom`. |
| Delivery times | `AboutDelivery`, `about-delivery` | Research R12. |
| Close | `AboutClose`, `about-close` | Dark section, gold arch mark, buttons to `/shop` and `/occasions`. |

## Contact (`boards/StoryContact.dc.html`)

| Section | Component, `data-slot` | Behaviour |
|---------|------------------------|-----------|
| Opening | `ContactIntro`, `contact-intro` | `PageOpening` with `ArchWindow` as its `media`. |
| Ways to reach us | `ContactWays`, `contact-ways` | A list of four. Email has a `mailto:` button, phone a `tel:` button. The number shows in `<bdi dir="ltr">`; so does the email. |
| Quick answers | `ContactHelp`, `contact-help` | Native `<details>`, the first with `open`. Keeps the opening motion; the board's chevron replaces the plus and turns. "Go to My orders" is a dark button. |

## Privacy (`boards/StoryPrivacy.dc.html`)

| Section | Component, `data-slot` | Behaviour |
|---------|------------------------|-----------|
| Opening | `PageOpening`, `privacy-intro` | As today, with the date. |
| On this page | `PrivacyContents`, `privacy-contents` | `<nav>` with links to `#collect`, `#use`, `#share`, `#google`, `#cookies`, `#keep`. From 1024px only; sticks below the header. |
| Notice | in the page, `privacy-demo` | Kraft-light box with an `h2`. |
| Sections | in the page | Six, numbered with `formatCount`; the numbers are `aria-hidden`. |

## Removed

`in-view-stage.tsx`, `steps-hover.tsx`, `step-illustrations.tsx`, `flower-drawings.tsx` (when unused),
and the CSS for the steps' motion, the wax seal, `hero-shade` and the arch window's outline, once
nothing uses them. Add the removed component names to `no-old-brand.test.ts`. Remove message keys that nothing reads.
