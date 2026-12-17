# Research: Brand Foundation (024)

Decisions made while planning, each with why and what else was weighed. "Board" means a canvas
board (https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq). Verbatim copies of the board styles
used here are in [contracts/board-css/](contracts/board-css/).

## R1. Which board styles are the source

**Decision**: The **shared kit** is the source for every shared piece. It is the CSS that opens every
page board drawn after the home page (`ShopShop`, `ShopCategory`, `ShopOccasion`, `CheckoutCart`,
`AccountAccount`, `StoryPrivacy`, `ErrorsNotFound`, `AuthLogin`, `EmailOrder` all carry the same
text). It is copied verbatim to [board-css/shared-kit.css](contracts/board-css/shared-kit.css). The
home boards (`Final`, `FinalPhone`) are used only where the kit has nothing: the footer, which is
in inline styles ([board-css/header-footer-inline.html](contracts/board-css/header-footer-inline.html)).

**Why**: The home boards are older than the kit and differ from it in small ways. The kit is what the
next five features' boards use, so building 024 from it keeps every later page consistent.

**Differences between the boards themselves** go in [differences.md](differences.md) as D-01 to D-04:
the home header logo is 24px with 20px words on phones (kit 26/22), the home kraft tag shadow is
`0 2px 8px .14` (kit `0 2px 6px .12`), home buttons move in 160 ms (kit 180 ms), and the home header
on desktop is see-through over the hero (025's concern).

**Alternatives**: Using `Final` for the header and footer and the kit for the rest. That would give
the home page a different header from every other page.

## R2. How board values reach the code (cause 1)

**Decision**: Three layers, each traceable to a line of the board CSS:

1. **Tokens**: every colour, the ease curves and the radius go into `:root` in `globals.css`, are
   mapped by `@theme inline`, and are listed in `design-tokens.ts` (the contrast test keeps them in
   step). The full list is in [data-model.md](data-model.md).
2. **Components**: the React pieces (button, icon button, badge, kraft tag, product card, page
   opening, header, footer, logo) use Tailwind utilities with the board's exact numbers, either as
   tokens or as exact arbitrary values (`h-[52px]`, `px-[26px]`). No piece is styled "close
   enough" with the nearest Tailwind step. The numbers for each piece are in
   [contracts/pieces.md](contracts/pieces.md), with the board line they come from.
3. **Plain CSS** only where utilities can't express the board without becoming unreadable: the Z3
   link stem (nested states and reduced motion), the kraft tag's dot (a pseudo-element), the logo's
   mask. These are copied from the board files into a marked block of `globals.css`, with physical
   sides turned into logical ones (R9).

**A measurement test** checks the result: a Playwright spec (`tests/e2e/brand-board-match.spec.ts`)
opens the style guide and a real page at 390 and 1440 wide, in both languages, reads the computed
style of each piece (height, padding, font size and weight, line height, letter spacing, colours,
radius, border, shadow) and compares it with a value table (`tests/e2e/helpers/board-values.ts`)
written from [contracts/pieces.md](contracts/pieces.md). A difference that is accepted is in
[differences.md](differences.md) and the table says so with its D-number.

**Why**: The first try worked from pictures, and nothing checked the numbers. Utilities keep the
project's conventions (no hand-written component CSS files, RTL-safe logical classes, the guard
tests), and the measurement test catches a wrong value whether it came from a guess or from an old
style leaking in.

**Alternatives**: (a) Paste the board CSS as-is into a stylesheet with the board's class names
(`.btn`, `.kt`). That would be exact on day one, but it uses physical sides (left/right), skips the
guard tests, and puts two styling systems side by side, which is cause 3 again. (b) Rely on visual
screenshot diffs: board pictures and site screenshots never line up pixel for pixel (fonts, photos),
so they would fail on noise and hide real differences.

## R3. The one layout switch (cause 2)

**Decision**: Every board rule inside `@container (min-width: 900px)` becomes the same rule under
Tailwind's `lg:` (1024px). New and rebuilt pieces use **only** the base (phone) style and `lg:`.
No `sm:`, `md:` or `xl:` in any file this feature creates or rewrites. A unit guard test
(`tests/unit/one-layout-switch.test.ts`) lists those files and fails if one of them uses another
breakpoint. Files of pages not yet redesigned keep their old breakpoints until their feature.

