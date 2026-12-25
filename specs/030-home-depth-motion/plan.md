# Implementation Plan: Home Page Depth and Movement

**Branch**: `030-home-depth-motion` | **Date**: 2026-12-25 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/030-home-depth-motion/spec.md`

## Summary

Rebuild four parts of the home page from the approved mock's own code: the still window with the next wall sliding over it,
the moments garden, the studio shelf in place of the picks, and drawings that move, plus drawn flowers in the shared
footer. The mock's code is in [contracts/board-css/](contracts/board-css/), [contracts/sections.md](contracts/sections.md) maps it to
components, and [contracts/text.md](contracts/text.md) holds the new text. Nothing new is stored. It is built in one pass.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node >= 24

**Primary Dependencies**: Next.js 16.4.6 (App Router), React 19.3.0, Tailwind CSS 4.3.3, next-intl 4. No new package
(research R2).

**Storage**: PostgreSQL through Prisma; no schema change. One read replaces another ([data-model.md](data-model.md) §2).

**Testing**: Vitest for the pure rules and guard tests; Playwright (Chromium) with axe for the page.

**Target Platform**: the web store on Vercel; phones first; Chrome, Safari, Firefox and Zen.

**Project Type**: web application (one Next.js project).

**Performance Goals**: speed scores no lower than today (SC-002); 95 of 100 frames within 34 ms while scrolling on a phone
slowed 4 times (SC-003).

**Constraints**: only transform, opacity and clip-path move; nothing takes over the scroll; the page stays prerendered
(`revalidate = 300`); one layout switch at 1024px; logical sides only; everything readable without JavaScript; motion off
gives the finished state; WCAG 2.2 AA.

**Scale/Scope**: one page and the shared footer, 2 languages; about 12 new components and modules, 8 changed, 3 removed,
about 25 small pictures.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* Constitution v1.6.0.

| Principle | How this plan meets it | Status |
|-----------|------------------------|--------|
| I. Bilingual by default | Every new line is in contracts/text.md in both languages. The garden, thread and shelf are mirrored in Arabic. | Pass |
| II. Type safety & server validation | No input reaches the server. Prices come from the database through `Price`. | Pass |
| III. Mobile-first, clear UX | The server sends the phone row first. Touch works without hover, tags are 44px, links show that they are waiting. | Pass |
| IV. Tested commerce logic | Which products may stand on the shelf (stock included) is a pure function with unit tests. | Pass |
| V. Build only what is specified | No staff upload and no database field for cut-outs; both wait on the Later list. | Pass |
| VI. Secure by default | The stock count stays on the server. No new entry point. | Pass |
| VII. Visual design & content rules | Real flower photos lead: five moments and the cut-outs. The cut-outs come from the same studio photos, so light and angle match; product pages keep the photos with their backdrop. Drawings stay delicate and stand round them. No people, nothing religious. | Pass |
| VIII. One currency, integer prices | Tags use `Price`. | Pass |

**Re-check after Phase 1**: still passes, with nothing to justify.

## Project Structure

### Documentation (this feature)

```text
specs/030-home-depth-motion/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1-R16, and the tests that change (R17)
├── data-model.md        # shelf list and rules, colours, garden rules
├── quickstart.md        # how to check the page
├── contracts/
│   ├── sections.md      # section -> component, behaviour, test hooks
│   ├── text.md          # new text, English and Arabic
│   └── board-css/       # the mock's own code (artifact version 1798178918-dfcd)
├── checklists/requirements.md
└── tasks.md             # next step (/speckit-tasks)
```

### Source Code (repository root)

```text
src/app/
├── globals.css                              # new tokens; shelf, garden, sill, drawings; arch-door removed
└── [locale]/{page.tsx, style-guide/page.tsx}
src/assets/images/shelf/                     # new: cut-outs, vases, plants, leaf shadow, window light
src/components/
├── home/
│   ├── studio-shelf, shelf-place, shelf-pause, moments-row, step-stage, thread-to-card,
│   │   wall-decor, window-cover             # new
│   ├── home-hero, flower-gallery, shop-by-occasion, studio-steps, step-drawings, note-band
│   └── featured-products, pick-card, pick-photos                                      # deleted
├── garden/drawn-garden.tsx                  # new
├── layout/site-footer.tsx
└── style-guide/shelf-sample.tsx             # new
src/lib/
├── home/{shelf-flowers,shelf-places,moments-flow}.ts     # new
├── garden/{garden-plan,drawn-garden}.ts                  # new
├── motion/{scroll-frames,use-scroll-frame}.ts            # new
├── catalog/queries.ts
└── design-tokens.ts
messages/en.json, messages/ar.json
tests/unit/   # three new files, guard lists
tests/e2e/    # the specs in research R17
CLAUDE.md, docs/plan.md, src/assets/images/CREDITS.md     # updated at the end
```

**Structure Decision**: the existing one-project layout. `lib/garden` and `lib/motion` are new because the footer uses them on
every shop page, not only on the home page.

## Build order

One pass, with no groups and no owner stops:

1. measure today's speed; bring in the pictures; colours and text; the pure rules with their unit tests
2. the shelf (User Story 1)
3. the scroll follower, the drawn garden and the moments (User Story 2)
4. the still window, sill, shadows and plants (User Story 3)
5. the step drawings, the thread and the footer (User Story 4)
6. remove what is no longer used, then style guide, tests, one look next to the mock, speed and docs

## Differences from the mock, kept on purpose

These go in the final report (SC-001), with anything else found while building.

| What | Why |
|------|-----|
| The occasions keep working as on the site | The mock's are a still picture |
| The five photos keep their hover zoom | The site has it today |
| The envelope stands open in Firefox and Zen, as today | It stays as it is (FR-003); the mock played it there with a script |
| When the window section doesn't fit the screen, it scrolls normally | Its button would be covered before it can be reached |
| The footer's rounded top is on the home page only | On light pages its corners would show |
| Featured products come first inside each place | FR-036; the mock had a fixed order |
| No "Pause movement" with motion off or without JavaScript | Nothing moves by itself then |

## Complexity Tracking

Nothing to justify.
