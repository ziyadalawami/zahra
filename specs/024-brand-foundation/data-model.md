# Data Model: Brand Foundation (024)

No database change. The "data" of this feature is the design tokens, one new field on the product
card view, and the list of differences.

## 1. Colour tokens

Declared in `:root` of `src/app/globals.css`, mapped by `@theme inline`, listed in
`src/lib/design-tokens.ts`; `tests/unit/theme-contrast.test.ts` checks that both match and that every
pair in section 2 meets its ratio. All values come from
[contracts/board-css/shared-kit.css](contracts/board-css/shared-kit.css) unless the note says otherwise.

### shadcn roles (kept names, new values)

| Token | Old | New | Kit source / note |
|-------|-----|-----|-------------------|
| `background` | `#fcf8f6` | `#FCF8F6` | `.pg` background (paper) |
| `foreground` | `#33282a` | `#33282A` | `.pg` colour (ink) |
| `card` | `#ffffff` | `#FFFDFB` | `.panel`, `.chip`, `.inp` background |
| `card-foreground` | `#33282a` | `#33282A` | ink |
| `popover` / `popover-foreground` | `#ffffff` / `#33282a` | `#FFFDFB` / `#33282A` | as `card` |
| `primary` | `#a24a5b` | `#A24A5B` | rose: selected and accent (`.chip[aria-pressed]`, `.qt [aria-current]`, `.rose`) |
| `primary-foreground` | `#ffffff` | `#FCF8F6` | paper on rose (`.qt a[aria-current]`) |
| `secondary` | `#f8e7e4` | `#F4DCD7` | blush (`.note.warn`, `.applied .chip`) |
| `secondary-foreground` | `#7d3a45` | `#8A3A49` | `.st.preparing` text |
| `muted` | `#f5eeea` | `#EADFD3` | photo ground (`.tile`, `.thumb`) |
| `muted-foreground` | `#74625f` | `#5E5250` | `.muted`, `.lbl` |
| `accent` | `#ebeee5` | `#EBEEE5` | sage (`.sage`, `.note.ok`) |
| `accent-foreground` | `#3f4c3d` | `#33282A` | ink on sage |
| `border` | `#eee1dc` | `rgba(58,30,36,0.14)` | `.rule`, `.tabs`, `.tbl th` lines. Not part of the hex check (decorative lines). |
| `input` | `#958581` | `#958581` (kept) | the kit's `rgba(58,30,36,.22)` fails 3:1 for field borders (D-08) |
| `ring` | `#a24a5b` | `#A24A5B` | `:focus-visible` (rose) |
| `destructive` | `#b42318` | `#9B2F3F` | `.fld .err`, `.inp.bad` |
| `success` | `#2e6b3b` | `#3B5530` | `.st.done` text |
| `warning` | `#8a5300` | `#6B4A1E` | `.st.pending` text |
| `leaf` | `#5f7357` | removed | no place in the kit; its users move to `muted-foreground` or `accent` |

### Brand tokens (new)

| Token | Value | Kit source |
|-------|-------|------------|
| `pomegranate` | `#3A1E24` | `.dark`, `.hd`, `.op`, `.b-dark`, `.pgn[aria-current]` |
| `pomegranate-hover` | `#4A2830` | `.b-dark:hover` |
| `mullion` | `#5C303A` | `.mull` (window bar), email `.mull` |
| `paper` | `#FCF8F6` | `.b-paper`, text on pomegranate |
| `ink` | `#33282A` | `.kt.out` background, text |
| `gold` | `#E3B866` | `.badge`, accent word and current link on pomegranate, focus ring on dark |
| `kraft` | `#D9BE94` | `.kt` |
| `kraft-light` | `#F1E3CC` | `.kraft`, `.note.info`, email `.paynote` |
| `blush-soft` | `#F6E6E2` | footer gradient end (home board footer, links board) |
| `photo-ground` | `#EADFD3` | `.tile` behind a photo (same value as `muted`) |
| `email-page` | `#F3ECE8` | email `.pg` |
| `email-foot` | `#F7EEEB` | email `.foot` |

### See-through colours (no token; opacity modifier on a base token)

