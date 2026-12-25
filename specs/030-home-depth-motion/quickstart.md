# Quickstart: checking the home page's depth and movement (030)

## Start

```bash
docker compose up -d db
npm run dev            # http://localhost:3000
```

Mock: https://claude.ai/artifact/FZtWN2Nn9xzaZWbTzqqLY1

## Look at the page once, next to the mock

`/en` and `/ar`, at 390 and 1440 wide. Fix what differs; report what stays different on purpose (plan.md lists the known
ones). Then one look at `/en/shop` for the footer.

## Things to try

| Check | Expected |
|-------|----------|
| Scroll from the top | The window stays; the sill with plants passes over it |
| Desktop, 1440 x 600, and a phone on its side | The window scrolls normally; its button can be reached |
| Tab back to the window's button from below | The page returns to the top and the button shows |
| Moments on desktop, at an even pace | The page never stops; all five photos pass; first and last stay longer |
| Moments on a phone | Swipe moves the photos; scrolling the page doesn't |
| Tap each flower until it comes round | The tag always matches; ten quick taps leave one flower |
| Set a shelf product's stock to 0 in admin | It leaves the shelf |
| Un-feature Tulip Carnival in admin | Sunset Tulips comes first in its place |
| Steps | Drawn once, then moving on hover, or in the middle of a phone's screen |
| Footer on `/en/shop` | Flowers lean from the cursor; links work; on a phone only a tap bends them |
| "Pause movement" | Sway, shadows and light stop; a tap on a flower still works |
| Reduced motion | Everything rests finished; the photo row moves by hand; a tapped flower is replaced |
| JavaScript off | Every photo, tag and link works |
| 320 to 1920 wide, both languages | No sideways page scrolling |
| Firefox or Zen | The same flow, smooth |

## Tests

After each task: `npm run typecheck`, `npm run lint`, and

```bash
npx vitest run tests/unit/shelf-places.test.ts tests/unit/garden-plan.test.ts tests/unit/moments-flow.test.ts tests/unit/one-layout-switch.test.ts tests/unit/no-old-brand.test.ts tests/unit/theme-contrast.test.ts tests/unit/messages-parity.test.ts tests/unit/no-physical-direction-classes.test.ts tests/unit/no-direct-formatting.test.ts
```

Before the commit:

```bash
npx playwright test tests/e2e/home.spec.ts tests/e2e/home-hero.spec.ts tests/e2e/layout.spec.ts tests/e2e/responsive.spec.ts tests/e2e/photo-zoom.spec.ts tests/e2e/style-guide.spec.ts tests/e2e/brand-board-match.spec.ts --no-deps
npx playwright test tests/e2e/stock-availability.spec.ts --no-deps
```

**Speed (SC-002, SC-003)**: a production build, before and after, as research R16 says, run on its own. After
merging, the live `/en` against the PageSpeed numbers recorded in T001.

The full suite runs once, before merging.
