# Contract: the pieces and their board values

Every number a piece must have, with the board rule it comes from. "Phone" is the base style (390 to
1023px wide); "Desktop" is `lg` (1024px and up), which stands in for the boards' 900px container rule
(research R3). Sides are written as start/end (research R9). The measurement test's value table
(`tests/e2e/helpers/board-values.ts`) is written from this file; if a value here changes, the table
changes with it.

Sources: [shared-kit.css](board-css/shared-kit.css) (K), [links-z3.css](board-css/links-z3.css) (Z),
[logo.js](board-css/logo.js) (L), [email.css](board-css/email.css) (E),
[header-footer-inline.html](board-css/header-footer-inline.html) (H),
[shop-markup.html](board-css/shop-markup.html) (M).

## Page frame

| Property | Phone | Desktop | Source |
|----------|-------|---------|--------|
| Page text | IBM Plex Sans 16px / 1.55, ink on paper | same | K `.pg` |
| Content width (`wrap`) | max 1440px, padding-inline 16px | padding-inline 64px | K `.wrap` |
| Headings | `text-wrap: balance` on h1, h2 | same | K `h1,h2` |

## Type

| Style | Phone | Desktop | Source |
|-------|-------|---------|--------|
| Display face (`d`) | Alexandria 300, letter-spacing −0.025em (0 in Arabic) | same | K `.d`, `.ar` |
| `h1` | 40px / 1.08 | 64px / 1.05 | K `.h1` |
| `h2` | 32px / 1.1 | 48px / 1.08 | K `.h2` |
| `h3` | 22px / 1.2, weight 400 | 24px | K `.h3` |
| Lead | 16px / 1.55 | 18px | K `.lead` |
| Label | 13px, 500, 0.01em (0 in Arabic), muted ink; paper 72% on dark | same | K `.lbl` |
| Accent word (`em`) | not italic, 400, rose; gold on pomegranate | same | K `.d em` |

## Buttons (`Button`)

| Property | Value | Source |
|----------|-------|--------|
| Height / padding-inline | 52px / 26px; `sm` 44px / 18px | K `.btn`, `.b-sm` |
| Text | IBM Plex Sans 500 16px (`sm` 15px), no wrap | K `.btn` |
| Gap to icon | 10px | K `.btn` |
| Corner / border | 8px / 1px transparent | K `.btn` |
| `default` | pomegranate ground, paper text; hover `#4A2830` | K `.b-dark` |
| `paper` | paper ground, pomegranate text | K `.b-paper` |
| `outline` | transparent, ink text, border pomegranate 22%, hover border ink; on dark: paper text, border paper 40% | K `.b-line` |
| Hover / press | lift 1px / back to 0 and `scale(.98)` | K `.btn:hover`, `:active` |
| Arrow | moves 3px toward the end on hover (mirrored in Arabic) | K `.btn:hover svg.ico` |
| Timing | transform 180ms `--ease-out`; colours 180ms ease | K `.btn` |
| Reduced motion | no transition, no movement | K reduced-motion block |

## Icon button and badge

| Property | Value | Source |
|----------|-------|--------|
| Icon button | 44×44px, round, no border, colour inherited | K `.ib` |
| Hover | ground pomegranate 6% (light) / paper 8% (dark), 160ms | K `.ib:hover` |
| Icons | Lucide 22px, stroke 1.25, round caps and joins | K `.ico`, M |
| Badge | 18px tall, min-width 18px, padding-inline 5px, radius 9px, gold ground, pomegranate 11px 500, line-height 18px, centred | K `.badge` |
| Badge place | 5px from the top, 3px from the end of its icon button | K `.badge` |

## Links