**Why**: The boards have exactly one switch. Old in-between steps are what broke tablet widths.
Because the boards use a container query on the page frame, which is as wide as the window, a
viewport query at 1024 gives the same result, just later.

**Alternatives**: Container queries in the code (`@container`). Possible in Tailwind 4, but the
pieces would need a container wrapper everywhere and nothing else in the site uses them.

## R4. Tokens: keep the shadcn names, change their values, add the brand names

**Decision**: Keep the token names shadcn/ui components depend on (`background`, `foreground`,
`card`, `primary`, `secondary`, `muted`, `muted-foreground`, `accent`, `border`, `input`, `ring`,
`destructive`, `success`, `warning`) and set them to the kit's values. `primary` stays **rose**
(`#A24A5B`): in the kit rose is the selected and accent colour (pressed chips, current tabs, checkbox,
focus ring), which is how the site already uses `primary`. The main button is pomegranate through its
own brand token, not through `primary`. Add brand tokens for the kit colours that have no shadcn role:
`pomegranate`, `pomegranate-hover`, `mullion`, `paper`, `ink`, `gold`, `kraft`, `kraft-light`,
`blush-soft`, `photo-ground`, `email-page`, `email-foot`. The kit's see-through colours
(`rgba(58,30,36,.14)` lines, `rgba(252,248,246,.7)` text on pomegranate, …) are written with
Tailwind's opacity modifier on the base token (`border-pomegranate/[.14]`, `text-paper/70`), which
mixes to the same colour. `leaf` is removed (no place in the kit). The full table, with the old
value of each token, is in [data-model.md](data-model.md).

`input` (the field border) keeps an accessible value (`#958581`, 3.34:1 on paper) until the fields
are redesigned: the kit's field border (`rgba(58,30,36,.22)`, 1.55:1) is below the 3:1 rule for
field borders. That decision belongs to the feature that rebuilds the fields (026/027); it is listed
as D-08.

**Why**: Renaming the shadcn roles would mean editing every `src/components/ui` file twice. Mapping
them to the new values changes the whole site at once (User Story 2), and the brand names let the
pieces say exactly which board colour they use.

**Alternatives**: Only brand names, dropping the shadcn roles. Cleaner on paper, much larger change,
and it fights the constitution's "shadcn/ui, themed" rule.

## R5. Type

**Decision**: Keep the three fonts (Alexandria, IBM Plex Sans, IBM Plex Sans Arabic; already loaded
by `next/font`). Copy the kit's scale exactly:

| Role | Phone | Desktop (`lg`) |
|------|-------|----------------|
| `h1` page title | 40px / 1.08, Alexandria 300, −0.025em | 64px / 1.05 |
| `h2` | 32px / 1.1 | 48px / 1.08 |
| `h3` | 22px / 1.2, weight 400 | 24px |
| lead | 16px / 1.55 | 18px |
| body | 16px / 1.55 | 16px |
| label (`lbl`) | 13px, 500, 0.01em | 13px |
| accent word (`em`) | weight 400, not italic, rose on light, gold on pomegranate | same |

Arabic uses the same sizes and weights, with letter spacing 0 (FR-009; the boards' `.ar` rule and
the Arabic boards). The `label-text` utility (45 files use it) is redefined in place to the kit's
`.lbl` values, so every label changes at once without touching those files; the old heading sizes
(`PAGE_TITLE_CLASSES`) go.

**Why**: These are the kit's numbers. The old Arabic headings were set smaller with a looser line;
the Arabic boards use the same numbers as English.

## R6. The arch logo

**Decision**: Port the board's drawing ([board-css/logo.js](contracts/board-css/logo.js)) into a pure,
tested module `src/lib/brand/arch-mark-geometry.ts`: the arch path, the three stems, and the
`SPRIG` blossoms with the `blossom(cx, cy, r, q)` formula, returning shapes for an opening amount
from 0 (buds) to 1 (open, with the light centre). Two components use it:

