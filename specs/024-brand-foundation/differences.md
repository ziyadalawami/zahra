# List of differences: Brand Foundation (024)

Every place where the site does not do exactly what its board does (FR-005). The owner decides each
row: `keep site`, `match board`, or `open`. A row marked `open` blocks the end of the feature. Rows
are added during planning and at each of the four checks (FR-030). The measurement test's value
table cites these numbers.

Two differences were decided before planning, so they are not listed: the layout switch at 1024px
instead of 900px, and the Z3 link style in place of the boards' straight gold underline.

| D | Piece | Board says | Site does | Why | Owner |
|---|-------|-----------|-----------|-----|-------|
| D-01 | Header logo | Home board (`FinalPhone`): mark 24px, words 20px on phones | 26px / 22px at every width, as every other board | The home board is older than the shared kit (research R1) | open |
| D-02 | Kraft tag shadow | Home board: `0 2px 8px` at 14% | `0 2px 6px` at 12%, as the shared kit | Same as D-01 | open |
| D-03 | Button timing | Home board: 160ms | 180ms, as the shared kit | Same as D-01 | open |
| D-04 | Home header on desktop | Home board: see-through over the hero | Solid pomegranate bar | The home hero is rebuilt in 025, which decides this | open |
| D-05 | Header position | Boards: not shown (a board doesn't scroll) | Stays at the top while scrolling, as today | Keeps today's behaviour and the offline notice in view | open |
| D-06 | Rows inside the opening | Boards: category tabs, checkout steps, account tabs and the occasion photo sit inside the dark band | They stay under the band, as today | Their redesign belongs to 026–028; an old-styled row on the dark ground would look broken | open |
| D-07 | Footer sizes | Home board: tagline 26px / 34px, links 14px / 36px apart | Today's live footer sizes | The board marks it "the live footer, kept as it is" | open |
| D-08 | Field border | Shared kit: pomegranate 22% (1.55:1) | `#958581` (3.34:1), as today | The kit value is below the 3:1 rule for field borders; fields are redesigned in 026/027 | open |
