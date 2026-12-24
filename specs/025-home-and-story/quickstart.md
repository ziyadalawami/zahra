# Quickstart: checking Home and Story Pages (025)

## Start

```bash
docker compose up -d db
npm run dev            # http://localhost:3000
```

Boards: https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq (Home, Arabic, and About and Contact pages).

## Look at each page once, next to its board

Open `/en`, `/ar`, `/en/about`, `/en/contact` and `/en/privacy` at 390 and 1440 wide, then the Arabic
story pages. Fix what differs; report what stays different on purpose (plan.md lists the known ones).

## Things to try

| Check | Expected |
|-------|----------|
| Home at 390 x 664 and 390 x 844, both languages | The whole "Shop bouquets" button shows without scrolling |
| Home at 820 wide: tap the last occasion, then swipe back | Name, photo, text, dots and link always agree |
| Swipe a pick on a phone, then tap it | The second photo shows, then the product page opens |
| Tab through a pick on desktop | One stop for the product, one for the heart |
| Scroll to the gift card | The string unties, the flap opens, the card rises; the button goes to the shop |
| Turn a delivery slot off in admin | It leaves About's table; with all off, the section goes |
| Contact | The first answer is open; the phone number shows and reads left to right in Arabic |
| Privacy at 1440 | A link in "On this page" lands with the heading below the header |
| 320 wide, every page | No sideways page scrolling |
| JavaScript off | All text shows, every occasion can be opened, the envelope is open |
| Reduced motion | Nothing slides or unfolds |

## Tests

After each task: `npm run typecheck`, `npm run lint`, and

```bash
npx vitest run tests/unit/strip-position.test.ts tests/unit/one-layout-switch.test.ts tests/unit/no-old-brand.test.ts tests/unit/theme-contrast.test.ts tests/unit/messages-parity.test.ts tests/unit/no-physical-direction-classes.test.ts tests/unit/no-direct-formatting.test.ts
```

Before the commit:

```bash
npx playwright test tests/e2e/home.spec.ts tests/e2e/home-hero.spec.ts tests/e2e/story-pages.spec.ts tests/e2e/photo-zoom.spec.ts tests/e2e/responsive.spec.ts tests/e2e/layout.spec.ts tests/e2e/wishlist.spec.ts tests/e2e/style-guide.spec.ts tests/e2e/brand-board-match.spec.ts --no-deps
```

**Speed (SC-007)**: with a production build, measure the four pages with Playwright's
Chromium at 390x844, slowed down through its developer tools connection (CPU 4x, 1.6 Mbps down, 150 ms
delay), before and after the change. Take the middle of three runs. Largest contentful paint and layout shift must be no worse.

The full suite runs once, before merging.
