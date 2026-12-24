# Implementation Plan: Admin Pages

**Branch**: `029-admin-pages` | **Date**: 2026-12-24 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/029-admin-pages/spec.md`

## Summary

Rebuild all admin pages from their 14 boards, on the pieces from 024 to 028, inside a frame of their own that takes the
place of the shop's header and footer. The boards' own files are in [contracts/boards/](contracts/boards/),
[contracts/sections.md](contracts/sections.md) maps them to components, and [contracts/text.md](contracts/text.md) holds
the changed text in both languages. No rule changes and nothing new is stored; five reads bring a little more or less.
It is built in one pass, and each page is compared once with its board.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node >= 24

**Primary Dependencies**: Next.js 16.4.6 (App Router, Server Actions), React 19.3.0, Tailwind CSS 4.3.3,
next-intl 4, Better Auth 1.7.23, lucide-react 1.73.0. No new package.

**Storage**: PostgreSQL through Prisma; no schema change. Changed reads are in [data-model.md](data-model.md).

**Testing**: Vitest for the pure rules and guard tests; Playwright (Chromium) with axe for the pages.

**Target Platform**: the web store on Vercel; staff use phones and desktops.

**Project Type**: web application (one Next.js project).

**Performance Goals**: no admin page slower than today on a phone (SC-009). Every admin page gains two indexed counts.

**Constraints**: one layout switch at 1024px; no sideways scrolling from 320px; lists, filters and forms work without
JavaScript; Server Actions passed straight to `useActionState`, never bound; no `loading.tsx`; logical sides only; WCAG
2.2 AA; no motion on admin pages.

**Scale/Scope**: 18 admin pages (14 boards), 2 languages; about 35 components changed and 18 new.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* Constitution v1.6.0.

| Principle | How this plan meets it | Status |
|-----------|------------------------|--------|
| I. Bilingual by default | Every new line is in contracts/text.md in both languages, with all Arabic plural forms. Logical sides. Dates, numbers and prices use the existing helpers. | Pass |
| II. Type safety & server validation | No new form field reaches the server. Every action keeps its checks. | Pass |
| III. Mobile-first, clear UX | The phone layout is the base. Buttons and links show that they are waiting. Messages keep their words and take focus. 44px taps, also where the boards draw less. | Pass |
| IV. Tested commerce logic | No commerce rule changes. The payment label, history and greeting are pure functions with unit tests. | Pass |
| V. Build only what is specified | Only the spec's parts. The board's "Active" switch and plain stock number are left out. | Pass |
| VI. Secure by default | Every page and action keeps its own check. The frame, name and numbers are rendered only after `requireAdmin`; `admin-entries.test.ts` still guards this. | Pass |
| VII. Visual design & content rules | Real product and occasion photos. The full photo rules stay on the product and review pages. | Pass |
| VIII. One currency, integer prices | Prices show through `Price` and `formatStorePrice`, as today. | Pass |

**Re-check after Phase 1**: still passes, with nothing to justify.

## Project Structure

### Documentation (this feature)

```text
specs/029-admin-pages/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1-R14, and the tests that change (R15)
├── data-model.md        # numbers, payment label, history, greeting, changed reads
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
├── globals.css                              # new tokens; text-link removed
└── [locale]/
    ├── layout.tsx                           # ShopChrome
    ├── admin/layout.tsx                     # only the text provider
    ├── admin/{not-found,error}.tsx          # new
    ├── admin/**/page.tsx                    # all 18
    └── style-guide/page.tsx
src/components/
├── layout/shop-chrome.tsx                   # new
├── layout/language-switch.tsx               # a third look
├── ui/switch.tsx                            # new
├── ui/chip.tsx                              # ChipRadio
├── catalog/category-nav.tsx                 # look="quiet" removed
├── style-guide/admin-sample.tsx             # new
└── admin/
    ├── admin-page, admin-side-menu, admin-top-bar, admin-tabs, admin-foot, admin-heading, admin-panel,
    │   admin-table, admin-card, admin-history, admin-payment-label, filter-links, save-bar      # new
    ├── admin-nav, admin-page-header         # deleted
    ├── the lists, details, filters and forms in contracts/sections.md
    └── dashboard/dashboard-attention.tsx    # new, and the seven that exist
src/lib/
├── admin/{admin-sections,admin-counts,admin-payment-label,order-history,greeting}.ts            # new
├── admin/{dashboard-store,dashboard-rules,catalog-text-store}.ts
├── reviews/review-moderation-store.ts
└── design-tokens.ts
messages/en.json, messages/ar.json
tests/unit/   # three new files, guard lists
tests/e2e/    # the specs in research R15
CLAUDE.md, docs/plan.md, specs/024-brand-foundation/differences.md   # updated at the end
```

**Structure Decision**: the existing one-project layout, with no new folder.

## Build order

One pass, with no groups and no owner stops:

1. measure today's speed; the pure rules with their unit tests; the changed reads
2. the frame: `ShopChrome`, menus, foot, heading, "not found" and error pages, on every admin page at once
3. shared pieces: panel, table, card, choices, switch, history, page links, save bar
4. orders and one order
5. dashboard
6. products and the product form
7. reviews
8. delivery, coupons, categories, occasions
9. customers
10. remove what is no longer used, then style guide, tests, speed and docs

## Differences from the boards, kept on purpose

These go in the final report (FR-002), with anything else found while building.

| What | Why |
|------|-----|
| A small foot on phones, and the language link | Owner's choice; FR-015 |
| "More filters" on orders; the stock filter on products | Owner's choice; FR-020 |
| No "Active" switch on a new coupon; a button to disable or enable an existing one | Owner's choice; FR-035 |
| Stock is "Change stock by" for an existing product | An order placed meanwhile isn't overwritten |
| Care tips, photo descriptions, main and hover choices, field hints | FR-029 |
| A line that says staff choose about the email, instead of "The customer gets an email" | The board's line isn't always true |
| Coupon date and limits aren't marked "optional" | They are required |
| Two totals in the stock alerts; sales amount in "Top products" | Today's figures; the way to the full low-stock list |
| Recipient's phone and notes on the order; payment time limit, attempts and refund | Needed for the work; FR-028 |
| Uses per customer in the coupon table | Shown today |
| The warning names the word it found | Spec, Assumptions |
| "Reason (for rejecting or taking down)" | It covers both |
| Category and occasion edit pages have no board | They follow the product form |
| Page links on a customer's orders | Spec, Assumptions |
| Numbers in the phone's section row; chevrons where it hides sections | Spec, Assumptions; as in the shop's tabs |
| Small controls have a 44px tap area | FR-011 |
| "Not found" and error pages inside the admin pages show neither the frame nor the shop's header | FR-012; the error can come from the frame itself |
| On phones a coupon's uses are text, not a link | The whole card is already a link; FR-018 |
| "Active" on a coupon is green | The board names the label but gives it no colour; today it is green too |

## Complexity Tracking

Nothing to justify.
