# List of differences: Brand Foundation (024)

Every place where the site does not do exactly what its board does (FR-005). The owner decides each
row: `keep site`, `match board`, or `open`. A row marked `open` blocks the end of the feature. Rows
are added during planning and at each of the four checks (FR-030). The measurement test's value
table cites these numbers.

Two differences were decided before planning, so they are not listed: the layout switch at 1024px
instead of 900px, and the Z3 link style in place of the boards' straight gold underline.

| D | Piece | Board says | Site does | Why | Owner |
|---|-------|-----------|-----------|-----|-------|
| D-01 | Header logo | Home board (`FinalPhone`): mark 24px, words 20px on phones | 26px / 22px at every width, as every other board | The home board is older than the shared kit (research R1) | keep site |
| D-02 | Kraft tag shadow | Home board: `0 2px 8px` at 14% | `0 2px 6px` at 12%, as the shared kit | Same as D-01 | keep site |
| D-03 | Button timing | Home board: 160ms; shared kit: 180ms, press 98% | Today's timing kept: 200 ms, press 97% in 160 ms | Motion stays as it is until the owner's motion round after the redesign (Stop 3) | kept |
| D-04 | Home header on desktop | Home board: see-through over the hero | Solid pomegranate bar | The home hero is rebuilt in 025, which decides this | keep site |
| D-05 | Header position | Boards: not shown (a board doesn't scroll) | Stays at the top while scrolling, as today | Keeps today's behaviour and the offline notice in view | keep site |
| D-06 | Rows inside the opening | Boards: category tabs, checkout steps, account tabs and the occasion photo sit inside the dark band | They stay under the band, as today | Their redesign belongs to 026–028; an old-styled row on the dark ground would look broken. **Finished** for checkout by 027: the steps are in the opening | keep site |
| D-07 | Footer sizes | Home board: tagline 26px / 34px, links 14px / 36px apart | Today's live footer sizes | The board marks it "the live footer, kept as it is" | keep site |
| D-08 | Field border | Shared kit: pomegranate 22% (1.55:1) | `#958581` (3.34:1), as today | The kit value is below the 3:1 rule for field borders; fields are redesigned in 026/027. **Finished** by 027: the board's 52px field with this border, site-wide | keep site |
| D-09 | Single links inside pages | Links board: a link on its own line gets the Z3 stem | The `text-link` class (about 40 links, mostly admin, account and checkout) keeps today's rose link until its page is redesigned; the style guide, header and footer have Z3 now | Each sits inside a page that 026–029 rebuild; changing them now would restyle those pages piecemeal. **Finished** for the cart, checkout, order and payment pages by 027 | keep site |
| D-10 | Icon inside a button | Shared kit: every icon in a button moves 3px on hover (`.btn:hover svg.ico`) | No icon moves, as today | Motion stays as it is until the owner's motion round (Stop 3) | kept |
| D-11 | Open search row | Boards: only the search icon; the open row is not drawn | Today's row under the header in the new colours (clarification 3); full width on phones; from 1024px a 560px card under the icons at the header's end edge, styled like the account menu (owner, Stop 2) | Nothing to copy; a new search design belongs to 026 | keep site |
| D-12 | Phone menu | Boards: only the menu button; the open menu is not drawn | Today's light panel from the inline end, all five links (Home included) in the Z3 style at 24px, then the language link and account | Nothing to copy; the board's four header links leave Home to the logo, which the phone menu keeps for reach | keep site |
| D-13 | Basket count | Boards: a still gold badge | The old count roll kept on the gold badge: up 300 ms, down 200 ms, the first item grows it in, at zero it fades (design-motion 2026-11-29) | The owner asked to keep it (Stop 2) | kept |
| D-14 | Content under the page opening | Boards: everything on the 1440px frame (16px / 64px sides) | The band's words sit on the frame; the content under it keeps today's 1152px column for now, so on wide screens their start edges differ | The content areas (shop grid and filters, cart, checkout, account, privacy) are redesigned in 026–028 and move onto the frame there. **Finished** for the cart, checkout and order pages by 027 | keep site |
| D-15 | "Your account" label | Kit: the opening has a path, a title and a lead | The account pages' small "Your account" label above the title is gone; the auth pages keep it on their card | The opening has no label line; the account tabs under the band already say where you are | keep site |
| D-16 | Card hover | Kit `.pc`: the card lifts 2px, the photo zooms 3%, the second photo fades in | Today's bloom kept: the second photo opens from the centre, the name turns rose | The owner asked for the bloom back and keeps all motion until the round after the redesign (Stop 3) | kept |
| D-17 | Home "Our picks" | Home board: phones a 2-column swipe grid with the small tag; from 1024px large photos with the big kraft tag holding the name and the price | The shop card everywhere for now; the home grid keeps its own layout | The home page is rebuilt in 025, which builds the picks section with the big name-and-price tag | keep site |
| D-18 | Other motion | Kit: icon buttons tint in 160 ms, the page opening rises 14 px in 800 ms | Icon buttons keep today's 150 ms and press; the opening's words rise in as `PageIntro` did (`hero-enter`) | Same as D-16. New pieces with no old motion (the Z3 links you chose, the arch mark, the dark search and menu panels) keep their board motion | kept |
| D-19 | Email button arrow | Email board: "View your order" with an arrow icon | The button without the arrow | Many email apps don't draw inline SVG, and an image arrow would show as a broken box with images off | keep site |
| D-20 | Header sample on the style guide | Research R17: a header sample | The style guide's own header is the sample; no second copy | A second header would repeat the page's landmarks (two banners, two main navs) for screen readers | keep site |
