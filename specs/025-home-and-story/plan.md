# Implementation Plan: Home and Story Pages

**Branch**: `025-home-and-story` | **Date**: 2026-12-22 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/025-home-and-story/spec.md`

## Summary

Rebuild Home, About, Contact and Privacy from their boards, on the shared pieces from 024. The boards'
own files are saved in [contracts/boards/](contracts/boards/), and the build copies values from them.
[contracts/sections.md](contracts/sections.md) maps each board section to its component, and
[contracts/text.md](contracts/text.md) holds every changed line in both languages. The data, the page
addresses and the search details stay as they are. It is built in one pass, page by page, and each
page is compared once with its board.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node >= 24

**Primary Dependencies**: Next.js 16.4.6 (App Router), React 19.3.0, Tailwind CSS 4.3.3, next-intl 4,
lucide-react 1.73.0. No new package.

**Storage**: no change. The pages read the same featured products, occasions and delivery slots.

**Testing**: Vitest for the pure strip rule and the guard tests; Playwright (Chromium) with axe for the
four pages.

**Target Platform**: the web store on Vercel, phones first.

**Project Type**: web application (one Next.js project).

**Performance Goals**: no slower than today on a phone (SC-007). The hero photo stays the only
high-priority image, and everything below the first screen loads lazily.

**Constraints**: one layout switch at 1024px; no sideways page scrolling from 320px; everything readable
without JavaScript; logical sides only; WCAG 2.2 AA contrast; no new motion.

**Scale/Scope**: 4 pages, 2 languages, about 15 components rebuilt, 7 old files deleted.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* Constitution v1.6.0.

| Principle | How this plan meets it | Status |
|-----------|------------------------|--------|
| I. Bilingual by default | Every new line is in contracts/text.md in English and Arabic. Logical sides throughout; the thread and arrows mirror. Counts and times use the existing formatters. | Pass |
| II. Type safety & server validation | No new input. The pages use the existing typed views. | Pass |
| III. Mobile-first, clear UX | The phone layout is the base style. Links keep `PendingLinkIndicator`. Every control works with the keyboard. | Pass |
| IV. Tested commerce logic | No price, stock or delivery rule changes. The one new rule (which occasion a swipe shows) is a pure tested function. | Pass |
| V. Build only what is specified | Only the spec's sections. The boards' own motion is left out. | Pass |
| VI. Secure by default | No auth, data access or header change. | Pass |
| VII. Visual design & content rules | Real photos lead each page; the drawings support them. No faces or religious content. | Pass |
| VIII. One currency, integer prices | Prices on the picks go through `Price`. | Pass |

**Re-check after Phase 1**: still passes, with nothing to justify.

## Project Structure

### Documentation (this feature)

```text
specs/025-home-and-story/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1-R14
├── data-model.md        # what each page reads, colour tokens, the strip's state
├── quickstart.md        # how to check the pages
├── contracts/
│   ├── sections.md      # board section -> component, behaviour, test hooks
│   ├── text.md          # changed and new text, English and Arabic
│   └── boards/          # the boards' own files (canvas version 1797956068-a813)
├── checklists/requirements.md
└── tasks.md             # next step (/speckit-tasks)
```

### Source Code (repository root)

```text
src/app/
├── globals.css                     # new tokens, hero window, strip, envelope; old blocks removed
└── [locale]/{page,about/page,contact/page,privacy/page}.tsx
src/components/
├── arch-window.tsx                 # the boards' plain arch; the pan stays
├── layout/page-opening.tsx         # gains `media` (Contact) and `flush` (About)
├── home/
│   ├── home-hero.tsx               # rebuilt: the shop window
│   ├── flower-gallery.tsx          # rebuilt: the arched doorway
│   ├── shop-by-occasion.tsx        # rebuilt: rows on desktop, the strip on phones
│   ├── occasion-index.tsx          # kept
│   ├── occasion-strip.tsx          # new (client): names, photos, dots and link in step
│   ├── featured-products.tsx       # rebuilt
│   ├── pick-card.tsx               # new
│   ├── pick-photos.tsx             # new (client): the swipe's position dots
│   ├── studio-steps.tsx            # rebuilt, still
│   ├── step-drawings.tsx           # new: the boards' four line drawings
│   ├── note-band.tsx               # rebuilt: the kraft envelope
│   ├── section-heading.tsx         # rebuilt to the boards' heading
│   └── (deleted) in-view-stage, steps-hover, step-illustrations
├── about/{about-hero,about-journey,about-delivery,about-close}.tsx   # rebuilt
├── contact/{contact-intro,contact-help}.tsx                         # rebuilt
├── contact/contact-ways.tsx        # new: the four ways to reach the studio
├── privacy/privacy-contents.tsx    # new: "On this page"
└── brand/flower-drawings.tsx       # deleted once nothing uses it
src/lib/
├── design-tokens.ts                # new tokens and contrast pairs
└── home/strip-position.ts          # new pure rule
messages/en.json, messages/ar.json
tests/
├── unit/strip-position.test.ts     # new
├── unit/{one-layout-switch,no-old-brand,theme-contrast}.test.ts   # new files, removed pieces, new pairs
└── e2e/{home,home-hero,photo-zoom}.spec.ts updated; e2e/story-pages.spec.ts new
CLAUDE.md, docs/plan.md             # updated at the end
```

**Structure Decision**: the existing one-project layout. The only new folder is
`src/components/privacy/`, plus `src/lib/home/` for the pure rule.

## Build order

One pass, with no groups and no owner stops: tokens and shared pieces, Home from top to bottom, About,
Contact, Privacy, then removing old code, tests and docs.

## Differences from the boards, kept on purpose

These go in the final report (FR-002), with anything else found while building.

| What | Why |
|------|-----|
| The page holds still while the gift envelope opens | R8: the owner asked for the hold after trying it without |
| On phones the shop window is shorter than 520px when the screen needs it | Clarified in the spec (FR-011) |
| The hero follows board `HeroSill` (window on a sill, words under it), not `Final` | The owner found it leads into the gallery better |
| The desktop window is shorter than 560px on low screens | So the heading and button stay on the first screen |
| The occasion dots change without animation | FR-003: it waits for the animation round |
| Position dots follow the swipe; on the boards the picks' dots don't move | They would be wrong otherwise |
| Hovering a pick uses today's bloom, not the board's fade | Existing motion carries over (FR-003) |
| The phone number shows, and facts keep the site's wording | FR-031, FR-005 |
| The envelope shrinks below 382px wide screens | No sideways scrolling from 320px |
| "2 hours" on About, not the board's "two" | The number comes from the store's own rule |
| An info icon on the Privacy notice, not the board's leaf | It marks a notice; the leaf says nothing there |
| Arabic first headings on About, Contact and Privacy have more line height | The dots under the letters touched the line below |
| On phones and tablets the home sections and the footer are laid out as they come near | SC-007: laying all of it out first made the page slower |

## Complexity Tracking

No violations.