| Kit value | Written as | Used by |
|-----------|-----------|---------|
| `rgba(58,30,36,0.14)` | `pomegranate/[.14]` | lines (`border`) |
| `rgba(58,30,36,0.22)` | `pomegranate/[.22]` | outline button border |
| `rgba(58,30,36,0.06)` | `pomegranate/[.06]` | icon button hover on light |
| `rgba(58,30,36,0.12)` | `pomegranate/[.12]` | kraft tag shadow |
| `rgba(252,248,246,0.08)` | `paper/[.08]` | icon button hover on dark |
| `rgba(252,248,246,0.4)` | `paper/40` | outline button border on dark |
| `rgba(252,248,246,0.7)` | `paper/70` | path of links in the opening |
| `rgba(252,248,246,0.72)` | `paper/[.72]` | `.lbl` on dark |
| `rgba(252,248,246,0.8)` | `paper/80` | lead (`.muted`) on dark |
| `rgba(252,248,246,0.85)` | `paper/85` | Z3 stem on dark |
| `rgba(252,248,246,0.92)` | `paper/[.92]` | heart button ground on photos |
| `rgba(51,40,42,0.35)` | `ink/35` | in-sentence link underline (links board) |

## 2. Contrast pairs

The test list (`CONTRAST_PAIRS`) is rebuilt around the pairs the 024 pieces use. Ratios measured
while planning (WCAG 2.2: text 4.5:1, large text, icons and meaningful borders 3:1):

| Foreground | Background | Ratio | Rule | Where |
|-----------|------------|-------|------|-------|
| ink | paper | 13.46 | text | body |
| muted-foreground | paper | 7.11 | text | leads, labels |
| muted-foreground | photo-ground | 5.71 | text | — |
| muted-foreground | kraft-light / sage / secondary | 5.93 / 6.39 / 5.74 | text | notes |
| primary (rose) | paper / card | 5.43 / 5.64 | text | accent words, current links |
| primary (rose) | blush-soft | 4.73 | text | footer links at its foot |
| primary-foreground | primary | 5.43 | text | selected chips and tabs |
| paper | pomegranate | 14.30 | text | header, opening, buttons |
| gold | pomegranate | 8.13 | text | accent word, current link, badge ground |
| pomegranate | gold | 8.13 | text | badge number |
| pomegranate | kraft | 8.44 | text | price tag |
| paper | ink | 13.46 | text | sold-out tag |
| paper/70 (≈ `#C2B7B7`) | pomegranate | 7.73 | text | path of links |
| paper/80 (≈ `#D5CCCC`) | pomegranate | 9.59 | text | lead on dark |
| destructive | paper / card | 6.93 / 7.21 | text | errors |
| success / warning | card | 8.19 / 7.89 | text | status text |
| secondary-foreground | secondary | 5.77 | text | blush notes |
| input | paper | 3.34 | non-text | field border (kept, D-08) |
| ring (rose) | paper | 5.43 | non-text | focus ring |
| gold | pomegranate | 8.13 | non-text | focus ring on dark |

The test computes the see-through rows by mixing the colour over its ground first.

Two kit values are below 3:1 and are allowed because they are decorative, not the only cue:
the outline button border (`pomegranate/[.22]`, 1.55:1; the button is named by its text) and the
in-sentence link underline (`ink/35`, 2.04:1; the underline is the cue, its colour is not).

## 3. Other tokens

| Token | Value | Source |
|-------|-------|--------|
| `--radius` | `0.5rem` (8px) | every `border-radius:8px` in the kit |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | kit `--ease` (unchanged) |
| `--ease-photo` | `cubic-bezier(0.33, 1, 0.68, 1)` | kit `--photo` (unchanged) |
| `--wrap-max` | `1440px` | `.wrap{max-width:1440px}` |
| `--wrap-pad` | `16px`, `64px` at `lg` | `.wrap` padding |

The old `--shadow-soft`, `--ease-drawer` (kept: drawers still use it), `--font-caps`/`--font-engraved`
(old label style) are reviewed in the tasks: kept only if a piece still uses them.

## 4. Product card view (code only, no schema change)

`ProductCardView` in `src/lib/catalog/localize.ts` gains:

| Field | Type | Rule |
|-------|------|------|
| `categoryName` | `string` | the product's category name in the page's language, from the same query (`pick(locale, nameEn, nameAr)`); never the other language |

`rating` stays on the view (the product page and the wishlist still show it) but the card no
longer renders it.

## 5. List of differences

A Markdown table in [differences.md](differences.md), one row per difference:

| Column | Meaning |
|--------|---------|
| `D-nn` | its number, cited by the measurement test's value table |
| Piece | which piece |
| Board says | the board value, with the board's name |
| Site does | what the site does |
| Why | the reason |
| Owner | the owner's decision: `keep site`, `match board`, or `open` |

Rows are added during planning and at each of the four checks (FR-005, FR-030). A row marked `open`
blocks the end of the feature.
