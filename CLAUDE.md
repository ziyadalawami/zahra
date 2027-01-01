# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
My personal working rules (skills, Spec Kit steps, git, commits, tests, merging) are in
`~/.claude/CLAUDE.md` and apply here too. This file only holds what is specific to Zahra, and
where it differs (such as which tests to run), this file wins.

@AGENTS.md

## Project Overview

Zahra, a bilingual flower store: English and Arabic, with full right-to-left (RTL) support for Arabic. Each feature has its spec, plan, research and contracts in `specs/NNN-name/`. Read that folder before changing a feature:

| Spec | Feature |
|------|---------|
| 001 site-foundation | locale routing, header, footer, language switch |
| 002 user-auth | sign-up with email verification, login, password reset, throttling |
| 003 design-system | the garden theme, shadcn/ui, logo, hero slider, `/style-guide` |
| 004 product-catalog | categories, shop, product pages with gallery and flower info, seed data |
| 005 shop-discovery | eight occasions, name search, filters, home page |
| 006 shopping-cart | guest (cookie) and account carts, merged at login |
| 007 checkout | checkout, orders, "My orders" |
| 008 admin-panel | staff orders, products, photos, category and occasion text |
| 009 user-profile | "My account": name, phone, saved addresses, password |
| 010 product-extras | sorting, pagination, swipe gallery, main and hover photos |
| 011 product-inventory | stock counts, sold-out, low-stock admin views |
| 012 delivery-slots-fee | Morning/Afternoon/Evening slots with capacity, one delivery fee |
| 013 order-tracking-cancel | five statuses, customer timeline, cancelling a Pending order |
| 014 order-emails | order confirmation and status emails, one branded email layout |
| 015 card-payments | card (test mode) or cash on delivery, payment status, expiry |
| 016 wishlist | hearts, "My wishlist" (100 max) |
| 017 product-reviews | reviews with photos, staff approval, ratings |
| 018 discount-coupons | staff-managed coupons applied at checkout |
| 019 admin-customers-formatting | read-only admin customer list; one set of number and date rules |
| 020 roles-security-hardening | admin-only checks on every admin entry, ownership checks, device rate limits, input review, cookies and headers |
| 021 google-login | "Log in / Sign up with Google", linking by email, "Set a password" for Google-only accounts |
| 022 admin-dashboard | admin home dashboard: period picker, sales cards, orders placed per day, top products, orders by status, stock alerts |
| 023 offline-forms | forms held while offline with an amber "You're offline" toast, the "couldn't reach the store" error page, the offline notice |
| 024 brand-foundation | the rebrand's base: tokens, type, buttons, links, arch logo, header, footer, page opening, kraft tag, product card, emails, style guide |
| 025 home-and-story | Home, About, Contact and Privacy rebuilt from their boards: studio photo hero, gallery, occasion strip, picks, gift envelope |
| 026 shop-and-product | shop, category, occasion, product and all-reviews pages rebuilt from their boards; tabs with counts, filter sheet, same-day tile, related products, search panel with results while typing, phone menu |
| 027 cart-and-checkout | cart, empty cart, both checkout steps and the order page rebuilt from their boards; kraft summary tag, open calendar, coupon on both steps |
| 028 account-auth-errors | My account, orders, wishlist, reviews, the address and review forms, every login page, the 404 and error pages rebuilt from their boards; links between the account pages, status labels, login frame |
| 029 admin-pages | every staff page rebuilt from its board, in an admin frame of its own (side menu, or bar and section row on phones) instead of the shop's header and footer; tables that become cards on phones |
| 030 home-depth-motion | depth and movement on Home: a wall sliding over the still hero photo, the moments garden, the studio shelf, moving step drawings, the thread to the gift card; drawn flowers in every shop page's footer |

The 2026-11 storefront and admin redesign (branch `site-redesign`, merged) has no spec; the 2026-12 rebrand starts with 024. The rules are under **Design system** below.

## Architecture