| Kind | Value | Source |
|------|-------|--------|
| Header / footer / single link | Alexandria 300 17px (footer 16px; single link IBM Plex 500 16px), 44px tall, letter-spacing −0.01em (0 in Arabic), padding-inline-end 6px | Z `.nav` |
| Stem | 12px tall box, 3px above the link's bottom edge (Arabic 1px); paper 85% on dark, ink on light | Z `.ln` |
| Stem drawing | wave length 90, height 0.8, calming over the last 18 units; one leaf 11 units before the tip; five petals r 1.05 at 1.75 from the centre, centre r 0.7 in the ground colour | Z, `links-board.py` |
| Grow | clip from the start side; in 340ms, out 180ms, `--ease-out` | Z `.ln`, `.nav:hover .ln` |
| Leaf | opens at 100ms (260ms transform, 160ms fade; the board's 400ms felt like a wait, owner 2026-12-22), from `scale(.25)` | Z `.lf` |
| Blossom | opens at 120ms (300ms; board 380ms), from `scale(.3) rotate(-70deg)` | Z `.tip` |
| Current page | whole stem shown; gold on dark, rose on light | Z `[aria-current]` |
| In a sentence | underline 1px, offset 5px, ink 35%; hover rose text and line, 200ms | Z `.il` |
| Focus | outline 2px, offset 4px, radius 4px; rose, gold on dark | Z `a:focus-visible` |
| Reduced motion | no grow or turn; line, leaf and blossom fade 200ms | Z reduced-motion block |
| Hover gate | hover motion only under `(hover:hover) and (pointer:fine)`; press (`:active`) shows the open state | Z |

## Focus ring (everything else)

2px solid outline, offset 2px: rose on light grounds, gold inside the header, the opening and any
dark section. K `:focus-visible`.

## Small tap areas

Path-of-links links and small text links get an invisible `::after` at `inset: -12px -4px`, so the
tap area is at least 44px without moving anything. K `.crumb a::after`.

## Logo

| Property | Value | Source |
|----------|-------|--------|
| Mark | the arch `M20 98V46A30 30 0 0 1 80 46V98Z` with the stems and three blossoms cut out (mask), view box `16 10 68 90` | L |
| Header mark | 26px tall × 20px wide, gold, at every width | M (`data-zm="26"`) |
| Header words | "Zahra" Alexandria 400 22px −0.01em + "زهرة" Alexandria 400 22px, 8px apart, paper; the page's language first | M |
| Header link | 44px tall, flex, gap 8px | M |
| Hover | opens over 900ms, closes over 700ms (scaled by distance, min 35%), ease-out cubic, blossoms start 0 / 0.08 / 0.16 of the way (lowest first); pointer only; still with reduced motion | L |
| Footer mark | open, rose, 30px tall phone / 34px desktop | H |
| Email mark | open, gold on pomegranate, PNG at 2× | E `.band` |

## Header (`SiteHeader`)

| Property | Phone | Desktop | Source |
|----------|-------|---------|--------|
| Ground / text | pomegranate / paper | same | K `.hd` |
| Height | 60px | 76px | K `.hd` |
| Padding-inline | start 16px, end 6px | start 64px, end 52px | K `.hd` |
| Layout | logo at start, icons at end (space-between) | grid `1fr auto 1fr`: logo, links, icons | K `.hd` |
| Main links | hidden | 4 links, 40px apart | K `.hd .nv` |
| End group | search, basket, menu | language (16px, 12px before the icons), search, account, basket | M |
| Position | sticky at the top (D-05) | same | — |

## Page opening (`PageOpening`)

| Property | Phone | Desktop | Source |
|----------|-------|---------|--------|
| Ground / text | pomegranate / paper | same | K `.op` |
| Padding-block | 28px / 40px | 40px / 64px | K `.op .in` |
| Path of links | 13px, paper 70%, 8px gaps, "/" between, current page not a link; hover paper | same | K `.crumb` |
| Title | `h1` style, paper, accent word gold | same | K `.h1`, `.op .d em` |
| Lead | lead style, paper 80%, max 560px, 14px under the title | same | M |
| Entrance | rise 14px and fade in, 800ms `--ease-out`, 150ms delay; none with reduced motion | same | K `.enter` |

## Kraft tag (`KraftTag`)

| Property | Normal | Small | Source |
|----------|--------|-------|--------|
| Ground / text | kraft / pomegranate | same | K `.kt` |
| Padding (block, inline-end, inline-start) | 10px, 14px, 26px | 5px, 10px, 20px | K `.kt`, `.kt.sm` |
| Text | inherits | 13px 500 | K `.kt.sm` |
| Corners | 3px start, 6px end | same | K `.kt` |
| Shadow | `0 2px 6px` pomegranate 12% | same | K `.kt` |
| Dot | 8px circle, 9px from the start, centred, pomegranate | 6px, 7px from the start | K `.kt::before` |
| Sold out | ink ground, paper text, gold dot, text "Sold out" | same | K `.kt.out`, M |

## Product card (`ProductCard`)

| Property | Phone | Desktop | Source |
|----------|-------|---------|--------|
| Photo | 4:5, 8px corners, photo-ground behind | same | K `.pc .tile`, `.tile` |
| Tag | small kraft tag, 8px from the start and bottom | 12px | K `.pc .kt` |
| Heart | icon button on paper 92%, 8px from the top and end; hover paper; saved: rose, filled | same | K `.pc .heart` |
| Name | Alexandria 300 17px / 1.25, 10px under the photo | 19px, 14px under | K `.pc .nm` |
| Category | 13px muted ink (paper 70% on dark), 2px under the name | same | K `.pc .ct` |
| Hover | the photo block lifts 2px (200ms `--ease-out`); second photo shows; photo zooms 1.03 (600ms `--ease-photo`) | same | K `.pc .lift`, `.b2`, `.tile img` |
| Grid | 2 columns, gaps 28px (rows) 12px (columns) | 4 columns, 48px / 24px | K `.grid-p` |

## Footer (`SiteFooter`)

The live footer stays (research R13). Changed: the arch mark (see Logo), the paper-to-`#F6E6E2`
ground, Z3 on its links, the focus ring. Everything else keeps today's values.

## Email layout

All values in [email.css](board-css/email.css) and [email-markup.html](board-css/email-markup.html):
card 600px, `#FFFDFB`, 8px; band pomegranate, padding 30px 24px 26px, words Alexandria 400 26px,
subline 12px 500 gold; mullion 6px `#5C303A`; body padding 36px 32px 32px, h1 Alexandria 300 32px /
1.2; button 52px, padding-inline 28px; footer `#F7EEEB`, 13px, tagline Alexandria 300 19px. Below
520px: card edge to edge, body padding 28px 20px 26px, h1 28px, detail rows stacked.
