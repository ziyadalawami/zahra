# Implementation Plan: Brand Foundation

**Branch**: `024-brand-foundation` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/024-brand-foundation/spec.md`

## Summary

Build the shared pieces of the new brand (colours, type, buttons, Z3 links, icon buttons, badge, focus
ring, arch logo, header, footer, dark page opening, kraft tag, product card, email layout, link
previews, style guide) so that each one measures the same as its canvas board, and remove every old
piece it replaces. The approach answers the four causes of the failed first try:

1. **Values come from the board files, not pictures.** The board styles are copied verbatim into
   [contracts/board-css/](contracts/board-css/), every number a piece needs is listed with its board
   rule in [contracts/pieces.md](contracts/pieces.md), and a Playwright measurement test compares the
   built pieces' computed styles with that list at 390 and 1440, in English and Arabic (research R2).
2. **One layout switch.** Board rules at the 900px container width become `lg:` (1024px); new pieces
   use no other breakpoint, and a guard test enforces it (R3).
3. **Replace, don't layer.** Each old piece is deleted in the task that adds its replacement, and a
   guard test fails on any leftover old colour, component or class (R18).
4. **Judge on a page, next to the board.** The work stops for the owner after each of four groups,
   with side-by-side checks at 390, 768, 1023, 1024 and 1440 in both languages, and every difference
   goes in [differences.md](differences.md) (R19, FR-030).

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node ≥ 24

**Primary Dependencies**: Next.js 16.4.6 (App Router), React 19.3.0, Tailwind CSS 4.3.3, shadcn/ui
on radix-ui 1.8.1, class-variance-authority, lucide-react 1.73.0, next-intl 4, sharp (share images),
Playwright (email logo, measurement test). No new package (R20).

**Storage**: none changed. `ProductCardView` gains `categoryName` from the existing query (data-model §4).

**Testing**: Vitest (unit, guard tests), Playwright (Chromium, `--no-deps` for the specs this change
touches, the new `brand-board-match.spec.ts`), axe through the existing helper.

**Target Platform**: the web store (Vercel), phones first; email clients for the order emails.

**Project Type**: web application (one Next.js project).

**Performance Goals**: no added weight on the first screen beyond the arch mark's SVG; the logo's
hover runs only on pointer devices; photo hovers keep using `transform` and `opacity` only.

**Constraints**: exact board values (FR-001); one switch at 1024px (FR-002); logical sides only
(FR-027); WCAG 2.2 AA contrast (FR-028); everything works without JavaScript except the logo's
hover (spec edge cases); reduced motion keeps only fades (FR-006, SC-007).

**Scale/Scope**: ~15 shared pieces; about 60 files touched (components, globals.css, tokens, messages,
email renderer, two scripts, style guide, tests); 9 pages switch from `PageIntro` to `PageOpening`;
pages not being redesigned keep their layouts.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* Constitution v1.6.0.

| Principle | How this plan meets it | Status |
|-----------|------------------------|--------|
| I. Bilingual by default | Every piece is checked in English and Arabic (FR-004); sides are logical (R9); the logo puts the page's language first; Arabic uses the same type sizes with no letter spacing (R5); twin-word keys are removed from both message files together (`messages-parity`). | Pass |
| II. Type safety & server validation | No new input. `categoryName` is typed on `ProductCardView`. The arch geometry is a pure typed module with tests. | Pass |
| III. Mobile-first, clear UX | Phone layout is the base style, desktop is the one `lg` switch (R3); 44px tap areas for icon buttons and small links (R12); keyboard focus ring on every piece (FR-015); loading states unchanged. | Pass |
| IV. Tested commerce logic | No price, stock or checkout rule changes. Removing "Add to cart" from cards moves the e2e cart helpers to the product page; the cart and checkout specs still run. | Pass |
| V. Build only what is specified | Only the spec's pieces. Fields, chips, tabs, tables, status labels, the search panel and the phone menu redesign wait for 026–029 (spec assumptions, clarification 3). No placeholder UI. | Pass |
| VI. Secure by default | No auth, data or header change. No new dependency. | Pass |
| VII. Visual design & content rules | The kit is the warm studio look the principle describes: pomegranate and gold, rose on light, kraft tags, the arch mark. shadcn/ui stays, themed through its tokens (R4). No faces or religious content added. | Pass |
| VIII. One currency, integer prices | Prices inside the kraft tag still go through `Price`/`formatStorePrice`. | Pass |

**Re-check after Phase 1**: still passes. One point to watch in VII: the constitution says "MUST
feel crafted by hand … never like a generic template"; the measurement test protects the board's
look, and the owner's four checks judge the feel.

## Project Structure

### Documentation (this feature)

```text
specs/024-brand-foundation/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1–R20
├── data-model.md        # tokens, contrast pairs, categoryName, the differences table
├── differences.md       # the list of differences (FR-005), D-01 to D-08 so far
├── quickstart.md        # how to check each group against its boards
├── contracts/
│   ├── pieces.md        # every piece's numbers with their board rule
│   └── board-css/       # verbatim copies of the board styles and markup (2026-12-17)
├── checklists/requirements.md
└── tasks.md             # next step (/speckit-tasks)
```

### Source Code (repository root)

```text
src/app/
├── globals.css                    # new tokens; Z3 link, kraft-tag dot, logo and opening CSS; old blocks removed
├── icon.svg, apple-icon.png, favicon.ico   # redrawn (npm run share:images)
└── [locale]/
    ├── style-guide/page.tsx       # rebuilt around the new pieces (R17)
    └── cart, checkout, checkout/review, occasions, privacy … pages   # PageIntro → PageOpening
