# Tasks: Brand Foundation

**Input**: Design documents from `specs/024-brand-foundation/`

**Prerequisites**: plan.md, spec.md, research.md (R1–R20), data-model.md, contracts/pieces.md,
contracts/board-css/, differences.md, quickstart.md

**Tests**: Included. The constitution and `CLAUDE.md` require unit tests for rules and e2e tests for
main flows, and the plan adds a measurement test (research R2) and two guard tests (R3, R18).

**Organization**: Phases follow the owner's **four groups** (FR-030), and each phase holds the tasks of
one user story. The work **stops at the end of each group** (tasks marked 🛑) until the owner has
checked it on the dev server next to its boards. Do not start the next group before that.

| Group | Phases | Stories |
|-------|--------|---------|
| 1. Colours, type, buttons, links | 1, 2, 3, 4 | US1 (setup), US2, US4 |
| 2. Logo, header, footer | 5 | US3 |
| 3. Page opening, kraft tag, product card | 6, 7 | US5, US6 |
| 4. Emails, previews, style guide, docs | 8, 9, 10 | US7, US8, polish |

## Rules for every task (from the failed first try)

- **Take each value from [contracts/pieces.md](contracts/pieces.md)** and its board file in
  [contracts/board-css/](contracts/board-css/). Never from a picture, the old site, or the nearest
  Tailwind step: write the exact number (`h-[52px]`), or the token.
- **Only the phone style and `lg:`** in every file this feature creates or rewrites. No `sm:`, `md:`,
  `xl:`, `2xl:` (research R3).
- **Start and end, never left and right** (`ps-`, `pe-`, `start-`, `end-`, `rounded-s-`,
  `inset-inline-start`) (research R9).
- **Replace, don't layer**: delete the old piece in the same task that adds its replacement (R18).
- **Every difference from a board goes in [differences.md](differences.md)** with a D-number, never
  fixed or kept silently (FR-005).
- **Fast checks after each task** (CLAUDE.md): `npm run typecheck`, `npm run lint`, and the unit
  tests the task touched, plus the guard tests for UI changes.
- **No literal text in JSX**: every new label goes into both `messages/en.json` and
  `messages/ar.json`.
- Before writing code that uses a Next.js API beyond plain components, read the matching guide in
  `node_modules/next/dist/docs/` (AGENTS.md).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1–US8 from spec.md

---

## Phase 1: Setup (Group 1)

**Purpose**: The measurement and guard tests exist before any piece is built, so every later task
can be checked against the boards from its first line of code.