- **Locale routing.** Every URL starts with `/en` (default, LTR) or `/ar` (RTL), set by `localePrefix: "always"` in `src/i18n/routing.ts`. `src/proxy.ts` (Next 16's replacement for `middleware.ts`) wraps next-intl's middleware and changes two things:
  - It removes `Accept-Language`, so the browser language is never used. A URL without a prefix goes to the `NEXT_LOCALE` cookie's locale, or to English.
  - It removes any `NEXT_LOCALE` Set-Cookie header. Only `LanguageSwitch` writes that cookie.
  - It answers a `POST` larger than its page allows with 413 (`maxBodyBytes` in `src/lib/request-size.ts`: 11 MB for `/{locale}/admin/products` and `/{locale}/reviews`, 1 MB elsewhere).
- **Layouts.** `src/app/layout.tsx` only passes its children through. `src/app/[locale]/layout.tsx` renders `<html lang dir>` (from `getDirection` in `src/i18n/locale-config.ts`), the fonts, `ShopChrome` (the header and footer, left out on admin pages), `NextIntlClientProvider`, and `CartProvider` with `WishlistProvider` inside it. `src/app/not-found.tsx` handles requests without a valid locale. `[locale]/[...rest]/page.tsx` shows the translated 404 page.
- **Page pattern** (see any `src/app/[locale]/*/page.tsx`):
  1. `resolveLocale(params)` (`src/i18n/resolve-locale.ts`) checks the locale and calls `setRequestLocale`.
  2. `getTranslations({ locale, namespace })` reads the text.
  3. `generateMetadata` uses `buildPageMetadata` (`src/lib/page-metadata.ts`), which adds hreflang links with `x-default` (the layout adds none). Indexable pages also get a canonical address and link-preview tags: the page's own photo (products, occasions) or the store's preview image (`src/lib/share-image.ts`, one per language). `noIndex` pages get neither.
  4. Pages that belong in the navigation go in `NAV_ITEMS` (`src/lib/nav-items.ts`).
- **Search engines.** `src/app/sitemap.ts` lists every indexable page in both languages (refreshed hourly) and `src/app/robots.ts` closes the private sections; their rules are in `src/lib/seo/sitemap-rules.ts`. Vercel previews are closed to crawlers. `favicon.ico`, `apple-icon.png` and `icon.svg` are in `src/app/`.
- **Static vs dynamic.** Home, `/products/{slug}`, `/occasions` and `/about` (its delivery times table) are prerendered from the database with `revalidate = 300`, so **`npm run build` needs the database running and migrated**. `/shop`, `/shop/{category}` and `/occasions/{occasion}` render per request, because they read the sort, filters and page from the address; their reads go through `unstable_cache` (tag `catalog`, kept in `.next/cache` across rebuilds). They share one read of the whole catalog (`getShopCatalog`), which also gives the tab and occasion counts, "You may also like" and the search answers. When the shape of a cached read changes, change its cache key too. Account-specific data reaches static pages from the browser: the header session (`useSession`), the cart count (`GET /api/cart`), saved hearts (`GET /api/wishlist`) and the review prompt (`GET /api/reviews/status`). Cart, checkout, orders, account, wishlist, reviews and admin pages are dynamic and `noindex`.
- **Search while typing** (026): `GET /api/search?locale=&q=` (`src/app/api/search/route.ts`, `src/lib/search/`) is public and read only, needs two letters, and answers with the first products in the shop's order, the total and the part of each name that matched (`findMatch`). `SearchResults` asks 200 ms after the last letter and drops the request before it. Recent searches stay in the browser (`recent-searches.ts`, localStorage), and the Privacy page says so.
- **No `loading.tsx`** on catalog, cart, checkout, order, account or admin routes. Streamed content never appears without JavaScript, and unknown slugs would return status 200 (004 research R15). Links into dynamic pages show `PendingLinkIndicator` instead. Only the `(auth)` group has a `loading.tsx`.
- **Forms and Server Actions.** Every form posts to a Server Action next to its page and works without JavaScript. Pass the action straight to `useActionState` and send `locale` as a hidden field (see `src/components/cart/add-to-cart-form.tsx`). **Don't `.bind()` Server Actions in client components**: on a no-JavaScript post, React's server renderer suspends forever and pins a CPU core. `no-bound-actions.test.ts` rejects it. Two-step actions (delete, status change, cancel) post `intent=review`, then `intent=confirm`. Stale writes are refused through `version` columns or an expected status. While the device is offline, `OfflineSubmitGuard` (in the locale layout) holds every submit, so nothing is sent and the page keeps its values, and `OfflineSubmitToast` (one amber `warning` toast in the cart's toast corner) says so until the connection returns. Forms need nothing of their own. `NumberFieldGuard`, beside it, keeps letters out of every field with a numeric, decimal or tel `inputMode` while typing; a paste goes to the server's check. A request lost on the way reaches `error.tsx`, which says the result can't be confirmed (`isConnectionError`).
- **Auth** (`src/lib/auth/`): Better Auth (`auth.ts`) uses the Prisma adapter and 30-day sessions that are never extended. Forms call `auth.api.*` from Server Actions inside `runWithEmailLocale`, not Better Auth's HTTP API. `src/app/api/auth/[...all]/route.ts` serves only `GET get-session`, `POST sign-out` and, while Google login is on, `GET callback/google`. Never reveal whether an email has an account (FR-035).
  - Google login (021): `GOOGLE_LOGIN` is `google` (real client), `fake` (tests and local; refused in production) or unset (no button). The start action `src/app/[locale]/(auth)/google-actions.ts` sets the short-lived `google_login` cookie (return path, pending heart) and redirects to Google; Better Auth's callback ends at the finish route `src/app/[locale]/(auth)/login/google/route.ts`, which runs the shared post-login steps (`after-login.ts`: guest cart, heart) or shows one of four `?google=` messages. The hooks in `google-hooks.ts` refuse emails Google hasn't verified, keep no Google tokens, allow one Google account per user, remove the password of an unverified account they link, and send the `googleLinked` email. The fake provider (`fake-google.ts`, page `src/app/test-google/authorize/`) uses the same callback. Google-only accounts get "Set a password" on My account, which sends the reset email (`password-reset-request.ts`).
  - Limits (`throttle.ts`, `throttle-store.ts`): login per email and device; per device, 5 sign-ups an hour, 5 reset requests and 5 verification resends in 15 minutes, 20 Google login starts in 15 minutes; coupons 10 failures per customer and 30 per device in 15 minutes. Refusals say how long to wait.
  - Cookies: the session and guest cart cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` exactly when `BETTER_AUTH_URL` is https (`SECURE_COOKIES` in `env.ts`, rule in `cookie-policy.ts`). Production must be https. There is no session cookie cache, so a role change applies on the next request.
  - `next.config.ts` sends basic browser protections on every response (no framing, `nosniff`, HSTS, referrer policy) and no `X-Powered-By`. There is deliberately no script content security policy.
- **Admin access** (`src/lib/admin/`): every admin page calls `requireAdmin(locale, returnPath)` and every admin action calls `authorizeAdminAction` first (`admin-entries.test.ts` checks every listed page and action; add new ones to its lists). The layout checks nothing. The role is `users.isAdmin`, changed only by `npm run admin:grant` or `npm run admin:revoke`. Admin logins older than 12 hours must log in again.
- **Pure rules vs stores.** Business rules live in plain, tested modules (`*-rules.ts`, `order-status.ts`, `delivery-slots.ts`, `order-pricing.ts`, `coupon-rules.ts`, `payment-rules.ts`, …), with tests in `tests/unit/`. Database writes live in server-only `*-store.ts` files. Each writing transaction locks rows in one fixed order: user → delivery settings → slot → coupon → products.
- **Orders and money paths:**
  - `orderTotals` (`src/lib/checkout/order-pricing.ts`) is the only place prices are added up.
  - `placeOrder` (`order-store.ts`) checks the reviewed snapshot against live values and takes stock with `takeStock` (`src/lib/catalog/stock-store.ts`), all in one transaction.
  - Every status write goes through `applyStatusChange` (`order-status-store.ts`), which also handles stock, payment status and refund flags.
- **Payments** (`src/lib/payments/`): `PAYMENT_PROVIDER=stripe` (test keys only) or `fake`. The fake gateway signs its events and sends them to the real webhook, so tests run the same code path as Stripe. Overdue unpaid card orders are cancelled mainly by `sweepOverduePayments`, so **any new page or action that reads stock, slots or a customer's orders must call it first**. The `vercel.json` cron runs only once a day (Vercel Hobby limit, so don't make it more frequent).
- **Emails** (`src/lib/email/`): one branded layout (`render.ts`, colors from `email-theme.ts`). Order emails are sent inside `after()` once the change is committed. They are never awaited or retried, and they use `orders.locale`. The `file` transport writes JSON with `meta`, which e2e tests read with `waitForEmail`.
- **Catalog data:**
  - Only `src/lib/catalog/localize.ts` reads `*En`/`*Ar` fields, with no fallback to the other language.
  - Sample product photos are `public/images/products/{slug}-{n}.jpg` (4:5, 1600 x 2000). Admin and review uploads are re-encoded by `sharp`, stored in the database, and served by `src/app/media/`.
  - Customer views get `inStock`, never the stock count.
- **Formatting** (019, `src/lib/locale-format.ts`): every number and date uses the helpers (`formatCount`, `formatDate`, `formatDeliveryDate`, `formatTime`, `formatChartDay` for the dashboard chart's labels, …) and prices use `Price`/`formatStorePrice`. They pin `numberingSystem: "latn"`, so both languages show Western digits. Messages write `{x, number, latn}`, and Arabic plurals need all six forms. `no-direct-formatting.test.ts` rejects `format.number(`, `toLocale*String(` and `new Intl.*Format(` elsewhere.
- **Logs** in each `log.ts` carry ids, order numbers and reason keys, never emails, names, phones, addresses, gift messages, tokens or card details.
- **Design system** (003, rebuilt by 024 brand-foundation from the canvas boards in `specs/024-brand-foundation/contracts/board-css/`):
  - Build rules (024 FR-001 to FR-006): copy the board's CSS values first, use one phone-to-desktop switch at Tailwind `lg` (1024px) with the default breakpoints (`one-layout-switch.test.ts`), replace an old piece instead of layering new styles on it (`no-old-brand.test.ts` lists the removed pieces and colours), and tell the owner about any difference kept on purpose. From 025 on, look at each finished page once next to its board, on phone and desktop; don't add measurement tests, groups or owner stops. `tests/e2e/brand-board-match.spec.ts` (values in `helpers/board-values.ts`) covers the 024 pieces only and isn't extended.
  - Colours are hex variables in `:root` of `src/app/globals.css`, mapped by `@theme inline`. There is no `tailwind.config`. The brand colours are pomegranate `#3A1E24` (dark grounds, the main button; never call it wine or burgundy), paper, ink, rose `primary`, gold (on dark), kraft and kraft-light (tags, notes), mullion, blush, `photo-ground`, `studio-dark`, `kraft-back` and `kraft-fold` (the gift envelope), `drawing-leaf` and `drawing-petal` (the step drawings), `shelf-*` (the home page's shelf), `sill-foot` (the stakes under the moments' labels), and the email page and footer colours. When you change a colour, also change `src/lib/design-tokens.ts`; `theme-contrast.test.ts` checks that they match and meet WCAG AA.
  - Grounds: a dark section sets `data-ground="dark"` and its children switch with `in-data-[ground=dark]:` (gold accents and focus ring, paper text). Text width and gutters come from `page-wrap` (max 1440px, 16px phone and 64px desktop gutters).
  - Type: Alexandria sets headings and the logo (`font-display`, light 300 headings, `type-h1`, `type-h2`, `type-h3`, `type-lead`). IBM Plex Sans and IBM Plex Sans Arabic set the text, switching through `:lang(ar)`. Nothing is italic. An `<em>` in a heading message is the accent word (rose on light, gold on dark, weight 400). Arabic never gets letter-spacing. `label-text` is the small sentence-case label style. There are no twin words and no eyebrow labels.
  - Corners are 8px (`--radius` 0.5rem) on buttons, fields, cards and photos. Only true circles (hearts, dots, count badges, icon buttons) use `rounded-full`. A selected state is rose.
  - Buttons (`src/components/ui/button.tsx`): `default` (solid pomegranate), `paper` (on dark), `outline`, `ghost`, plus `destructive`; heights 52px and 44px (`sm`). A link that looks like a button is `ButtonLink` (`src/components/layout/button-link.tsx`), with the boards' 18px arrow at stroke 1.5. Icon buttons (`icon-button.tsx`) are 44px circles with `CountBadge` for the basket count.
  - Links (`TextLink`, `src/components/layout/text-link.tsx`): `single` for a link on its own line, with the Z3 stem drawn by `LinkStem` (`src/lib/brand/link-stem-geometry.ts`); `inline` for a link inside a sentence, with a straight underline. Header and footer links have their own look.
  - Logo: `SiteLogo` (`src/components/brand/`) is the arch mark beside "Zahra زهرة", with the page's own language first, on the pomegranate header. The arch (a window with a flowering sprig cut out of it) is drawn by the pure `src/lib/brand/arch-mark-geometry.ts`; `ArchMark` shows it at rest (`open={0}`) or open, and the header's `AnimatedArchMark` opens its buds while the pointer is on the logo. After changing the mark, run `npm run email:logo` (gold on pomegranate for the email band, rose for its footer) and `npm run share:images` (link previews, `icon.svg`, `apple-icon.png`, `favicon.ico`).
  - Header and footer (`src/components/layout/`): the pomegranate header with the main nav, search, account and basket; the phone menu; the footer with the tagline and two rows of drawn flowers round its large name (its rounded top is on the home page only, through `data-home` on `<main>`). The search panel (`HeaderSearchToggle`, a native `<details>`) fills the screen on phones and is a card under the icon from `lg`. The phone menu (`MobileMenu`) fills the screen under the header bar: four large links, the account links, then `MenuFoot`. While either is open on a phone, `usePageBehind` stops the page behind from scrolling and makes it inert. A light panel inside the dark header sets `data-ground="light"`, but `in-data-[ground=dark]:` classes still match there, so its buttons need their light look set again.
  - Page openings: the home page opens with one studio photo (`HomeHero`, hero round 2026-12-31). From `lg` it fills the first screen with the words in its lower corner, and the header lies on it: clear at the top, solid again as the page scrolls (`data-over-photo` in `ShopChrome`, CSS under "Home hero"). On phones it stands in the arch of the logo above the words. It is shorter on low screens, so the main button stays on the first screen. Shopping, cart, checkout, account, About and privacy pages use the dark `PageOpening` (`src/components/layout/page-opening.tsx`): optional crumbs, the h1 in paper with its gold accent word, an optional lead, a `media` slot beside the text, a `beside` slot for a small photo before the title, and `flush` when the section below continues the opening. Contact opens with an `ArchWindow` (the home occasions use one too). The login pages use `AuthFrame` and the 404 and error pages `ErrorScene` (both under 028 below). New pages follow one of these patterns.
  - Home page (030). Every piece works without JavaScript and rests finished with motion off; decoration is hidden from screen readers and takes no clicks.
    - The hero holds still while the next wall slides over it, by a CSS media query so it is so from the first paint; its photo drifts and darkens in CSS on the page's scroll, and `WindowCover` lets go (`data-too-tall`) when the hero doesn't fit down to the end of its button. The keyboard reaching the covered button returns the page to the top. Pale drawn flowers (`GardenEdge`) grow along the wall's top, only on the side away from the hero's words; they replaced the wooden sill and its plants (2026-12-31). `wall-decor.tsx` has the walls' leaf shadow, window light and plants.
    - "Made for your moments": `MomentsRow` is a row without an end (`src/lib/home/use-endless-row.ts`), moved by hand on every screen: dragged, swiped, or with the arrow keys. On touch phones the browser scrolls it itself (`use-swiped-row.ts`, `data-swipes`), because a script that moves it there isn't smooth; the script only stands what is out of sight in the next lap. From `lg` it also moves with the page's scroll, down one way and up the other, and never stops or sets that scroll. It glides on softly by one rule, `SOFTNESS` in `src/lib/home/moments-flow.ts`, which also has the photos' places. While it moves it carries `data-moving`, and its photos don't zoom. With motion off, or without JavaScript, it is a plain row to scroll sideways.
    - "On the studio shelf" (`StudioShelf`, `ShelfPlace`): four places, each with the products in `src/lib/home/shelf-flowers.ts` that are in stock, featured first (`shelf-places.ts`). A product stands there only if it has a cut-out picture in `src/assets/images/shelf/` and a line in that file; staff can't add one. A press throws the flower and grows the next; the tag is the link. When first seen, the flowers and leaf shadows lean once and the window light comes up (`SwayOnce`), then all rest. Nothing on the site may move by itself for more than 5 seconds, so there is no pause button.
    - The step drawings stand still, and so do the photos in the arched windows (owner, 2027-01-01). The phone occasions' texts fade over from one to the next, and their dots are the shared `swipe-dots`. The thread runs on from the last step to the gift card (`thread-to-card.tsx`): on desktop one line with the steps' own, at any width.
    - `DrawnGarden` (`src/components/garden/`) draws rows of flowers from a seed: `src/lib/garden/garden-plan.ts` plans (pure), `drawn-garden.ts` draws on canvases, with colours read from the CSS variables, and loads only near the screen. They lean from the pointer or a tap inside the nearest `data-garden-area`, but hold as they stand while the page or the moments row moves (painting them then made the scroll lag).
    - Movement that follows the scroll is CSS (`animation-timeline`), so it works from the first paint; a script starts too late. The moments row is the exception, because CSS can't glide on or go round. Only the thread uses `useScrollFrame` (`src/lib/motion/`): one passive listener, once a frame, only while the piece is near the screen. Nothing may animate while it can't be seen (`shop-progress` moves only while a page loads). Don't write `body:has(...)` or an unnamed `group-has-*`: with either, every change to the page restyles all of it. Don't pin sections, zoom the hero, or make drawn flowers follow the scroll on phones (the owner's choices, and it was slow).
  - Shop pages (026): the category tabs (`CategoryNav`) sit in the page opening with a number each, which counts the products that tab would show with the current filters. `/shop` and every category look the same: four products a row from `lg`, with the filters in `FilterSheet` at every width. The sheet comes up from the bottom on phones and from the start on desktop (`Sheet` `side="responsive"`), and its choices apply only with "Show N products". The tabs stay in place from one category to the next: `ShopOpeningRoom`, through the opening's `room`, keeps space for the tallest heading and intro. On phones the sort's label is for screen readers only, so the row stays one line. `SameDayTile` stands after the sixth product on the plain first page of `/shop`, while a delivery slot is on. `ChipLink` and `ChipCheckbox` (`src/components/ui/chip.tsx`) are the site's chips.
  - Cart, checkout and order pages (027): the words beside the kraft `SummaryTag` (`src/components/checkout/`), 7 to 5 from `lg` (`TWO_COLUMNS`) and one after the other on phones. The tag holds the products, the totals (`DeliveryCharges`) and the page's main button; from `lg` it stays in view, and `useTallSticky` keeps the foot of a tall one reachable. `CheckoutSteps` stands in the page opening.
    - First step: one form round both columns with three intents (`continue`, `applyCoupon`, `removeCoupon`). A hidden first button makes Enter continue. The saved addresses belong to a separate empty GET form. A chosen saved address hides its fields, which are still sent. Before any details are saved, the applied code travels in the hidden `carriedCode`; "Continue" saves it and checks it again. The calendar stands open; the native date input shows only without JavaScript.
    - Review step: the payment form is in the words' column and its button in the tag (`form="place-order"`). `CouponForm` is a form of its own, and its field shows only while no code is applied.
    - Order page: the opening comes from `orderOpening` (`src/lib/checkout/order-opening.ts`; thanks only while the order is Pending, on `?placed=1` or once a card payment is confirmed) with the order number on a large `KraftTag`. `DeliveryWho`, `DeliveryWhen` and `DeliveryGift` are shared with the review step.
    - `ChoiceCard` (`src/components/ui/choice-card.tsx`) is the radio card for addresses, times and payment. `GiftEnvelope` holds the gift message, being typed or read.
  - Account, login and error pages (028):
    - `AccountShell` is the frame of My account, My orders, My wishlist and My reviews: the dark `PageOpening` with `AccountNav`, the links between the four pages, inside it. On a phone the row scrolls inside itself (`CategoryTabsScroll`). The address and review forms have a path instead, and a centred 840px column. On My account, `AccountSectionNav` marks the section being read (desktop only).
    - `StatusPill` (`src/components/ui/status-pill.tsx`) is the one label with a dot; the order, payment and review badges, staff pages included, only pick its tone and words.
    - My orders: each row is a link with up to three photos (`OrderPhotos`, `ORDER_LIST_PHOTOS`), dates, status and total. A second line with the payment status and "Pay now" shows only while the order can be paid. The delivery time, payment method and coupon are on the order's own page.
    - My wishlist uses the shop's `ProductCard` with `onWishlist`: no basket button, and its heart removes the product, like "Remove".
    - `EmptyState` (`src/components/empty-state.tsx`) is the one empty page (cart, checkout, orders, wishlist).
    - Login pages: every form renders `AuthFrame` (`src/components/auth/auth-frame.tsx`) itself, because the heading follows the form's answer. `result` announces the answer and moves focus to the heading, or leaves it on the answer's own error.
    - `ErrorScene` (`src/components/error-scene.tsx`) draws the 404 and error pages. It reads no translations and has no links of its own, so the two pages outside the locale layout use it too (`fullWindow`).
  - Fields (`Input`, `Textarea`): 52px high, 44px with `size="sm"`, with a `#958581` border.
  - Product page (026): crumbs on paper (`PageCrumbs`), the gallery beside the details, then `FlowerInfo`, `ProductReviews` and `RelatedProducts` as full-width sections. The gallery shows small photos from `lg`, bars on phones, and arrows only in narrow windows with a mouse. The page of all reviews has the kraft `RatingSpread` beside the list.
  - Product cards (`src/components/catalog/product-card.tsx`): the 4:5 photo with the hover photo, the small `KraftTag` with the price (or "Sold out" in ink) on the photo's foot, the heart in the top corner, then the name and the category. The tag's tear-off end is a basket button that adds one (`CardAddForm`, outside the link; none when sold out). `KraftTag` (`kraft-tag.tsx`) also comes in the normal size.
  - Emails: one layout in `src/lib/email/render.ts`, built from the board's email markup in tables and inline styles (pomegranate band with the gold arch image and "Zahra زهرة", mullion, body, pomegranate button, kraft pay note, dashed gift card, blush footer with the tagline). Colours are picked by name from the design tokens in `email-theme.ts`.
  - Off-screen sections: below 1024px the home sections under the hero and the footer use `skip-offscreen` (`content-visibility: auto`), with their usual height in `--section-height`. This keeps the first paint fast on phones; update the height when a section's size changes a lot. Nothing may stick out of such a section, because it is cut off.
  - A photo's stand-in while it loads is `placeholder={softPlaceholder(photo)}` (`src/lib/soft-placeholder.ts`), never `"blur"`: that adds a live SVG blur the size of the photo, which froze Firefox.
  - Each occasion has one studio photo (`src/components/occasions/occasion-photos.ts`), not an illustration. Every photo is listed in `src/assets/images/CREDITS.md`.
  - Category rows (`CategoryNav`, on the shop's dark opening) stay on one line, snap to whole links, and show chevrons only on a side with more. The admin section row on phones does the same.
  - Admin pages (029):
    - Each page calls `requireAdmin`, then draws `AdminPage` with its section and the session's name. The frame is drawn by the page and never by the layout, so nobody else receives the menu, its numbers or the name. The sections are in `src/lib/admin/admin-sections.ts`. From `lg` the pomegranate side menu stays in view; on phones there is a top bar, a row of sections and a small foot.
    - A page starts with `AdminHeading`; its content sits in `AdminPanel`s. Lists are an `AdminTable` from `lg` and `AdminCard` links on phones, both in the page, so a test must pick the visible one. In a table the first cell's `AdminTableLink` opens the row.
    - Statuses and sort choices are `FilterLinks`, which keep the other filters and drop the page number. On orders, date, time slot, payment and coupon are behind "More filters", which opens by itself while one is in use.
    - An order's payment is one label (`adminPaymentLabel`); its history starts with "Placed" (`orderHistory`). `AdminHistory` draws it, and a review's decisions.
    - `NumberStepper` is a small whole number with − / + (orders per day, uses per customer, stock); money and percent fields hold their unit (`UnitInput`). An empty `dir="auto"` field starts on the page's own side (`blankPlaceholder` in `input.tsx`). `SegmentedRadio` (`src/components/ui/`) is one wide switch between two choices. `CouponPreviewTag` shows the coupon while it is typed (`coupon-preview.ts`). `StockChangeField` adds Add or Remove; `stock-change.ts` has its rule, shared with the server.
    - `Switch` and `Select` (`src/components/ui/`) are a native checkbox and a native select. `SaveBar` holds a form page's buttons.
    - Missing and broken admin pages show `ErrorScene` without the frame.
  - Icons are Lucide at `strokeWidth={1.25}`. The one exception is Google's own "G" on the Google button (`public/images/brand/google-g.svg`, unaltered).
  - Motion: 024 kept the site's existing motion (button lift and press, the card's bloom hover, the basket count roll, the openings' `hero-enter`, short in `PageOpening` except with `slow` on About and Contact); 030 added the home page's movement; the animation round (2027-01-01, `docs/plan.md`) settled the rest. Controls take 150–300 ms, except the entrances defined in `globals.css`. With reduced motion, a global rule in `globals.css` keeps only colour, opacity and shadow in every transition (fades stay, movement goes), and each keyframe animation sets its own fallback. To stop a transition entirely use `motion-reduce:duration-0`; `motion-reduce:transition-none` is overridden.
  - Parts that come and go open softly (`src/components/ui/unfold.tsx`, CSS "Folds"): `Fold` for fields that stay in the page and are still sent, `Unfold` for content that appears and leaves (field errors, coupon), and `Alert` has its own. They animate a grid row, because Firefox can't animate a height to `auto`. A form that is made anew after every answer (`key={state.nonce}`) needs `UnfoldScope` around it, or its messages don't open and leave softly. `across` keeps that memory through a redirect to the same page (the review step's coupon). A note that always stands on its page is an `Alert` with `still`. Totals, delivery days and times change at once.
  - `/style-guide` (not indexed, not in the navigation) shows every UI piece. Check new pieces on `/en/style-guide` and `/ar/style-guide`.
- **Folders:**
  - `messages/en.json`, `messages/ar.json`: all text. `src/types/next-intl.d.ts` types the keys from `en.json`.
  - `src/i18n/`: routing, navigation helpers, request config, direction helpers
  - `src/app/[locale]/`: pages, with their Server Actions beside them. Auth pages are in `(auth)/` and staff pages in `admin/`.
  - `src/app/api/`: auth allowlist, cart, search, wishlist, reviews status, payment webhook and expiry cron. `src/app/media/`: uploaded photos.
  - `src/components/<feature>/`: one folder per feature (`catalog`, `cart`, `checkout`, `orders`, `account`, `admin`, `wishlist`, `reviews`, `payments`, `occasions`, `home`, `garden`, `about`, `contact`, `layout`, `auth`, `brand`, `style-guide`)
  - `src/components/ui/`: shadcn/ui components (RTL mode). They are edited copies, so change them in place. Labels come in as props.
  - `src/lib/<feature>/`: rules, schemas, stores, localizing, logging for each feature. Shared files: `db.ts`, `env.ts`, `money.ts`, `locale-format.ts`, `design-tokens.ts`, `nav-items.ts`, `page-metadata.ts`, `store-contact.ts`.
  - `src/assets/images/`: site photos imported by `next/image` (hero, gallery, occasions, about, contact)
  - `prisma/`: schema, migrations (some CHECKs and partial indexes were added by hand) and `seed-data/`. The client is generated into `generated/` (git-ignored).
  - `scripts/`: admin role, email logo, photo preparation
  - `tests/unit/` (Vitest), `tests/e2e/` (Playwright; `helpers/` has the outbox reader, user and database helpers, axe)
  - `design/` (photo brief and raw photos) and `.taste-skill/` are local only and git-ignored.
- Code comments cite spec IDs such as `FR-012`, `research R3` or `contracts/routes.md`. Look them up in the matching `specs/NNN-*/` folder.

## Tech Stack

- **Core:** Next.js 16.4.6 (App Router, Turbopack), React 19.3.0, TypeScript 5 (strict), Node >= 24
- **Text and styling:** next-intl ^4.15.1, Tailwind CSS 4.3.3 (through `@tailwindcss/turbopack` in `next.config.ts`)
- **UI:** shadcn/ui on `radix-ui` 1.8.1, `class-variance-authority`, `tailwind-merge`, `lucide-react` 1.73.0, Embla 8.6.0 (hero slider), react-day-picker 10.0.2 (pinned; its v10 API differs from the shadcn template's v9, see 007 research R3)
- **Data and auth:** PostgreSQL 17 (Docker locally), Prisma ^7.10 with `@prisma/adapter-pg`, Better Auth 1.7.23 (pinned), Zod 4
- **Images:** `sharp` 0.35.5 (pinned)
- **Payments:** `stripe` 23.2.0 (pinned), used only in `src/lib/payments/stripe-gateway.ts`
- **Testing and linting:** Vitest ^5.1.0, Playwright ^1.65.0 (Chromium only) with `@axe-core/playwright`, ESLint 9 with `eslint-config-next`
- **Hosting:** Vercel (`vercel-build` runs `prisma migrate deploy && next build`; Turbopack's build cache is off in `next.config.ts`, because it can ship old CSS)

## Environment

Copy `.env.example` to `.env.local` (git-ignored). `src/lib/env.ts` validates every variable at server start: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (also the site origin for links), `EMAIL_TRANSPORT`, `EMAIL_FROM`, `RESEND_API_KEY`, `STORE_CURRENCY` (default `USD`), `STORE_TIME_ZONE` (required; the build fails without it), `PAYMENT_PROVIDER` with its secrets, `CRON_SECRET` (required when `VERCEL_ENV` is set), and `GOOGLE_LOGIN` with `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` (optional; see Auth).

Emails (there is no local mail server):

- `log` prints emails and their links to the dev-server console (local development).
- `file` writes each email as JSON to `.outbox/` (e2e tests).
- `resend` sends real emails, and production must use it.
- With `log` or `file`, any address at `send-fail.test` fails to send on purpose.

## Commands

```bash
# Database (PostgreSQL 17 in Docker: user/password flower, database flower_store, port 5432)
docker compose up -d db          # start it (needed by the app, the build and the e2e tests)
docker compose down              # stop it (the flower-store-db volume keeps the data)
docker compose exec db psql -U flower -d flower_store   # SQL shell
npm run db:migrate               # apply Prisma migrations and regenerate the client
npm run db:seed                  # add missing categories/occasions, and sample products if there are none

# Store admin and assets
npm run admin:grant -- you@example.com   # make a verified account an admin (admin:revoke undoes it)
npm run email:logo               # redraw the email arch marks in public/email/ (only when ArchMark changes)
npm run share:images             # redraw the link-preview images and favicon.ico/apple-icon.png (logo, hero photo or store line changes)
npm run photos:prepare           # crop design/photos-raw/ into site photos (-- --check lists missing ones)

# Develop and check
npm run dev                      # http://localhost:3000
npm run build                    # production build (npm run start serves it)
npm run typecheck
npm run lint                     # includes the no-literal-text rules
npm run test                     # Vitest: tests/unit/**/*.test.ts
npm run test:e2e                 # Playwright: migrates, seeds, builds and starts a production server

npx vitest run tests/unit/messages-parity.test.ts   # one unit test file
npx vitest run -t "<test name>"                     # tests matching a name
npx playwright test tests/e2e/routing.spec.ts       # one e2e file
npx playwright install chromium                     # one-time e2e setup
```

- **Seeding** is create-only (008 research R15). It never overwrites rows, so admin edits survive. Deployments don't seed: after the first production deploy, run `npm run db:seed` once against the production database. To reset a development catalog, run `DELETE FROM products;` in psql and seed again.
- **Which tests to run when:**
  - After each task (not each small edit): `npm run typecheck`, `npm run lint`, and only the unit tests related to the change (`npx vitest run tests/unit/<name>.test.ts`). For UI changes include the guard tests: `no-physical-direction-classes`, `no-direct-formatting`, `no-bound-actions`, `messages-parity` (when messages change), `theme-contrast` (when colors change), `admin-entries` (when admin pages or actions change).
  - Before each commit: the E2E specs that cover what you changed, for any kind of change (design changes included), with `--no-deps`, for example `npx playwright test tests/e2e/cart.spec.ts tests/e2e/checkout.spec.ts --no-deps`.
  - Before merging to main: the full suite, `npm run test:e2e`, plus all unit tests (`npm run test`). Not after every change; the full suite takes 40+ minutes.
  - E2E tests run with reduced motion (`reducedMotion: "reduce"` in `playwright.config.ts`), so animations don't slow them down or make them flaky. A test about motion itself opens its own context with `reducedMotion: "no-preference"`.
- **E2E tests** reuse any server already on port 3000. That server must run with `EMAIL_TRANSPORT=file`, `PAYMENT_PROVIDER=fake`, `GOOGLE_LOGIN=fake`, and the secrets from `tests/e2e/helpers/payment-secrets.ts`. Stop it when you're done. Global setup clears `.outbox/` and resets delivery settings. Specs that change products or delivery settings run in the serial `catalog-mutating` project after the others. Each test uses fresh accounts and its own `X-Forwarded-For` IP.

## Skills

Project skills are in `.claude/skills/`:

- **Spec Kit** (one feature at a time; `.specify/feature.json` points to the active feature folder):
  - `/speckit-specify`: write `spec.md` from a feature description (starts a new `specs/NNN-name/`).
  - `/speckit-clarify`: ask up to 5 questions about gaps in the spec and record the answers.
  - `/speckit-plan`: write `plan.md`, research, data model and contracts, with the Constitution Check.
  - `/speckit-tasks`: write the ordered `tasks.md`.
  - `/speckit-analyze`: read-only consistency check of spec, plan and tasks, run before implementing.
  - `/speckit-checklist`: a requirements-quality checklist for one area (such as security or a11y).
  - `/speckit-implement`: carry out `tasks.md`.
  - `/speckit-converge`: compare the code with the spec and add the missing work to `tasks.md`.
  - `/speckit-constitution`: change `.specify/memory/constitution.md` (version bump in the commit).
- **`design-taste-frontend`**: visual design and polish of pages. It was used for the 2026-11 redesign. Like every skill, it is committed only in `.claude/skills/`. The installer keeps its source in `.agents/skills/`, which is git-ignored, because git on Windows doesn't keep the links between the two. Its rules give way to the constitution (real flower photos, no faces, no religious content) and to the design system above.

## Conventions

`.specify/memory/constitution.md` is the source of truth and overrides habits and this file. Every plan needs a Constitution Check. The principles in brief:

- **I. Bilingual by default:** all text from next-intl in both `en` and `ar`, bilingual product data in the database, logical (RTL-safe) layout, locale-aware formatting.
- **II. Type safety:** strict TypeScript, no `any`, Zod validation on the server for every input, totals computed on the server.
- **III. Mobile-first UX:** loading states, translated and actionable errors, keyboard access and labels.
- **IV. Tested commerce logic:** checkout, prices, stock and delivery rules are pure functions with unit tests.
- **V. Build only what is specified:** no future-phase code or placeholder UI. The remaining future phases are the bouquet builder, 360° views, product videos and automatic promotions or gift cards.
- **VI. Secure by default:** secrets only in env files, Better Auth, server-side authorization, Prisma or parameterized SQL only.
- **VII. Garden design and content rules:** real flower photos first, shadcn/ui themed. No religious occasions, and no facial details in any image.
- **VIII. One currency, integer prices:** `STORE_CURRENCY` only, amounts in minor units (`priceMinor`), shown through `Price`.

Naming (constitution table): kebab-case files and folders, PascalCase components, types and Prisma models, camelCase variables, functions, Prisma fields and translation keys (grouped by feature, `cart.emptyMessage`), UPPER_SNAKE_CASE constants and env vars, snake_case tables and columns via `@@map`/`@map`.

Next.js and routing: `params` is a Promise in Next 16 and has to be awaited. Use `Link`, `useRouter`, `usePathname` and `redirect` from `@/i18n/navigation`. The exceptions are redirects to the payment provider and to Google (the Google start action), which use `next/navigation`. Server Components by default; use `"use client"` only for interactivity.

## Do

- Use logical Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s`, `rounded-e`). Flip directional icons with `rtl:-scale-x-100`.
- Build UI from `src/components/ui/` and the theme tokens. Check new pieces on `/en/style-guide` and `/ar/style-guide`.
- Format numbers and dates with the helpers in `src/lib/locale-format.ts`, and money with `Price`/`formatStorePrice`.
- Give every async action or view a loading state (pending buttons, `PendingLinkIndicator`). Make every error the user can see translated and actionable. Make interactive elements keyboard-accessible, with translated labels.
- Design for small screens first, and review every page in both English and Arabic.
- Keep business rules in pure `src/lib/` functions with unit tests.
- Run tests as **Which tests to run when** (under Commands) says. The full E2E suite takes 40+ minutes, so it runs once per branch before merging, never per commit.
- Add a Constitution Check to every plan.

## Don't

- Don't put literal text in JSX, or literal `aria-label`/`alt`/`title`/`placeholder` values, in `src/**/*.tsx`. ESLint rejects them.
- Don't add a translation key to only one message file. `messages-parity.test.ts` fails.
- Don't use left/right classes such as `ml-`, `pr-`, `left-` or `text-right`. `no-physical-direction-classes.test.ts` fails.
- Don't use `any`. It's a lint error; use `unknown` and narrow it.
- Don't hard-code hex colors in components or emails, or a currency code or symbol anywhere.
- Don't let the browser language choose the locale, and don't write the locale cookie anywhere except the language switch.
- Don't add a `loading.tsx` to catalog, cart, checkout, order, account or admin routes.
- Don't build future-phase features (bouquet builder, automatic promotions, gift cards) or placeholder UI for them until they have their own spec.
- Don't let the seed overwrite existing rows; admins edit the catalog in the panel.
- Don't add a runtime dependency unless a plan justifies it.
- Don't create backup copies of files or folders (such as `.next-old` or `*.bak`). Git is the
  backup. If something needs a reset, delete it, or ask first.
- Don't rename framework or tool files. Use their standard names, for example `.env.local` (not
  `.env_local`), `.next/`, `next.config.ts`, `prisma/schema.prisma`.