src/components/
├── ui/button.tsx                  # kit variants and sizes (R12)
├── ui/icon-button.tsx             # new: 44px round icon button + badge slot
├── brand/
│   ├── arch-mark.tsx              # new: still mark
│   ├── animated-arch-mark.tsx     # new: header mark, opens on hover
│   ├── site-logo.tsx              # arch mark + "Zahra زهرة"
│   ├── link-stem.tsx              # new: the Z3 stem drawing
│   └── (deleted) animated-bloom-mark, bloom-shape, botanical-marks, twin-word
├── layout/
│   ├── site-header.tsx            # kit header (R7); search box removed from it
│   ├── nav-link.tsx               # Z3
│   ├── text-link.tsx              # new: single links with Z3, in-sentence links
│   ├── site-footer.tsx            # live footer + arch mark, palette, Z3 (R13)
│   └── page-opening.tsx           # new: replaces src/components/page-intro.tsx (deleted)
├── catalog/
│   ├── kraft-tag.tsx              # new (R11)
│   ├── product-card.tsx           # kit card, no add-to-cart or stars (R11)
│   └── product-grid.tsx           # kit grid
└── home/, about/, contact/        # twin words removed; bloom → arch mark (layouts stay for 025)
src/lib/
├── design-tokens.ts               # new token list and contrast pairs
├── brand/arch-mark-geometry.ts    # new pure module (replaces bloom-geometry.ts)
├── brand/link-stem-geometry.ts    # new pure module (the Z3 path)
├── catalog/localize.ts            # categoryName
└── email/render.ts, email-theme.ts   # board email layout (R15)
src/i18n/twin-translations.ts      # deleted
messages/en.json, messages/ar.json # twin keys removed; new labels (sold out tag, badge, opening)
scripts/render-email-logo.ts, scripts/render-share-images.ts   # draw the arch mark
tests/
├── unit/theme-contrast.test.ts    # new pairs, see-through colours mixed first
├── unit/arch-mark-geometry.test.ts, link-stem-geometry.test.ts   # new
├── unit/one-layout-switch.test.ts, no-old-brand.test.ts           # new guards
├── unit/bloom-geometry.test.ts    # deleted
├── e2e/brand-board-match.spec.ts  # new measurement test
├── e2e/helpers/board-values.ts    # new value table (from contracts/pieces.md)
└── e2e/helpers/cart.ts, shop.ts, wishlist.ts …   # add from the product page, not the card
CLAUDE.md                          # design-system section rewritten (FR-026)
```

**Structure Decision**: one Next.js project, as today. New pieces go in the existing feature folders
(`brand/`, `layout/`, `catalog/`, `ui/`), and pure rules in `src/lib/brand/` with unit tests.

## The four groups (FR-030)

Each group ends with: fast checks, the measurement test for the group, side-by-side pictures at
390 / 768 / 1023 / 1024 / 1440 in EN and AR, rows in `differences.md`, then **stop for the owner**.

1. **Colours, type, buttons, links**: tokens and contrast test; type scale; `Button`; `IconButton`
   and badge; focus ring; Z3 `NavLink` and `TextLink`; in-sentence links; `no-old-brand` and
   `one-layout-switch` guards; the style guide's sections for these.
2. **Logo, header, footer**: arch geometry and marks; `SiteLogo`; `SiteHeader` (search box out,
   basket icon, account icon); `SiteFooter`; bloom pieces deleted; twin words removed (they sit in
   the headings these pages share).
3. **Page opening, kraft tag, product card**: `PageOpening` on the 9 pages, `PageIntro` deleted;
   `KraftTag`; `ProductCard` and grid, `categoryName`; cart e2e helpers moved to the product page.
4. **Emails, link previews, style guide, docs**: email layout and logo PNG; share images and icons;
   the rest of the style guide; CLAUDE.md design-system section; full checks before merging.

## Tests

- **Unit (new)**: `arch-mark-geometry`, `link-stem-geometry`, `one-layout-switch`, `no-old-brand`.
- **Unit (changed)**: `theme-contrast` (new tokens and pairs, see-through colours mixed over their
  ground), `messages-parity`, `bloom-geometry` deleted.
- **E2E (new)**: `brand-board-match.spec.ts`, one `describe` per group.
- **E2E (changed)**: helpers that add to the cart from a card; specs that looked for the card's
  button, stars or stock badge (`cart`, `shop`, `filters`, `occasions`, `search`, `stock-availability`,
  `product`, `photo-zoom`, `wishlist`, `offline-forms`, `admin-photos`); specs that looked for twin
  words or the old header search box (`home-hero`, `search`, `layout`, `responsive`); `style-guide`,
  `order-emails`.
- **Before the implementation commit**: those specs with `--no-deps`. **Before merging into
  `redesign`**: `/simplify`, then the full suite (`npm run test`, `npm run test:e2e`).

## Complexity Tracking

No constitution violations to justify.