- [ ] T001 [P] Create the value table `tests/e2e/helpers/board-values.ts`: a typed list of `{ group, piece, selector, page, width: 390 | 1440, locale, property, expected, diff?: "D-nn" }` entries, written from [contracts/pieces.md](contracts/pieces.md) for group 1 (type scale, buttons in each kind and size, icon button, badge, focus ring, link stem, in-sentence link). Colours as `rgb(...)` strings as `getComputedStyle` returns them. Leave groups 2–4 as empty arrays to fill in their phases.
- [ ] T002 Create `tests/e2e/brand-board-match.spec.ts`: one `test.describe` per group (`"group 1: colours, type, buttons, links"` … `"group 4: emails, previews, style guide"`). Each test sets the viewport (390×844 or 1440×900), opens the entry's page in `en` and `ar`, reads `getComputedStyle` (or the element's box for sizes) for each entry and compares with `expected`; entries with `diff` are skipped with the D-number in the message. Add one test per group that opens the group's pages at 320, 390, 768, 1023, 1024 and 1440 in both languages and fails if `document.documentElement.scrollWidth` is larger than the window's width (SC-004). Use the existing e2e helpers for the base URL and the `X-Forwarded-For` IP.
- [ ] T003 [P] Create the guard test `tests/unit/one-layout-switch.test.ts`: a list `NEW_PIECE_FILES` (start with the files of group 1, add each later group's files in its phase) and a check that none of them contains `sm:`, `md:`, `xl:` or `2xl:` (research R3).
- [ ] T004 [P] Create the guard test `tests/unit/no-old-brand.test.ts`: scan every file in `src/` (and `scripts/`) and fail on the removed colours `#74625f`, `#eee1dc`, `#f8e7e4`, `#7d3a45`, `#5f7357`, `#f5eeea`, `#b42318`, `#3f4c3d` (any case), the classes `text-leaf`, `bg-leaf`, `border-leaf`, and the button variants `variant="secondary"` and `variant="link"`. Keep a second list, `REMOVED_COMPONENTS` (`PageIntro`, `PageEyebrow`, `PAGE_TITLE_CLASSES`, `TwinWord`, `getTwinLocale`, `BloomMark`, `AnimatedBloomMark`, `BloomShape`, `bloom-geometry`), that each later phase switches on as it deletes them (`it.skip` until then, with the phase named).

---

## Phase 2: Foundational (Group 1): tokens and type

**Purpose**: The colours, type, corners and page frame every piece uses (research R4, R5;
data-model §1–3). Blocks every story.

- [ ] T005 Rewrite the `:root` block of `src/app/globals.css` to the token table in [data-model.md](data-model.md) §1: the shadcn roles with their new values, the brand tokens (`pomegranate`, `pomegranate-hover`, `mullion`, `paper`, `ink`, `gold`, `kraft`, `kraft-light`, `blush-soft`, `photo-ground`, `email-page`, `email-foot`), `--border: rgba(58, 30, 36, 0.14)`, `--input` kept at `#958581` (D-08), `leaf` removed; map every new token in `@theme inline` (`--color-pomegranate: var(--pomegranate)` …); keep `--radius: 0.5rem`, `--ease-out`, `--ease-photo`, `--ease-drawer`; add `--wrap-max: 1440px`. Remove `--shadow-soft` only if nothing uses it (grep first).
- [ ] T006 Rewrite `COLOR_TOKENS` and `CONTRAST_PAIRS` in `src/lib/design-tokens.ts` to the same values and the pairs in [data-model.md](data-model.md) §2 (add a `group: "brand"` entry for each brand token; see-through pairs as `{ foreground, alpha, background }`); rewrite `TYPE_SCALE` to the kit's `h1`, `h2`, `h3`, lead, body, label (research R5) and drop `RADIUS_SCALE` steps that are no longer used (keep 8px and full).
- [ ] T007 Update `tests/unit/theme-contrast.test.ts`: read hex and `rgba()` values from `:root`; skip the `border` token in the hex check; for a pair with `alpha`, mix the foreground over the background before computing the ratio; keep the 21:1 sanity check. Run it: every pair in data-model §2 passes.
- [ ] T008 Replace every `text-leaf`/`bg-leaf`/`border-leaf` use (`src/components/orders/order-status-badge.tsx`, `src/app/[locale]/style-guide/page.tsx`) with `muted-foreground` or `accent` as data-model §1 says; then `no-old-brand` passes for colours and classes.
- [ ] T009 Set the type in `src/app/globals.css` `@layer base`: page text IBM Plex Sans 16px / 1.55; `h1, h2` `text-wrap: balance`; the display face Alexandria 300 with −0.025em (0 under `:lang(ar)`); `em` inside a heading not italic, weight 400, `color: var(--primary)`, and `var(--gold)` inside `[data-ground="dark"]`. Add `@utility` classes `type-h1` (40px/1.08 → `lg` 64px/1.05), `type-h2` (32/1.1 → 48/1.08), `type-h3` (22/1.2 400 → 24), `type-lead` (16/1.55 → 18) with exact px values from [contracts/pieces.md](contracts/pieces.md) "Type".
- [ ] T010 Redefine the existing `@utility label-text` in `src/app/globals.css` in place to the kit's `.lbl`: IBM Plex Sans 13px, weight 500, letter-spacing 0.01em (0 in Arabic), line-height normal (research R5). Do not change the 45 files that use it.
- [ ] T011 Add `@utility wrap` to `src/app/globals.css`: `max-width: var(--wrap-max)`, centred, `padding-inline: 16px`, and 64px from 1024px (contracts/pieces.md "Page frame"). Add `[data-ground="dark"]` base rules: `color: var(--paper)`.

**Checkpoint**: tokens, type and frame are in place; `theme-contrast` and the colour part of `no-old-brand` pass.

---

## Phase 3: User Story 2 — the whole site wears the new brand (Priority: P1) (Group 1)

**Goal**: No old colour, corner or button shape is left on any page (FR-003, FR-007–FR-010, SC-003).

**Independent Test**: Open home, shop, a product, cart, checkout, My account, log in, admin and the 404
page in both languages; only the new palette shows; `no-old-brand` passes.

- [ ] T012 [US2] Rewrite `src/components/ui/button.tsx` to the kit (research R12, contracts/pieces.md "Buttons"): variants `default` (pomegranate, paper text, hover `pomegranate-hover`), `paper`, `outline` (border `pomegranate/[.22]`, ink text, hover border ink; inside `[data-ground="dark"]` paper text and border `paper/40`), `destructive` (`destructive` ground, paper text), `ghost` (icon-button tint); sizes `default` `h-[52px] px-[26px] text-base font-medium gap-[10px]`, `sm` `h-11 px-[18px] text-[15px]`, `icon` `size-11 rounded-full`; a `full` prop (boolean variant) adds `w-full`, as the kit's `.b-full`; corner 8px; `hover:-translate-y-px active:translate-y-0 active:scale-[0.98]`, transform 180ms `var(--ease-out)`, colours 180ms ease; a child `svg[data-arrow]` moves `3px` toward the end on hover (`rtl:` mirrored); reduced motion: no transition, no movement. Drop `label-text` and the shadow from the button. Remove `secondary` and `link`.
- [ ] T013 [US2] Change the one `variant="secondary"` button to `variant="outline"` (find it with `grep -rn 'variant="secondary"' src`), and check every `variant="outline"` and `variant="ghost"` user still reads correctly (51 and 7 uses; most are in admin and account and need no change).
- [ ] T014 [P] [US2] Create `src/components/ui/icon-button.tsx`: a 44px round button or link (`asChild`), no border, colour inherited, hover ground `pomegranate/[.06]`, `paper/[.08]` inside `[data-ground="dark"]`, 160ms; an optional `count` prop renders the badge (gold circle, pomegranate 11px 500, `h-[18px] min-w-[18px] px-[5px] rounded-full leading-[18px]`, `top-[5px] end-[3px]`, `"99+"` above 99 via `formatCount`). Lucide icons at 22px, `strokeWidth={1.25}`.
- [ ] T015 [US2] Set the global focus ring in `src/app/globals.css`: `:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px }`, and `outline-color: var(--gold)` inside `[data-ground="dark"]` (contracts/pieces.md "Focus ring"); remove the old ring rules this replaces.
- [ ] T016 [US2] Sweep `src/components/ui/*` (badge, card, input, select, sheet, dialog, popover, …) for hard-coded old values (old corner steps `rounded-xl`/`rounded-2xl` on frames that the kit draws at 8px, white `bg-white`, the old shadow) and set them to the tokens, without redesigning layouts that belong to 026–029.
- [ ] T017 [US2] Add the `no-old-brand` and `one-layout-switch` files of group 1 (`button.tsx`, `icon-button.tsx`) to `NEW_PIECE_FILES` in `tests/unit/one-layout-switch.test.ts`; run both guard tests and `theme-contrast`.

**Checkpoint**: the palette, type, corners and buttons are new on every page.

---

## Phase 4: User Story 4 — links and buttons answer the pointer (Priority: P2) (Group 1)

**Goal**: Z3 on header, footer and single links; the straight underline in sentences; small links
get 44px tap areas (FR-012, FR-013, FR-016).

**Independent Test**: On `/en/style-guide` and `/ar/style-guide`, hover, press and Tab to each link
and button with reduced motion on and off; compare with the `DecidedLinks` board.

- [ ] T018 [P] [US4] Create the pure module `src/lib/brand/link-stem-geometry.ts`: `stemPath(width = 320)` returns the stem `d` (wave length 90, height 0.8, `amp * (0.45 + 0.55 * min(1, (end - x) / 18))`, end = width − 3, one point per unit), the leaf transform (11 units before the tip, rotate −38), and the five petal centres (r 1.05 at 1.75 from the tip centre at `tip.x + 3.2`) and the eye (r 0.7), exactly as `links-board.py` (`stem()`) and [links-z3.css](contracts/board-css/links-z3.css).
- [ ] T019 [P] [US4] Create `tests/unit/link-stem-geometry.test.ts`: the path starts at x 0 and ends at `width − 3`; the wave's height never exceeds 0.8 and is 0.36 (45%) at the tip; there is one leaf and five petals; the numbers match the board's first and last points (copy two from `DecidedLinks.dc.html` via `contracts/board-css`).
- [ ] T020 [US4] Create `src/components/brand/link-stem.tsx` (server component, `aria-hidden`): renders the stem SVG (`viewBox="0 0 328 12"`, `width=328`, `height=12`) from `link-stem-geometry.ts` with the classes `link-stem`, `link-stem-leaf`, `link-stem-tip`, `link-stem-eye`.
- [ ] T021 [US4] Add the Z3 CSS block to `src/app/globals.css`, copied from [links-z3.css](contracts/board-css/links-z3.css) (the rules after "Z3: the decided link style") and renamed: `.nav`→`.link-z3`, `.ln`→`.link-stem`, `.lf`→`.link-stem-leaf`, `.tip`→`.link-stem-tip`; `.dark`→`[data-ground="dark"]`, `.light`→ the default; `[dir=rtl]`→`:dir(rtl)`; `.ar .ln{bottom:1px}`→`:lang(ar) .link-stem{bottom:1px}`; keep every number and timing; keep the `(hover:hover) and (pointer:fine)` gate and the reduced-motion block. Remove the old `NavLink` underline CSS this replaces.
- [ ] T022 [US4] Rewrite `src/components/layout/nav-link.tsx` to render `<Link className="link-z3 …">{label}<LinkStem /></Link>` with `aria-current="page"` on the current page; `tone` prop: `nav` (17px), `footer` (16px), `menu` (phone menu, 17px); 44px tall. Remove the old tones and underline classes.
- [ ] T023 [US4] Create `src/components/layout/text-link.tsx`: `TextLink` (`kind="single"`: IBM Plex 500 16px with `LinkStem`, for "See all", "Track your order"; `kind="inline"`: the in-sentence underline 1px, offset 5px, `ink/35`, hover rose text and line, 200ms), both with the 44px invisible tap area `::after` (`inset: -12px -4px`) for small text. Replace the existing hand-styled "See all"/"Track your order"-type links found with `grep -rn "underline-offset" src/components` where they are single links.
- [ ] T024 [US4] Add `src/components/brand/link-stem.tsx`, `src/components/layout/nav-link.tsx`, `src/components/layout/text-link.tsx` to `NEW_PIECE_FILES`; run `link-stem-geometry`, `one-layout-switch`, `no-physical-direction-classes`, `messages-parity`.
- [ ] T025 [US4] Add the group 1 sections to `src/app/[locale]/style-guide/page.tsx`: palette (from `COLOR_TOKENS`, grouped), type scale (from `TYPE_SCALE`), buttons (every variant and size, full width, rest/disabled, with an arrow, on paper and on a `data-ground="dark"` panel), icon buttons with and without a count (1, 12, 120), links (header-style with one current, footer-style, single, in a sentence, on both grounds), focus ring samples; each with an Arabic sample (`lang="ar" dir="rtl"`). Labels in both message files under `styleGuide`. Remove the old colour, type, radius and button samples these replace.
- [ ] T026 [US4] Fill group 1 of `tests/e2e/helpers/board-values.ts` against the style guide's sections (stable `data-slot` hooks added in T025) and run `npx playwright test tests/e2e/brand-board-match.spec.ts --no-deps -g "group 1"`; fix the pieces, never the table, unless the board says otherwise.
- [ ] T027 🛑 **Stop 1 (owner's check)**: run the fast checks; take board-and-site pictures at 390, 768, 1023, 1024, 1440 in EN and AR for the style guide sections (quickstart.md); add any difference to `specs/024-brand-foundation/differences.md`; ask the owner to check group 1 on the dev server and wait for the go-ahead.

**Checkpoint**: Group 1 accepted by the owner.

---

## Phase 5: User Story 3 — header, footer and logo (Priority: P1) (Group 2)

**Goal**: The arch logo, the kit header and the live footer on every page (FR-019–FR-022, FR-029
for the headings these share).

**Independent Test**: Any page at 390 and 1440 in both languages: header and footer match their
boards; hover the logo; the basket count shows; Tab through the header.

- [ ] T028 [P] [US3] Create the pure module `src/lib/brand/arch-mark-geometry.ts` from [logo.js](contracts/board-css/logo.js): `ARCH_PATH = "M20 98V46A30 30 0 0 1 80 46V98Z"`, `VIEW_BOX = "16 10 68 90"`, the three stem paths, `SPRIG = [[35,55,3.2,0],[66,43,3.2,0.08],[58,26,3.6,0.16]]`, `blossomShapes(cx, cy, r, q)` (five petals at `r·1.15·lerp(0.36,1,q)`, radius `r·lerp(0.86,1,q)`, turned `lerp(−30,0,q)`; centre `r·0.95`; light eye `r·0.55·q` when `q > 0.02`), `markShapes(p)` (each blossom at `clamp((p − offset) / 0.84)`), `easeOutCubic`, and `durationFor(from, to)` (`(to > from ? 900 : 700) · max(0.35, |to − from|)`).
- [ ] T029 [P] [US3] Create `tests/unit/arch-mark-geometry.test.ts`: at p 0 no eye and smallest petals; at p 1 every blossom has an eye and full petals; the lowest blossom opens first; `durationFor(0,1)` = 900, `durationFor(1,0)` = 700, `durationFor(0.9,1)` = 315; output numbers equal the board's for p 0 and p 1 (copy one blossom's circles from `header-footer-inline.html`).
- [ ] T030 [US3] Create `src/components/brand/arch-mark.tsx` (server): the mark at a given `open` (0–1), `height` prop (width = `round(height · 68 / 90)`), `currentColor` fill, mask id from `useId`, `aria-hidden`.
- [ ] T031 [US3] Create `src/components/brand/animated-arch-mark.tsx` (`"use client"`): renders `ArchMark` at 0 on the server; on `pointerenter`/`pointerleave` of its closest link animates `open` with `requestAnimationFrame`, `easeOutCubic` and `durationFor`, only when `matchMedia("(hover: hover) and (pointer: fine)")` matches and `prefers-reduced-motion` does not; cancels on unmount.
- [ ] T032 [US3] Rewrite `src/components/brand/site-logo.tsx`: `AnimatedArchMark` 26px gold (header) beside "Zahra" (Alexandria 400 22px −0.01em) and "زهرة" (Alexandria 400 22px), 8px apart, the page's language first, paper; screen readers get `common.storeName`. Drop the `stacked` variant if nothing else uses it after T038.
- [ ] T033 [US3] Delete `src/lib/brand/bloom-geometry.ts`, `tests/unit/bloom-geometry.test.ts`, `src/components/brand/animated-bloom-mark.tsx`, `bloom-shape.tsx`, `botanical-marks.tsx` (move anything still needed by `flower-drawings.tsx` first); switch `src/components/about/about-close.tsx` and `src/components/home/note-band.tsx` to `ArchMark` (open, rose) without changing their layouts; turn on the bloom names in `REMOVED_COMPONENTS` (T004).
- [ ] T034 [US3] Remove the twin words (research R14, FR-029): delete `src/components/brand/twin-word.tsx` and `src/i18n/twin-translations.ts`; remove their use from `about-hero.tsx`, `about-journey.tsx`, `contact-help.tsx`, `contact-intro.tsx`, `home/featured-products.tsx`, `flower-gallery.tsx`, `home-hero.tsx`, `note-band.tsx`, `section-heading.tsx`, `shop-by-occasion.tsx`, `studio-steps.tsx`, `occasions/occasion-header.tsx`, `catalog/shop-view.tsx`, `page-intro.tsx` and the style guide, without other layout changes; delete the 10 `twin` keys from both message files and the twin CSS in `globals.css`; turn on `TwinWord`/`getTwinLocale` in `REMOVED_COMPONENTS`; update `tests/e2e/home-hero.spec.ts`, `input-checks.spec.ts`, `tampering.spec.ts` where they look for twin words.
- [ ] T035 [US3] Rewrite `src/components/layout/site-header.tsx` to the kit header (research R7, contracts/pieces.md "Header"): `data-ground="dark"`, pomegranate, sticky (D-05), `h-[60px] ps-4 pe-[6px]` and from `lg` `h-[76px] ps-16 pe-[52px] grid grid-cols-[1fr_auto_1fr]`; start: `SiteLogo` link (44px); middle (`lg`): `MainNav` with `NavLink tone="nav"`, `gap-10`; end: `LanguageSwitch` (`lg`, Alexandria 16px, `me-3`), search `IconButton`, account (`lg`), basket `IconButton` with count, menu (phone). Keep `OfflineNotice` at the top. Remove the inline `SearchBox` from the header (its `xl` box) and the frosted background.
- [ ] T036 [P] [US3] Update `src/components/layout/header-search-toggle.tsx` to an `IconButton` (Lucide `Search`, 22px) shown at every width, opening today's search row with the new colours only (clarification 3); update `src/components/layout/search-box.tsx` colours to tokens; update `tests/e2e/search.spec.ts` for the header box's removal.
- [ ] T037 [P] [US3] Update `src/components/cart/header-cart-link.tsx` to an `IconButton` with Lucide `ShoppingBasket` and the badge (`count`), label "Cart, {count} items" from messages (keep the existing count animation only if the board shows it; otherwise remove it and its keyframes from `globals.css`); update `src/components/layout/header-account.tsx` (logged out: account `IconButton` link; logged in: today's menu with an `IconButton` trigger), `language-switch.tsx` (Alexandria 16px, `lang` of the target) and `mobile-menu.tsx` (new colours, `NavLink tone="menu"`; layout unchanged).
- [ ] T038 [US3] Update `src/components/layout/site-footer.tsx` (research R13): `ArchMark` open, rose, `h` 30px phone / 34px `lg` in place of `BloomMark`; ground paper to `blush-soft`; links `NavLink tone="footer"`; email and privacy links `TextLink kind="inline"` where they read as text; everything else as today (D-07).
- [ ] T039 [US3] Add the group 2 files to `NEW_PIECE_FILES`; fill group 2 of `tests/e2e/helpers/board-values.ts` (header height, paddings, logo sizes, link gaps, icon buttons, badge, footer mark) on `/en/shop` and `/ar/shop`; run `brand-board-match` group 2, `arch-mark-geometry`, the guard tests, `messages-parity`, and `tests/e2e/cart-header.spec.ts layout.spec.ts responsive.spec.ts language.spec.ts routing.spec.ts home-hero.spec.ts search.spec.ts --no-deps`.
- [ ] T040 🛑 **Stop 2 (owner's check)**: fast checks; pictures of the header (phone menu open and closed, logo hovered) and the footer at 390, 768, 1023, 1024, 1440 in EN and AR next to `ShopShop`/`ShopShopPhone` and `Final`; record differences in `specs/024-brand-foundation/differences.md`; ask the owner to check group 2 and wait.

**Checkpoint**: Group 2 accepted by the owner.

---

## Phase 6: User Story 5 — the dark page opening (Priority: P2) (Group 3)

**Goal**: `PageOpening` replaces `PageIntro` on all nine pages (FR-023, research R10).

**Independent Test**: `/shop`, `/shop/bouquets`, `/occasions`, `/occasions/graduation`, `/cart`,
`/checkout`, `/checkout/review`, `/privacy`, `/account` in both languages at 390 and 1440, next to
their boards.

- [ ] T041 [US5] Create `src/components/layout/page-opening.tsx` (server, contracts/pieces.md "Page opening"): `<section data-ground="dark" aria-labelledby={id}>` pomegranate; inner `wrap` with `pt-7 pb-10` and `lg:pt-10 lg:pb-16`; optional `crumbs` (`{ href?, label }[]`, 13px `paper/70`, `gap-2`, "/" separators `aria-hidden`, last item `aria-current="page"` not a link, links hover paper, 44px tap area); `h1` with `type-h1` in paper and gold `em`; optional `lead` (`type-lead`, `paper/80`, `max-w-[560px]`, `mt-[14px]`); optional `children` slot under it. Add the `rise` entrance (14px, 800ms `--ease-out`, 150ms delay; fade only with reduced motion) to `globals.css`. Labels for the crumb nav in both message files.
- [ ] T042 [US5] Switch `src/components/catalog/shop-view.tsx` (shop and category: crumbs on the category page, as `ShopCategory`), `src/components/occasions/occasion-header.tsx`, `src/app/[locale]/occasions/page.tsx` and `src/app/[locale]/privacy/page.tsx` (the "Last updated" line in the slot) to `PageOpening`; the category row, occasion photo and table of contents stay under the band (D-06).
- [ ] T043 [US5] Switch `src/app/[locale]/cart/page.tsx` (item count in the slot), `src/app/[locale]/checkout/page.tsx`, `src/app/[locale]/checkout/review/page.tsx` (checkout steps stay under the band, D-06) and `src/components/account/account-shell.tsx` (account tabs stay under the band, D-06) to `PageOpening`.
- [ ] T044 [US5] Delete `src/components/page-intro.tsx` (`PageIntro`, `PageEyebrow`, `PAGE_TITLE_CLASSES`). First move its other users, without other layout changes: `src/app/[locale]/(auth)/layout.tsx` (the eyebrow becomes a plain `label-text` line), `src/components/contact/contact-intro.tsx` and `src/components/page-section.tsx` (their `h1` takes `type-h1` in place of `PAGE_TITLE_CLASSES`; `page-section.tsx` draws the 404 and error pages: `[locale]/not-found.tsx`, `[locale]/error.tsx`, `global-error.tsx`), and the comment in `src/components/auth/auth-panel.tsx`; then check with `grep -rn "page-intro" src` that nothing imports it; turn the three names on in `REMOVED_COMPONENTS`; update e2e specs that relied on the old intro's `data-slot`s (`grep -rn "page-intro\|eyebrow" tests/e2e`).

**Checkpoint**: every page that had the text-only opening has the dark band.

---

## Phase 7: User Story 6 — kraft tag and product card (Priority: P2) (Group 3)

**Goal**: The kit's tag and card everywhere products are listed (FR-017, FR-018, research R11).

**Independent Test**: Home picks, `/shop` and the wishlist in both languages, with a sold-out product,
next to `ShopShop` and `Final`.

- [ ] T045 [P] [US6] Add `categoryName: string` to `ProductCardView` in `src/lib/catalog/localize.ts` ("the product's category name in the page's language, from the same query (`pick(locale, nameEn, nameAr)`); never the other language", data-model §4); include the category's names in the card queries in `src/lib/catalog/queries.ts` (and wherever `ProductCardView` is built: home featured, occasions, search, wishlist); update the unit tests that build card views.
- [ ] T046 [P] [US6] Create `src/components/catalog/kraft-tag.tsx` (contracts/pieces.md "Kraft tag"): `size="normal" | "small"`, `soldOut`; kraft ground, pomegranate text, `rounded-s-[3px] rounded-e-[6px]`, shadow `0 2px 6px` `pomegranate/[.12]`; padding normal `py-[10px] pe-[14px] ps-[26px]`, small `py-[5px] pe-[10px] ps-[20px] text-[13px] font-medium`; the dot in a `::before` (8px at `inset-inline-start: 9px`, small 6px at 7px, centred; CSS block in `globals.css`); sold out: ink ground, paper text, gold dot, text from messages `catalog.soldOut`. Children: `Price`.
- [ ] T047 [US6] Rewrite `src/components/catalog/product-card.tsx` (contracts/pieces.md "Product card"): one `Link` around a `lift` block (photo 4:5, 8px, `photo-ground`; main photo; hover photo fading in on hover where the device can hover, as today; small `KraftTag` at `start-2 bottom-2` / `lg:start-3 lg:bottom-3` showing `Price` or "Sold out"), then the name (Alexandria 300 17px / 1.25, `mt-[10px]`; `lg:` 19px, `mt-[14px]`) and `categoryName` (13px muted, `mt-[2px]`; `paper/70` on dark); the heart `IconButton` on `paper/[.92]` at `top-2 end-2`, outside the link (keep `WishlistHeartForm` behaviour). Hover: lift `-translate-y-[2px]` 200ms `--ease-out`, photo `scale(1.03)` 600ms `--ease-photo`, gated to pointer devices; none with reduced motion. **No `AddToCartForm`, no `RatingSummary`, no stock badge or suffix** (clarification 1). Keep the view-transition morph and `data-slot`s (`product-card`, `product-card-link`, `product-card-main-photo`, `product-card-hover-photo`).
- [ ] T048 [US6] Update `src/components/catalog/product-grid.tsx` (and `product-grid-list.tsx` if it sets the columns) to the kit grid: 2 columns, `gap-x-3 gap-y-7`; `lg:` 4 columns, `gap-x-6 gap-y-12`; remove `sm:`/`md:` steps from the grid.
- [ ] T049 [US6] Delete `CardStockBadge` and `StockSuffix` from `src/components/catalog/stock-badge.tsx` if nothing else uses them (the product page's stock badge stays); remove the card variant of `AddToCartForm` and `RatingSummary` only if no other user remains (`wishlist-item.tsx` still uses the rating, so keep that one).
- [ ] T050 [US6] Move the e2e cart helpers to the product page: in `tests/e2e/helpers/cart.ts` add to the cart by opening `/products/{slug}` and using its form; update `tests/e2e/cart.spec.ts`, `stock-availability.spec.ts` (sold-out tag text instead of the card badge), `reviews.spec.ts` (no stars on cards), `shop.spec.ts`, `filters.spec.ts`, `occasions.spec.ts`, `wishlist.spec.ts`, `photo-zoom.spec.ts`, `offline-forms.spec.ts`, `admin-photos.spec.ts` where they used the card's button, stars or badge. Never weaken a check: assert the new equivalent (tag text, product page).
- [ ] T051 [US6] Add the group 3 files to `NEW_PIECE_FILES`; fill group 3 of `tests/e2e/helpers/board-values.ts` (opening paddings and type, crumb, tag sizes and corners, card name, category, gaps, grid columns) on `/shop`, `/shop/bouquets`, `/cart`; run `brand-board-match` group 3, the guard tests, `messages-parity`, the unit tests for `localize`, and the e2e specs from T050 plus `checkout.spec.ts account-profile.spec.ts --no-deps`.
- [ ] T052 🛑 **Stop 3 (owner's check)**: fast checks; pictures of the openings, a card, a sold-out card and the grid at 390, 768, 1023, 1024, 1440 in EN and AR next to `ShopShop`, `ShopCategory`, `ShopOccasion`, `CheckoutCart`, `AccountAccount`, `StoryPrivacy`; record differences in `specs/024-brand-foundation/differences.md`; ask the owner to check group 3 and wait.

**Checkpoint**: Group 3 accepted by the owner.

---

## Phase 8: User Story 7 — emails and link previews (Priority: P3) (Group 4)

**Goal**: The email layout and the site's icons carry the new brand (FR-024, FR-019, research R15, R16).

**Independent Test**: A test order's confirmation email in both languages next to `EmailOrder` and
`EmailOrderAr`; the tab icon; a shared page's preview image.

- [ ] T053 [US7] Update `src/lib/email/email-theme.ts`: pick the new token names (`pomegranate`, `paper`, `ink`, `muted-foreground`, `primary`, `gold`, `kraft`, `kraft-light`, `mullion`, `card`, `email-page`, `email-foot`, `border`) from `design-tokens.ts` (no hex in the file); `EMAIL_LOGO_SIZE` from the board band.
- [ ] T054 [US7] Rewrite `renderEmailLayout` and its block renderers in `src/lib/email/render.ts` to [email.css](contracts/board-css/email.css) and [email-markup.html](contracts/board-css/email-markup.html) with inline styles and table layout: page `email-page`, 600px card `card` with 8px corners, pomegranate band (logo image, "Zahra زهرة" Alexandria 26px with safe fallbacks, gold subline 12px 500), 6px `mullion`, body padding 36px 32px 32px, h1 Alexandria 300 32px with the rose accent word, the 52px pomegranate button, the detail rows, items, totals, the kraft pay note, the dashed gift card, the blush footer with the tagline; a `@media (max-width: 520px)` block for edge to edge (research R15). Same in Arabic (`dir="rtl"`, Arabic font stack, no letter spacing). `renderAccountEmail` uses the same layout.
- [ ] T055 [P] [US7] Update `scripts/render-email-logo.ts` to draw `ArchMark` open in gold on pomegranate at 2× into `public/email/logo-mark.png`; run `npm run email:logo`.
- [ ] T056 [P] [US7] Update `scripts/render-share-images.ts` to use `ArchMark` (open, gold) on pomegranate for `src/app/icon.svg`, `apple-icon.png`, `favicon.ico`, and the new palette and mark on the link-preview images; run `npm run share:images`.
- [ ] T057 [US7] Update the email unit tests and `tests/e2e/order-emails.spec.ts` for the new layout (they read the outbox JSON; keep every content check); add one check that the HTML has no web-only CSS the layout depends on (the card still reads without `border-radius` or web fonts).

**Checkpoint**: emails and icons show the arch mark and the new palette.

---

## Phase 9: User Story 8 — the style guide shows every new piece (Priority: P3) (Group 4)

**Goal**: `/style-guide` shows every piece with its states and none of the removed ones (FR-025).

**Independent Test**: `/en/style-guide` and `/ar/style-guide` list every piece in spec FR-007–FR-024.

- [ ] T058 [US8] Finish `src/app/[locale]/style-guide/page.tsx` (research R17): add the logo (rest and open, on both grounds), header sample, kraft tags (normal, small, sold out), product cards (normal, sold out, with a second photo), page opening (with and without crumbs and lead); remove the old `brand`, `spacing`, `stock` and `product-card` samples that show removed pieces; keep the cart, checkout, sheet, dialog and dashboard samples (now on the new tokens). Every label in both message files.
- [ ] T059 [US8] Update `tests/e2e/style-guide.spec.ts` for the new sections (each section present in both languages, axe passes) and fill group 4 of `tests/e2e/helpers/board-values.ts` for the style guide's logo, tag and opening samples; run `brand-board-match` group 4.

---

## Phase 10: Polish & cross-cutting (Group 4)

- [ ] T060 Rewrite the **Design system** part of `CLAUDE.md` (FR-026): the new palette and tokens, type, 8px corners, the four button kinds, Z3 and in-sentence links, icon buttons and badge, the arch logo (`arch-mark-geometry.ts`, `ArchMark`, `AnimatedArchMark`), the header, `PageOpening`, `KraftTag` and `ProductCard`, the email layout; the build rules from FR-001–FR-006 (board CSS first, one `lg` switch, replace don't layer, check next to the board, list differences); remove twin words, the bloom mark, `PageIntro` and the old label/heading descriptions; update the logo and share-image commands' notes.
- [ ] T061 [P] Update `src/assets/images/CREDITS.md` if it mentions the bloom mark, and `docs/plan.md`'s 024 line if anything about it changed (tick it only at merge).
- [ ] T062 Do a keyboard pass in EN and AR (SC-006, FR-028): Tab from the skip link through the header (phone menu open and closed, account menu, search row, language switch), a product grid (each card, its heart), a page opening's crumbs, the footer, every button and link sample on the style guide, and a form's buttons; every stop shows the focus ring (rose on light, gold on dark), nothing is skipped or hidden under the sticky header, Enter and Space work. Then run the edge cases from spec.md on the dev server and record any difference: long English and Arabic names in cards, tags and buttons; a basket count of 120; 320px wide (no sideways scroll on home, shop, product, cart, checkout, account, admin, 404); 1023 and 1024; touch emulation (no stuck hover); reduced motion (nothing moves); JavaScript off (header, links, cards, buttons fine; only the logo stops).
- [ ] T063 Run the whole measurement test `npx playwright test tests/e2e/brand-board-match.spec.ts --no-deps` and every unit test (`npm run test`); confirm every `REMOVED_COMPONENTS` entry is switched on in `tests/unit/no-old-brand.test.ts` and passes.
- [ ] T064 🛑 **Stop 4 (owner's check)**: pictures of the email (both languages, phone and desktop widths), the icons and the full style guide next to their boards; every row in `specs/024-brand-foundation/differences.md` has the owner's decision (no `open` left); ask the owner to check group 4 and wait.
- [ ] T065 Run the e2e specs that touch the change with `--no-deps` before the implementation commit (all specs named in T034, T036, T039, T044, T050, T051, T057, T059), then ask the owner before committing (message `feat: build the brand foundation`).
- [ ] T066 Before merging into `redesign`: `/simplify` on the branch, then the full suite (`npm run test`, `npm run test:e2e`), then tick 024 in `docs/plan.md`.

---

## Dependencies & Execution Order

- **Phase 1 → Phase 2 → Phase 3 → Phase 4 → Stop 1** (group 1). Phase 2 blocks everything: every
  piece uses the tokens and type.
- **Phase 5 → Stop 2** (group 2) needs group 1: the header uses `IconButton`, `NavLink` with Z3,
  and the tokens.
- **Phases 6 and 7 → Stop 3** (group 3) need group 2 only for the shared look; Phase 6 and Phase 7
  touch different files and can run in either order.
- **Phases 8, 9, 10 → Stop 4** (group 4): Phase 8 needs `ArchMark` (Phase 5); Phase 9 needs every
  piece; Phase 10 last.
- **Never start a group before the owner's go-ahead on the previous stop** (FR-030).

### Within a phase

Pure modules and their unit tests (T018/T019, T028/T029, T045) first, then components, then the
pages that use them, then the measurement entries and the stop.

## Parallel opportunities

- Phase 1: T001, T003, T004 together (different files); T002 after T001.
- Phase 3: T014 beside T012.
- Phase 4: T018 and T019 together.
- Phase 5: T028 and T029 together; T036 and T037 together after T035.
- Phase 7: T045 and T046 together.
- Phase 8: T055 and T056 together.

## Implementation strategy

There is no separate "MVP" to ship early: the redesign is released all at once from the `redesign`
branch. The useful early point is **Stop 1**: once the owner accepts the tokens, type, buttons and
links measured against the boards, every later group builds on values already proven to match.
