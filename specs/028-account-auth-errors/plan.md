# Implementation Plan: Account, Login and Error Pages

**Branch**: `028-account-auth-errors` | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/028-account-auth-errors/spec.md`

## Summary

Rebuild the account, order list, wishlist, review, login and error pages from their boards, on the pieces from 024
to 027. The boards' own files are in [contracts/boards/](contracts/boards/),
[contracts/sections.md](contracts/sections.md) maps them to components, and
[contracts/text.md](contracts/text.md) holds the changed text in both languages. No rule changes and nothing new
is stored; three reads bring a little more or less. It is built in one pass, and each page is compared once with its
board.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node >= 24

**Primary Dependencies**: Next.js 16.4.6 (App Router, Server Actions), React 19.3.0, Tailwind CSS 4.3.3,
next-intl 4, Better Auth 1.7.23, lucide-react 1.73.0. No new package.

**Storage**: PostgreSQL through Prisma; no schema change. Changed reads: `listOrders`, `readWishlist`,
`readReadyToReview`.

**Testing**: Vitest for the pure rules and guard tests; Playwright (Chromium) with axe for the pages.

**Target Platform**: the web store on Vercel, phones first.

**Project Type**: web application (one Next.js project).

**Performance Goals**: none of these pages slower than today on a phone (SC-008).

**Constraints**: one layout switch at 1024px; no sideways scrolling from 320px; forms work without JavaScript; Server
Actions passed straight to `useActionState`, never bound; no `loading.tsx` outside `(auth)`; logical sides
only; WCAG 2.2 AA; no new motion.

**Scale/Scope**: 16 board pages and 3 error pages without a board, 2 languages; about 35 components changed and 8 new.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* Constitution v1.6.0.

| Principle | How this plan meets it | Status |
|-----------|------------------------|--------|
| I. Bilingual by default | Every new line is in contracts/text.md in both languages, with all Arabic plural forms. Logical sides. Dates and prices use the existing helpers. | Pass |
| II. Type safety & server validation | No new form field reaches the server. Every action keeps its checks. | Pass |
| III. Mobile-first, clear UX | The phone layout is the base. Buttons show that they are waiting. Messages keep their words and take focus. 44px taps, also where the boards draw less. | Pass |
| IV. Tested commerce logic | No commerce rule changes. The order row's photos are a pure tested function; `canRetryPayment` still decides "Pay now". | Pass |
| V. Build only what is specified | Only the spec's parts. The board's default address box and board-only motion are left out. | Pass |
| VI. Secure by default | Every page keeps its login check and reads only the customer's own rows. The new login words say nothing about whether an address has an account. | Pass |
| VII. Visual design & content rules | Real product photos; drawings only as decoration. The full photo rule for reviews stays: no faces, no religious content. | Pass |
| VIII. One currency, integer prices | Totals show through `Price` with the order's own currency, as today. | Pass |

**Re-check after Phase 1**: still passes, with nothing to justify.

## Project Structure

### Documentation (this feature)

```text
specs/028-account-auth-errors/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1-R15, and the tests that change
├── data-model.md        # changed shapes, headings of the login pages
├── quickstart.md        # how to check the pages
├── contracts/
│   ├── sections.md      # board section -> component, behaviour, test hooks
│   ├── text.md          # changed and new text, English and Arabic
│   └── boards/          # the boards' own files (canvas version 1797998775-fa74)
├── checklists/requirements.md
└── tasks.md             # next step (/speckit-tasks)
```

### Source Code (repository root)

```text
src/app/
├── globals.css                              # new tokens
├── not-found.tsx, global-error.tsx
└── [locale]/
    ├── error.tsx, not-found.tsx
    ├── account/page.tsx, account/addresses/{new,[addressId]}/page.tsx
    ├── orders/page.tsx, wishlist/page.tsx
    ├── reviews/page.tsx, reviews/[productSlug]/page.tsx
    ├── (auth)/{layout,loading}.tsx, (auth)/verify-email/[token]/page.tsx
    └── style-guide/page.tsx
src/components/
├── ui/status-pill.tsx                       # new
├── error-scene.tsx                          # new, replaces page-section.tsx (deleted)
├── empty-state.tsx                          # one design left
├── layout/page-opening.tsx                  # besideCrumbs
├── cart/cart-empty.tsx, checkout/checkout-empty.tsx
├── catalog/{product-card,product-thumb,category-nav}.tsx
├── account/
│   ├── account-nav, account-log-out         # new
│   └── account-shell, account-section, account-section-nav, account-form-parts, address-page-shell,
│       saved-address-card, saved-address-list, saved-address-form, profile-form, change-password-form,
│       set-password-link-form, set-default-form, delete-address-form, address-limit-notice
├── orders/
│   ├── order-photos                         # new
│   └── order-list, orders-empty, order-status-badge, payment-status-badge, cancel-order-form, payment-forms
├── wishlist/{wishlist-item,wishlist-item-actions,wishlist-heart-form,wishlist-empty,wishlist-page-notice}.tsx
├── reviews/{my-reviews-list,ready-to-review-list,review-card,review-status-badge,rating-input,review-form,
│   review-photo-picker,review-photos,delete-review-form}.tsx
├── auth/
│   ├── auth-frame, letter-drawing           # new; auth-panel.tsx deleted
│   └── login-form, sign-up-form, forgot-password-form, reset-password-form, reset-link-invalid-panel,
│       resend-verification-form, google-login-section, google-login-button, auth-divider, form-field,
│       password-field, submit-button, form-alert
└── style-guide/account-sample.tsx           # new
src/lib/
├── checkout/{order-store,localize-order}.ts
├── wishlist/wishlist-store.ts, catalog/localize.ts
├── reviews/review-store.ts and the product view it feeds
└── design-tokens.ts
messages/en.json, messages/ar.json
tests/unit/   # localize-order-list, guard lists
tests/e2e/    # the specs in research R15
CLAUDE.md, docs/plan.md, specs/024-brand-foundation/differences.md   # updated at the end
```

**Structure Decision**: the existing one-project layout, with no new folder.

## Build order

One pass, with no groups and no owner stops:

1. measure today's speed; shared pieces (tokens, status pill, account links, opening option, empty page); the reads
   with their unit test
2. login pages
3. My orders and its empty page
4. My account and the address pages
5. My wishlist and its empty page
6. My reviews and the review page
7. error pages
8. remove what is no longer used, then style guide, tests, speed and docs

## Differences from the boards, kept on purpose

These go in the final report (FR-002), with anything else found while building.

| What | Why |
|------|-----|
| No "Use as my default address" box on the address form | It would be a new rule; "Set as default" on the card does it (research R6) |
| My orders and the empty wishlist keep a line under the heading | FR-013 |
| An order that can still be paid has a second line with its payment status and "Pay now" | FR-017 |
| Address cards also show recipient, phone and notes | FR-015 |
| The password section keeps its explanation and "Forgot your password?" | Spec, Assumptions |
| "Set as default" and "Delete" are both on a card that isn't the default | FR-015: the board shows one of them |
| Reviews keep their photos and today's reason sentence | Spec, Assumptions; contracts/text.md |
| Stars not chosen are outlines, not a pale fill | FR-010 |
| Small controls have a 44px tap area; the wishlist's "Remove" is 44px high | FR-012 |
| Chevrons on the account links where a narrow screen hides some | They show there is more, as in the shop's tabs |
| Dates with the year; digits in the Arabic order count | contracts/text.md |
| The full photo rule for reviews | Constitution VII |
| No hover lift on order rows and wishlist cards | FR-003: animation round |

## Complexity Tracking

Nothing to justify.
