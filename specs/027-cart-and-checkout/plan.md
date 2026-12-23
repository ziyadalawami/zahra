# Implementation Plan: Cart and Checkout

**Branch**: `027-cart-and-checkout` | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/027-cart-and-checkout/spec.md`

## Summary

Rebuild the cart, empty cart, two checkout steps and order page from their boards, on the pieces from 024
to 026. The boards' own files are in [contracts/boards/](contracts/boards/),
[contracts/sections.md](contracts/sections.md) maps them to components, and
[contracts/text.md](contracts/text.md) holds the changed text in both languages. The rules for prices,
stock, delivery, payment and cancelling stay as they are. The one new behaviour on the server is a coupon
on the first step, which uses today's coupon rules. It is built in one pass, and each page is compared once
with its board.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node >= 24

**Primary Dependencies**: Next.js 16.4.6 (App Router, Server Actions), React 19.3.0, Tailwind CSS 4.3.3,
next-intl 4, react-day-picker 10.0.2, lucide-react 1.73.0, Zod 4. No new package.

**Storage**: PostgreSQL through Prisma; no schema change. One read gains the product's category names.

**Testing**: Vitest for the pure rules and guard tests; Playwright (Chromium) with axe for the pages.

**Target Platform**: the web store on Vercel, phones first.

**Project Type**: web application (one Next.js project).

**Performance Goals**: cart and checkout no slower than today on a phone (SC-008).

**Constraints**: one layout switch at 1024px; no sideways scrolling from 320px; the whole journey works
without JavaScript; Server Actions passed straight to `useActionState`, never bound; no `loading.tsx` on
these routes; logical sides only; WCAG 2.2 AA; no new motion.

**Scale/Scope**: 5 page types, 2 languages; about 20 components rebuilt and 6 new.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* Constitution v1.6.0.

| Principle | How this plan meets it | Status |
|-----------|------------------------|--------|
| I. Bilingual by default | Every new line is in contracts/text.md in both languages. Logical sides; steps, thread and calendar mirror. Dates and prices use the existing helpers. | Pass |
| II. Type safety & server validation | The new form fields are checked with Zod on the server. A coupon code carried in the form is checked again every time. Totals come only from `orderTotals`. | Pass |
| III. Mobile-first, clear UX | The phone layout is the base. Buttons show that they are waiting; every refusal keeps its words, shows by its place and takes focus. 44px taps, calendar days included. | Pass |
| IV. Tested commerce logic | No price, stock, slot or payment rule changes. The coupon checks move into one function for both steps, covered by the coupon tests. The order opening is a pure tested function. | Pass |
| V. Build only what is specified | Only the spec's parts. Board-only motion and the "tied on the morning" line are left out. | Pass |
| VI. Secure by default | Same login and owner checks. Both steps share one coupon attempt limit, so the first step is no way round it. No personal details in page addresses or logs. | Pass |
| VII. Visual design & content rules | Real product photos. No faces or religious content. Both languages are compared on every page. Choice cards use native radios instead of shadcn's; see Complexity Tracking. | Pass (justified) |
| VIII. One currency, integer prices | Amounts stay in minor units and show through `Price` or `formatStorePrice`. | Pass |

**Re-check after Phase 1**: still passes, with the one justified difference below.

## Project Structure

### Documentation (this feature)

```text
specs/027-cart-and-checkout/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1-R16
├── data-model.md        # answer of the first step, where the coupon is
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
├── globals.css                          # tag hole, thread, envelope flap; old blocks removed
└── [locale]/
    ├── cart/page.tsx
    ├── checkout/page.tsx, checkout/actions.ts, checkout/review/page.tsx
    ├── orders/[orderNumber]/page.tsx
    ├── payments/test-gateway/[sessionId]/page.tsx   # link style only
    └── style-guide/page.tsx
src/components/
├── ui/{input,textarea,calendar,alert}.tsx
├── ui/choice-card.tsx                   # new
├── ui/popover.tsx                       # deleted
├── layout/page-opening.tsx              # its note about D-06
├── catalog/kraft-tag.tsx                # size="large"
├── empty-state.tsx                      # look="ring"
├── cart/{cart-line,cart-line-shell,cart-summary,cart-notices,cart-empty,quantity-stepper}.tsx
├── checkout/
│   ├── checkout-details-form, saved-address-picker, address-fields, field-parts,
│   │   delivery-date-field, delivery-slot-field, gift-message-field, coupon-form, coupon-notice,
│   │   delivery-charges, checkout-cart-list, order-summary, place-order-form, checkout-steps,
│   │   checkout-empty, order-limit-notice, checkout-address-notice
│   └── summary-tag, use-tall-sticky.ts, form-section, gift-envelope, coupon-fields   # new
├── orders/{order-confirmation,order-timeline,order-payment,payment-forms,cancel-order-form}.tsx
└── style-guide/checkout-sample.tsx
src/lib/
├── cart/{cart-store,localize-cart}.ts   # category name
├── checkout/{action-state,checkout-schema}.ts
├── checkout/order-opening.ts            # new pure rule
├── coupons/coupon-attempt.ts            # new, moved out of the action
└── design-tokens.ts                     # contrast pairs on kraft
messages/en.json, messages/ar.json
tests/unit/   # order-opening, localize-cart, checkout-schema, guard lists
tests/e2e/    # the specs in quickstart.md and their helpers, updated in place
CLAUDE.md, docs/plan.md                  # updated at the end
```

**Structure Decision**: the existing one-project layout, with no new folder.

## Build order

One pass, with no groups and no owner stops:

1. measure today's speed; shared pieces (field, choice card, tag, totals, steps, envelope); pure rules with
   their unit tests
2. cart and empty cart
3. first step, with the coupon
4. review and pay
5. order page
6. remove what is no longer used, then style guide, tests, speed and docs

## Differences from the boards, kept on purpose

These go in the final report (FR-002), with anything else found while building.

| What | Why |
|------|-----|
| Cash is chosen at first; the cash confirmation box stays | Clarified: FR-025, FR-026 |
| 250 characters, no "tied on the morning" line | Spec, Assumptions |
| The review step shows the phone and delivery notes | FR-024 |
| Darker borders on fields, choice cards, times and the quantity control | FR-010 |
| Steps still to come are not faded | FR-012 |
| The line total also shows on phones | FR-013: the phone board hides it |
| Between 1024px and about 1265px, the times stand under the calendar | Days keep a 44px tap area |
| The tag sits 24px under the header, and a tall one moves with the page | The site's header stays on screen, and the button stays in reach |
| Everything today's order page offers and the board leaves out | FR-032 |
| "Discount (CODE)", and the longer phone hint | contracts/text.md |
| Without JavaScript, Enter in the first step's coupon field continues instead of applying the code | Research R7: "Apply" still works |

**One thing that changes for customers**: with a saved address chosen, its delivery notes can't be edited for
one order, because the address fields are hidden. The customer chooses "A new address" instead.

## Complexity Tracking

| Item | Why needed | Simpler alternative rejected because |
|------|------------|--------------------------------------|
| `ui/choice-card.tsx` uses native radios, not shadcn's `RadioGroup` (constitution VII) | Addresses, delivery times and payment must be choosable without JavaScript, and `:has()` on the checked radio switches the button and cash box (as in 015). It is still styled with the theme. | shadcn's `RadioGroup` draws buttons that need JavaScript, so without it nothing could be chosen. |