- `ArchMark` (server): the still mark at a given opening (header at rest = 0, footer and emails = 1).
- `AnimatedArchMark` (client): the header mark. On pointer enter it opens over 900 ms, on leave it
  closes over 700 ms (ease-out cubic, scaled by distance, lowest blossom first), only when
  `(hover: hover) and (pointer: fine)` matches and reduced motion is off; exactly the board's code,
  driven by `requestAnimationFrame`. Without JavaScript the buds stay closed.

Sizes from the kit: mark 26px tall (20 wide) with 22px words in the header at every width; footer
30px phone / 34px desktop (home board). The mask needs a unique id per instance (`useId`).

Everything that drew the bloom is removed: `bloom-geometry.ts` and its test, `BloomMark`,
`AnimatedBloomMark`, `BloomShape`, `botanical-marks` (their other users, `about-close.tsx` and
`note-band.tsx`, are 025's pages: they switch to `ArchMark` now so nothing old is left, and their
layouts stay). `npm run email:logo` and `npm run share:images` redraw from `ArchMark`.

**Alternatives**: An SVG file in `public/`. It can't open on hover or take the text colour.

## R7. Header

**Decision**: Rebuild `SiteHeader` to the kit's `.hd` (see [board-css/shop-markup.html](contracts/board-css/shop-markup.html)):
pomegranate, 60px tall, padding-inline 16px start / 6px end on phones; 76px, a three-column grid
(`1fr auto 1fr`), padding-inline 64px / 52px on desktop. Start: logo. Middle (desktop): the four main
links, 40px apart, Alexandria 300 17px, 44px tall, with the Z3 stem (R8). End: the language switch
(desktop, Alexandria 16px, 12px before the icons), search, account (desktop), basket with badge,
menu (phone). Icons are Lucide at 22px, stroke 1.25, in 44px round icon buttons.

- The search box in the header (shown today at `xl`) is removed; the icon opens today's search row
  at every width (clarification 3). The row and the phone menu get the new colours only.
