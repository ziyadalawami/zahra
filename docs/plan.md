# Plan

## Rebrand and redesign (started 2026-12-17)

Why: the old look used common choices (a creamy palette, very soft corners, the usual
full-width hero), wasn't built phone first, and had little brand character. The new brand is
settled on the design canvas: pomegranate `#3A1E24`, gold on dark, rose on light, paper
`#FCF8F6`, kraft price tags, the arch logo, 8px corners, Alexandria headings with one accent
word, the basket icon.

- **Design:** the canvas (https://claude.ai/artifact/EsGeng6nfUpMn6ZtCKXdbq). Pictures of every
  board are in `E:\dev\zahra\design\redesign-2026-12\` (the main folder, local only), listed in its `INDEX.txt`.
- **Source of truth:** the canvas until a page is built, then the code. Later changes are mocked
  from the real pages.
- **Each feature:** Spec Kit (`/speckit-specify` → `clarify` → `plan` → `tasks` → `analyze`, then
  `implement`), its own `NNN-name` branch, two commits (plan, implementation), checked in both
  English and Arabic.

### Steps

- [ ] **0. Constitution.** Principle VII says the site "MUST feel like entering a garden" with a
      "soft, elegant, fresh, and delicate" mood. The new brand is a warm florist's studio. Update
      the wording with `/speckit-constitution` before the first spec. (Tiny.)
- [ ] **024 brand-foundation.** Everything the pages build on: colour tokens and
      `design-tokens.ts`, type, 8px corners, buttons, kraft tags, the arch logo (replaces the
      bloom mark, with `email:logo` and `share:images` redrawn, favicon included), header (basket
      icon), footer, the dark page opening that replaces `PageIntro`, product cards, the emails'
      shared layout, `/style-guide`, and the CLAUDE.md design-system section.
      Boards: home (header, footer), `emails/`, any page for the opening and cards.
      🎬 Motion: the site's existing motion is kept (owner, 2026-12-18); the boards' motion
      waits for the motion round after the redesign. New pieces with no old motion use the board's.
- [ ] **025 home-and-story.** Home, About, Contact, Privacy. Boards: `home/`, `story/`,
      `arabic/ArHome*`.
      🎬 **Animation round after the build:** `/find-animation-opportunities` on home and About,
      then `/animate`, then `/review-animations` before merging. (Hero entrance, occasion
      strip, the "how a bouquet is made" steps.)
- [ ] **026 shop-and-product.** Shop, category, occasions and one occasion, product page, all
      reviews, search, filters, the phone menu. Boards: `shop/`, `arabic/ArShop*`,
      `arabic/ArProduct*`.
      🎬 **Animation round after the build:** product gallery, heart, add to cart, filter sheet,
      phone menu.
- [ ] **027 cart-and-checkout.** Cart, empty cart, checkout details, review and pay, order
      placed. Boards: `checkout/`, `arabic/ArCart*`, `arabic/ArDetails*`.
      🎬 **Animation round after the build:** quantity changes, removing a line, the checkout
      steps, the order-placed moment.
- [ ] **028 account-auth-errors.** My account, orders, wishlist, reviews, write a review, their
      empty pages, log in, sign up, password pages, 404, the connection error. Boards:
      `account/`, `auth/`, `errors/`, `arabic/ArOrders*`.
      🎬 Small animation round: tabs, empty states, the auth card. Skip it if nothing stands out.
- [ ] **029 admin.** All admin pages. Boards: `admin/`.
      🎬 No animation round: staff tools stay still.
- [ ] **Finish (once, after 029):** `/fix-layout-shift` and `/break-ui` on home, shop, product,
      cart, checkout and My orders, in both languages. Then the PageSpeed check on the live site.

### Notes for building (found on the canvas)

- Arabic: write spacing and corners as start/end, never left/right (the price tag's dot and the
  sort box's arrow broke in Arabic until fixed). Phone number fields stay left to right.
- The live "same-day delivery" message says "قبل 2 ساعة"; it needs Arabic plural forms
  ("ساعتين"). Fix it in 026.
- Small links get a 44px tap area without changing their look.

## Later

- (nothing yet)
