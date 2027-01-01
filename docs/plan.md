# Plan

## Rebrand and redesign (started 2026-12-17)

Why: the old look used common choices (a creamy palette, very soft corners, the usual
full-width hero), wasn't built phone first, and had little brand character. The new brand is
settled on the design canvas: pomegranate `#3A1E24`, gold on dark, rose on light, paper
`#FCF8F6`, kraft price tags, the arch logo, 8px corners, Alexandria headings with one accent
word, the basket icon.

- **Design:** the canvas (https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq). Pictures of every
  board are in `E:\dev\zahra\design\redesign-2026-12\` (the main folder, local only), listed in its `INDEX.txt`.
- **Build from the canvas itself:** read the board's own HTML/CSS and copy its values. The pictures
  are only for finding a board.
- **Source of truth:** the canvas until a page is built, then the code. Later changes are mocked
  from the real pages.
- **Each feature:** Spec Kit (`/speckit-specify` → `clarify` → `plan` → `tasks` → `analyze`, then
  `implement`), its own `NNN-name` branch, two commits (plan, implementation), checked in both
  English and Arabic.

### Steps

- [x] **0. Constitution.** Principle VII says the site "MUST feel like entering a garden" with a
      "soft, elegant, fresh, and delicate" mood. The new brand is a warm florist's studio. Update
      the wording with `/speckit-constitution` before the first spec. (Tiny.)
- [x] **024 brand-foundation.** Everything the pages build on: colour tokens and
      `design-tokens.ts`, type, 8px corners, buttons, kraft tags, the arch logo (replaces the
      bloom mark, with `email:logo` and `share:images` redrawn, favicon included), header (basket
      icon), footer, the dark page opening that replaces `PageIntro`, product cards, the emails'
      shared layout, `/style-guide`, and the CLAUDE.md design-system section.
      Boards: home (header, footer), `emails/`, any page for the opening and cards.
      🎬 Motion: the site's existing motion is kept (owner, 2026-12-18); the boards' motion
      waits for the motion round after the redesign. New pieces with no old motion use the board's.
- [x] **025 home-and-story.** Home, About, Contact, Privacy. Boards: `home/`, `story/`,
      `arabic/ArHome*`.
- [x] **026 shop-and-product.** Shop, category, occasions and one occasion, product page, all
      reviews, search, filters, the phone menu. Boards: `shop/`, `arabic/ArShop*`,
      `arabic/ArProduct*`.
- [x] **027 cart-and-checkout.** Cart, empty cart, checkout details, review and pay, order
      placed. Boards: `checkout/`, `arabic/ArCart*`, `arabic/ArDetails*`.
- [x] **028 account-auth-errors.** My account, orders, wishlist, reviews, write a review, their
      empty pages, log in, sign up, password pages, 404, the connection error. Boards:
      `account/`, `auth/`, `errors/`, `arabic/ArOrders*`.
- [x] **029 admin.** All admin pages. Boards: `admin/`.
- [x] **030 home-depth-motion.** Depth and movement on the home page, and flowers in the footer. Mock:
      https://claude.ai/artifact/FZtWN2Nn9xzaZWbTzqqLY1 (fifth round, look A). Picked, and why:
      - The wall slides over the still window: the page feels like walking into the shop. No zoom on the
        hero, and no section that holds the page still, because both felt like the page was stuck.
        On 2026-12-31 the window's bars gave way to the whole photo, with the logo's arch on phones
        (https://claude.ai/artifact/FayCYqMMr2PiQfjXKMddce): calmer, and closer to the brand. The
        wooden sill and its plants then gave way to drawn flowers along the wall's top (version C of
        https://claude.ai/artifact/8VywhiQC7frHmnjGYzjgP8): the sill belonged to the old window, and
        the pots covered the words.
      - The moments flow past on desktop while the page scrolls on, slower at both ends so the first and
        last photo are seen. On phones they are swiped.
      - The shelf: a tap throws the flower and grows another, a small game that shows real products.
      - Step drawings move on hover, footer flowers lean from the cursor or a tap: small rewards that never
        get in the way.
      - A pause button, and a finished still version for people who turn motion off.
- [x] **🎬 Animation round (once, after 029).** Until then the site's existing motion stays as it is.
      `/find-animation-opportunities`, then `/animate`, then `/review-animations`. Places to look:
      - Home and About: hero entrance, occasion strip (Home's own movement came with 030)
      - Shop and product: gallery, heart, add to cart, filter sheet, phone menu
      - Cart and checkout: quantity changes, removing a line, checkout steps, order placed
      - Account and auth: tabs, empty states, the auth card
      - Admin: none, staff tools stay still
      Order planned 2026-12-31, one step at a time; the owner says when the next one starts:
      1. **Smooth scrolling.** Done 2026-12-31: the page itself was smooth, the moments row ticked (step 2), and
         the gift envelope held the page too long, so its hold was cut to about half.
      2. **"Made for your moments", endless.** Built 2026-12-31. The owner picked "Middle", then had it smoothed
         so a wheel's notches aren't felt, and asked for moving it by hand and an endless swipe on phones. Its
         speeds (`SOFTNESS`) are the rule for the rest. The page itself never stops; motion off keeps a still row.
         On a real phone the owner still saw it blur and two labels overlap (2027-01-01): touch phones now scroll
         the row themselves, and the labels of the second and fourth photos stand further in. On a laptop the
         drawn flowers under the mouse slowed the scroll, so they hold still until it stops.
      3. **What else should move.** The shelf's "Pause movement" is gone (2026-12-31): the flowers and
         leaf shadows lean once when seen and the window light comes up like the sun (owner's pick), then all rest. Nothing may move by itself for more than 5 seconds.
         `/find-animation-opportunities` run 2027-01-01 over the shop's pages, with a look at what already moves.
         The owner took all the recommended picks:
         - Remove: the step drawings' pen and their hover scene (broken lines for a second, and the parts come
           apart; the owner disliked both), and the arched windows' photos following the mouse (like the hero's).
         - Shorten: page openings to about 0.6 s on shop, cart, checkout and account pages. Home, About and
           Contact stay slow.
         - Add: (1) checkout's new address fields and cash confirmation open softly, (2) coupon and discount line,
           (3) errors under fields, (4) the phone occasions' text and dots, (5) review stars fill one by one,
           (6) the tick after a verified email or a new password draws itself.
         - Keep everything else that moves. Stay still: totals, delivery day and time, sections on scroll,
           account tabs, the product page's small photos.
         Home and About built 2027-01-01 from the mocks (still drawings and arches, addition 4).
         Shop and product built 2027-01-01 (short openings, addition 5, and the photo dots change like the
         occasions'). The openings of cart, checkout and account are done with them.
         Cart and checkout built 2027-01-01 (additions 1 to 3; 3 covers every form with errors under its fields).
         The notices open the same way now, so they also do in Firefox and Zen.
         Account and login built 2027-01-01: the tick (6) fades in instead of drawing itself (owner, from the mocks).
         That was the last group; next is `/review-animations`.
      4. **Build the picks** with `/animate`, one group at a time, mocks first, in the order above: Home and
         About, shop and product, cart and checkout, account and login. Each is looked at before the next.
      5. **Review.** `/review-animations` run 2027-01-01: the stars filled late when a rating changed, and some
         hover effects could stick on phones; both fixed. `/simplify` and the full tests
         passed the same day.
- [x] **Finish (once, after the animation round):** `/fix-layout-shift` and `/break-ui` on home, shop, product,
      cart, checkout and My orders, in both languages. Then the
      PageSpeed check on the live site. All done 2027-01-01: home, shop and a product page score 98 to 100 on a
      phone and 100 on desktop.

### Notes for building (found on the canvas)

- Arabic: write spacing and corners as start/end, never left/right (the price tag's dot and the
  sort box's arrow broke in Arabic until fixed). Phone number fields stay left to right.
- Small links get a 44px tap area without changing their look.

## Later

- Let staff upload a product's cut-out picture for the home page shelf (from 030).
- Real photos of the three empty vases on the shelf, to replace the drawn ones (from 030).
- A short `docs/design.md`: the design rules moved out of CLAUDE.md (which then points to it), plus a
  motion part. Best after the moments row is picked, because its speeds become the motion rule.