- The basket icon is Lucide `ShoppingBasket`, the board's basket.
- The header stays **sticky** (today's behaviour, and the offline notice lives in it). The board
  can't show scrolling; this is listed as D-05 for the owner.
- The account control on desktop keeps today's menu (logged in) or link (logged out), restyled as an
  icon button.

## R8. Links (Z3)

**Decision**: Copy [board-css/links-z3.css](contracts/board-css/links-z3.css) into `globals.css` as
`.link-stem` rules (the board's `.nav`, `.ln`, `.lf`, `.tip`), with `.dark`/`.light` context replaced
by a `data-ground="dark"` attribute the header and dark sections set. A `LinkStem` server component
draws the stem SVG once (the path is computed by the same formula as `links-board.py`: wave length
90, height 0.8, calming over the last 18 units, one leaf 11 units from the tip, the five-petal
blossom at the tip) and is placed inside `NavLink` and the "single link" component (`TextLink`).
In-sentence links get the `.link-inline` underline from the same board.

**Where**: header links, footer links, the phone menu's links, and every "See all" / "Track your
order" kind of standalone link. Breadcrumb links in the opening keep the kit's plain style (`crumb`).

## R9. Arabic: logical sides everywhere

**Decision**: The kit is written for English with physical sides (`left:9px` on the tag dot,
`padding:0 6px 0 16px` on the header), and the Arabic boards (`ArShop` …) flip them by hand. Every
such value becomes logical (`ps-`/`pe-`, `start-`/`end-`, `rounded-s-`/`rounded-e-`,
`inset-inline-start`). The kraft tag's corners: 3px on the start side, 6px on the end side. The
`no-physical-direction-classes` test covers the components; the plain-CSS block in R2 is checked by
reading it in review (and by the Arabic runs of the measurement test).

## R10. Page opening (replaces `PageIntro`)

**Decision**: A new `PageOpening` server component from the kit's `.op`: pomegranate band, `.wrap`
inside (max 1440px, 16px / 64px padding-inline), padding-block 28px / 40px on phones and 40px / 64px
on desktop, an optional path of links (`crumb`: 13px, paper at 70%, `/` between, current page plain),
the `h1` in paper with the accent word in gold, an optional lead (paper at 80%, max 560px, 14px
below the title), and an optional slot under it. It enters once on load with the kit's
`rise` (800 ms, 150 ms delay, 14px up), fade only with reduced motion.

It replaces `PageIntro` on every page that uses it today: shop, category, occasions, one occasion,
cart, checkout, checkout review, privacy, and My account. The boards draw all of these with the same
band (checked: `CheckoutCart`, `CheckoutDetails`, `AccountAccount`, `StoryPrivacy`).

**What stays under the band for now** (listed as D-06): the rows that sit *inside* the band on the
boards (shop category tabs, checkout steps, account tabs, the occasion photo) are redesigned by their
own features (026–028). In 024 they stay where they are today, just under the band, so no old-styled
row ends up on a dark ground. Small items the boards put in the band without a new design (the item
count on the cart, "Last updated" on privacy) go in the slot.

`PageIntro`, `PageEyebrow` and `PAGE_TITLE_CLASSES` are deleted.

## R11. Kraft tag and product card

**Decision**:

- `KraftTag` component from the kit's `.kt`: kraft `#D9BE94`, pomegranate text, corners 3px start /
  6px end, shadow `0 2px 6px rgba(58,30,36,.12)`, the dot 8px at 9px from the start (normal) or 6px at
  7px (small, 13px 500 text, padding 5px 10px 5px 20px logical). The `out` kind is ink `#33282A` with
  paper text and a gold dot, and reads "Sold out". `Price` keeps formatting the amount inside it.
- `ProductCard` from the kit's `.pc`: the whole card is one link (photo in a `lift` wrapper with the
  small tag at 8px from the start and bottom (12px on desktop), name Alexandria 300 17px / 19px
  desktop, 10px / 14px under the photo, category 13px muted 2px under the name). The heart is an icon
  button 8px from the top-end corner on a paper circle at 92%, outside the link. Hover: the card lifts
  2px (200 ms), the second photo fades in, the photo zooms 1.03 (600 ms `--ease-photo`). No "Add to
  cart", no stars, no stock badge or suffix (the sold-out tag says it) (clarification 1).
- `ProductCardView` gains `categoryName` (localized), read in the same query; no schema change.
- The grid (`grid-p`): 2 columns, gap 28px / 12px on phones; 4 columns, gap 48px / 24px on desktop.
  Page grids that differ on their boards (category page: 3 columns) are set by their features.
- Tests that added to the cart from a card now add from the product page
  (`tests/e2e/helpers/cart.ts` and the specs listed in the plan).

## R12. Buttons, icon buttons, badge, focus ring

**Decision** (kit values):

- `Button` variants: `default` = solid pomegranate (`b-dark`, hover `#4A2830`); `paper` = solid paper
  on pomegranate (`b-paper`); `outline` = transparent with a 22% ink border, ink text, hover border
  ink; on a dark ground (`data-ground="dark"` ancestor) 40% paper border and paper text (`b-line`);
  `destructive` = kept for staff and confirm steps, error colour `#9B2F3F`; `ghost` = the icon
  button's tint on a plain button. `secondary` and `link` are removed (1 and 0 users; the one
  `secondary` becomes `outline`).
- Sizes: `default` 52px tall, padding-inline 26px, IBM Plex 500 16px, gap 10px; `sm` 44px, 18px,
  15px; `icon` 44px round. Full width with `w-full`. Corner 8px.
- Motion: hover lifts 1px, press is `scale(.98)` (180 ms `--ease-out`), a trailing arrow moves 3px
  toward the end on hover (mirrored in Arabic). Reduced motion: none of it moves.
- Icon button (`IconButton`): 44px circle, hover tint ink 6% on light, paper 8% on dark, 160 ms.
- Badge: gold circle, pomegranate 11px 500 text, 18px tall, min-width 18px, 5px padding, 5px from
  the top and 3px from the end of the icon button; "99+" above 99.
- Focus ring: 2px rose outline 2px out on light grounds, gold on dark; the Z3 links use the board's
  4px offset with a 4px corner.
- Small links get a 44px tap area with an invisible `::after` (kit: `inset:-12px -4px`).

## R13. Footer

**Decision**: Keep the live footer's content and order (clarified: "the live footer, kept as it is"),
and change only what the brand changes: the arch mark (open, rose) in place of the bloom, the
palette (paper fading to blush `#F6E6E2`), Z3 on its links, the focus ring. Its sizes stay today's;
where the home board's inline numbers differ from the live footer (tagline 26/34px, link gaps), the
live footer wins and the gap is listed as D-07 for the owner to confirm.

## R14. Twin words

**Decision** (clarification 2): delete `twin-word.tsx`, `src/i18n/twin-translations.ts`, every
`twin` message key in both files, the twin CSS in `globals.css`, and every use (home hero, home
section headings, About, Contact, the old page intro). The home, About and Contact layouts are
otherwise left for 025. The CLAUDE.md design section stops describing them.

## R15. Emails

**Decision**: Rebuild the shared layout in `src/lib/email/render.ts` from
[board-css/email.css](contracts/board-css/email.css) and [email-markup.html](contracts/board-css/email-markup.html):
page `#F3ECE8`, a 600px card `#FFFDFB` with 8px corners, the pomegranate band (the arch mark as an
image, "Zahra زهرة" in Alexandria 26px, the gold subline), the 6px mullion, the body (32px / 36px
padding, h1 Alexandria 300 32px with the rose accent word), the solid pomegranate button (52px), and
the blush footer (`#F7EEEB`) with the tagline. The order blocks on the board (detail rows, items,
totals, the kraft pay note, the dashed gift card) are restyled with it, because every order email
shares them. Below 520px the card goes edge to edge (the board's `@container (max-width: 520px)`
becomes an email `@media` rule, which email clients support better).

Emails can't rely on web fonts or rounded corners: inline styles, table layout, font stacks with
safe fallbacks, and the mark as a PNG (`npm run email:logo`, gold on pomegranate at 2x). Colours come
from `design-tokens.ts` as today (no hex in the email files).

## R16. Link previews, tab and home-screen icons

**Decision**: `npm run share:images` draws the arch mark (open, gold) on pomegranate for
`src/app/icon.svg`, `apple-icon.png` and `favicon.ico`, and redraws the link-preview images with the
new palette and mark. The preview layout itself (photo + name) stays.

## R17. Style guide

**Decision**: Rebuild `/style-guide` around the new pieces: palette (from `design-tokens.ts`), type
scale, buttons in every kind and state, icon buttons and badge, links (Z3, in-sentence, current),
kraft tags (normal, small, sold out), product card (normal, sold out, with and without second photo),
page opening (with and without path and lead), logo (rest and open), focus ring. Each on light and
dark grounds where it is used on both, in the page's language plus an Arabic sample. Old samples of
removed pieces go. The samples of pieces built later (cart, checkout, dialogs, sheets, dashboard)
stay until their features, using the new tokens.

## R18. Removing the old look (cause 3)

**Decision**: Each old piece is deleted in the same task that adds its replacement, and a unit guard
test (`tests/unit/no-old-brand.test.ts`) fails if any file in `src/` still mentions a removed
colour (`#74625f`, `#eee1dc`, `#f8e7e4`, `#7d3a45`, `#5f7357`, `#f5eeea`, `#b42318`, `#3f4c3d`), a removed
component (`PageIntro`, `PageEyebrow`, `TwinWord`, `BloomMark`, `AnimatedBloomMark`, `BloomShape`), a
removed token class (`text-leaf`, `bg-leaf`) or the removed button variants.

## R19. Checking with the owner (clarification 4)

**Decision**: The tasks are split into four groups, each ending with a stop:

1. Tokens, type, buttons, links, icon buttons, badge, focus ring (+ the style guide's sections for
   them, so they can be seen).
2. Logo, header, footer.
3. Page opening, kraft tag, product card.
4. Emails, link previews and icons, the rest of the style guide, CLAUDE.md.

At each stop: run the measurement test for the group, take side-by-side pictures (board left, site
right) at 390, 768, 1023, 1024 and 1440 in English and Arabic (`quickstart.md` explains how), update
[differences.md](differences.md), and wait for the owner's go-ahead on the running dev server.

## R20. Next.js and dependencies

No new package. No new Next.js API: the pieces are server components with two small client parts
(the logo's hover, and the existing header client parts). `AGENTS.md` asks to read the Next docs in
`node_modules/next/dist/docs/` before writing code; the implement step does that for anything it
touches beyond plain components.
