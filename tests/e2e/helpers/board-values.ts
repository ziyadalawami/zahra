/**
 * The boards' values, piece by piece, for the measurement test (specs/024-brand-foundation
 * research R2, contracts/pieces.md). Every number here is copied from contracts/pieces.md, which
 * cites the board CSS rule it comes from. If the contract changes, this table changes with it;
 * never change a value here to make the site pass.
 *
 * `phone` is the value from 390 to 1023 px wide, `desktop` from 1024 px (research R3). Both
 * default to `value`. `en`/`ar` override a value for one language (Arabic has no letter spacing).
 * `diff` names a row of differences.md: the entry is skipped and the test says why.
 */

export type Locale = "en" | "ar";

/** A computed style property, or `box-width`/`box-height` for the element's drawn size. */
export type BoardProperty = string;

/** An exact string, or `{ contains }` for a font stack. */
export type Expected = string | { contains: string };

export type BoardValue = {
  piece: string;
  page: string;
  selector: string;
  property: BoardProperty;
  value?: Expected;
  phone?: Expected;
  desktop?: Expected;
  en?: Expected;
  ar?: Expected;
  diff?: `D-${string}`;
};

export const PHONE_WIDTHS = [390, 768, 1023] as const;
export const DESKTOP_WIDTHS = [1024, 1440] as const;

const SG = "/style-guide";
const s = (name: string) => `[data-sample="${name}"]`;

const PAPER = "rgb(252, 248, 246)";
const POMEGRANATE = "rgb(58, 30, 36)";
const INK = "rgb(51, 40, 42)";
const MUTED = "rgb(94, 82, 80)";
const GOLD = "rgb(227, 184, 102)";
const ALEXANDRIA = { contains: "Alexandria" };
const PLEX = { contains: "Plex" };

/** Group 1: colours, type, buttons, links (contracts/pieces.md "Page frame" to "Links"). */
const GROUP_1: BoardValue[] = [
  // Page frame (K .wrap)
  { piece: "wrap", page: SG, selector: s("wrap"), property: "padding-inline-start", phone: "16px", desktop: "64px" },
  { piece: "wrap", page: SG, selector: s("wrap"), property: "max-width", value: "1440px" },

  // Type (K .d, .h1, .h2, .h3, .lead, .lbl)
  { piece: "h1", page: SG, selector: s("type-h1"), property: "font-family", value: ALEXANDRIA },
  { piece: "h1", page: SG, selector: s("type-h1"), property: "font-weight", value: "300" },
  { piece: "h1", page: SG, selector: s("type-h1"), property: "font-size", phone: "40px", desktop: "64px" },
  { piece: "h1", page: SG, selector: s("type-h1"), property: "line-height", phone: "43.2px", desktop: "67.2px" },
  { piece: "h1", page: SG, selector: s("type-h1"), property: "letter-spacing", phone: "-1px", desktop: "-1.6px", ar: "0px" },
  { piece: "h2", page: SG, selector: s("type-h2"), property: "font-size", phone: "32px", desktop: "48px" },
  { piece: "h2", page: SG, selector: s("type-h2"), property: "line-height", phone: "35.2px", desktop: "51.84px" },
  { piece: "h2", page: SG, selector: s("type-h2"), property: "font-weight", value: "300" },
  { piece: "h3", page: SG, selector: s("type-h3"), property: "font-size", phone: "22px", desktop: "24px" },
  { piece: "h3", page: SG, selector: s("type-h3"), property: "line-height", phone: "26.4px", desktop: "28.8px" },
  { piece: "h3", page: SG, selector: s("type-h3"), property: "font-weight", value: "400" },
  { piece: "lead", page: SG, selector: s("type-lead"), property: "font-size", phone: "16px", desktop: "18px" },
  { piece: "lead", page: SG, selector: s("type-lead"), property: "line-height", phone: "24.8px", desktop: "27.9px" },
  { piece: "label", page: SG, selector: s("type-label"), property: "font-size", value: "13px" },
  { piece: "label", page: SG, selector: s("type-label"), property: "font-weight", value: "500" },
  { piece: "label", page: SG, selector: s("type-label"), property: "letter-spacing", en: "0.13px", ar: "0px" },
  { piece: "label", page: SG, selector: s("type-label"), property: "color", value: MUTED },
  { piece: "accent word", page: SG, selector: `${s("type-h1")} em`, property: "font-weight", value: "400" },
  { piece: "accent word", page: SG, selector: `${s("type-h1")} em`, property: "font-style", value: "normal" },
  { piece: "accent word", page: SG, selector: `${s("type-h1")} em`, property: "color", value: "rgb(162, 74, 91)" },
  { piece: "accent word on dark", page: SG, selector: `${s("type-h2-dark")} em`, property: "color", value: GOLD },

  // Buttons (K .btn, .b-dark, .b-paper, .b-line, .b-sm, .b-full)
  { piece: "button", page: SG, selector: s("button-default"), property: "box-height", value: "52px" },
  { piece: "button", page: SG, selector: s("button-default"), property: "padding-inline-start", value: "26px" },
  { piece: "button", page: SG, selector: s("button-default"), property: "font-family", value: PLEX },
  { piece: "button", page: SG, selector: s("button-default"), property: "font-size", value: "16px" },
  { piece: "button", page: SG, selector: s("button-default"), property: "font-weight", value: "500" },
  { piece: "button", page: SG, selector: s("button-default"), property: "border-top-left-radius", value: "8px" },
  { piece: "button", page: SG, selector: s("button-default"), property: "column-gap", value: "10px" },
  { piece: "button", page: SG, selector: s("button-default"), property: "white-space", value: "nowrap" },
  { piece: "button", page: SG, selector: s("button-default"), property: "background-color", value: POMEGRANATE },
  { piece: "button", page: SG, selector: s("button-default"), property: "color", value: PAPER },
  { piece: "paper button", page: SG, selector: s("button-paper"), property: "background-color", value: PAPER },
  { piece: "paper button", page: SG, selector: s("button-paper"), property: "color", value: POMEGRANATE },
  { piece: "outline button", page: SG, selector: s("button-outline"), property: "background-color", value: "rgba(0, 0, 0, 0)" },
  { piece: "outline button", page: SG, selector: s("button-outline"), property: "color", value: INK },
  { piece: "outline button", page: SG, selector: s("button-outline"), property: "border-top-color", value: "rgba(58, 30, 36, 0.22)" },
  { piece: "outline button on dark", page: SG, selector: s("button-outline-dark"), property: "color", value: PAPER },
  { piece: "outline button on dark", page: SG, selector: s("button-outline-dark"), property: "border-top-color", value: "rgba(252, 248, 246, 0.4)" },
  { piece: "small button", page: SG, selector: s("button-sm"), property: "box-height", value: "44px" },
  { piece: "small button", page: SG, selector: s("button-sm"), property: "padding-inline-start", value: "18px" },
  { piece: "small button", page: SG, selector: s("button-sm"), property: "font-size", value: "15px" },

  // Icon button and badge (K .ib, .badge)
  { piece: "icon button", page: SG, selector: s("icon-button"), property: "box-width", value: "44px" },
  { piece: "icon button", page: SG, selector: s("icon-button"), property: "box-height", value: "44px" },
  { piece: "icon button", page: SG, selector: s("icon-button"), property: "border-top-left-radius", value: "50%" },
  { piece: "badge", page: SG, selector: `${s("icon-button-count")} [data-slot="count-badge"]`, property: "box-height", value: "18px" },
  { piece: "badge", page: SG, selector: `${s("icon-button-count")} [data-slot="count-badge"]`, property: "min-width", value: "18px" },
  { piece: "badge", page: SG, selector: `${s("icon-button-count")} [data-slot="count-badge"]`, property: "padding-inline-start", value: "5px" },
  { piece: "badge", page: SG, selector: `${s("icon-button-count")} [data-slot="count-badge"]`, property: "background-color", value: GOLD },
  { piece: "badge", page: SG, selector: `${s("icon-button-count")} [data-slot="count-badge"]`, property: "color", value: POMEGRANATE },
  { piece: "badge", page: SG, selector: `${s("icon-button-count")} [data-slot="count-badge"]`, property: "font-size", value: "11px" },
  { piece: "badge", page: SG, selector: `${s("icon-button-count")} [data-slot="count-badge"]`, property: "line-height", value: "18px" },
  { piece: "badge", page: SG, selector: `${s("icon-button-count")} [data-slot="count-badge"]`, property: "top", value: "5px" },
  { piece: "badge", page: SG, selector: `${s("icon-button-count")} [data-slot="count-badge"]`, property: "inset-inline-end", value: "3px" },

  // Links (Z .nav, .ln, .il)
  { piece: "header link", page: SG, selector: s("link-nav"), property: "font-family", value: ALEXANDRIA },
  { piece: "header link", page: SG, selector: s("link-nav"), property: "font-weight", value: "300" },
  { piece: "header link", page: SG, selector: s("link-nav"), property: "font-size", value: "17px" },
  { piece: "header link", page: SG, selector: s("link-nav"), property: "box-height", value: "44px" },
  { piece: "header link", page: SG, selector: s("link-nav"), property: "letter-spacing", en: "-0.17px", ar: "0px" },
  { piece: "header link", page: SG, selector: s("link-nav"), property: "padding-inline-end", value: "6px" },
  { piece: "footer link", page: SG, selector: s("link-footer"), property: "font-size", value: "16px" },
  { piece: "single link", page: SG, selector: s("link-single"), property: "font-family", value: PLEX },
  { piece: "single link", page: SG, selector: s("link-single"), property: "font-weight", value: "500" },
  { piece: "single link", page: SG, selector: s("link-single"), property: "font-size", value: "16px" },
  { piece: "link stem", page: SG, selector: `${s("link-nav")} .link-stem`, property: "box-height", value: "12px" },
  { piece: "link stem", page: SG, selector: `${s("link-nav")} .link-stem`, property: "bottom", en: "3px", ar: "1px" },
  { piece: "link stem on dark", page: SG, selector: `${s("link-nav")} .link-stem`, property: "color", value: "rgba(252, 248, 246, 0.85)" },
  { piece: "current link on dark", page: SG, selector: `${s("link-nav-current")} .link-stem`, property: "color", value: GOLD },
  { piece: "current link on light", page: SG, selector: `${s("link-footer-current")} .link-stem`, property: "color", value: "rgb(162, 74, 91)" },
  { piece: "link in a sentence", page: SG, selector: s("link-inline"), property: "text-underline-offset", value: "5px" },
  { piece: "link in a sentence", page: SG, selector: s("link-inline"), property: "text-decoration-thickness", value: "1px" },
  { piece: "link in a sentence", page: SG, selector: s("link-inline"), property: "text-decoration-color", value: "rgba(51, 40, 42, 0.35)" },
];

const SHOP = "/shop";
const HEADER = 'header[data-ground="dark"]';
const ROSE = "rgb(162, 74, 91)";

/** Group 2: header, footer and logo (contracts/pieces.md "Header", logo board, research R13), on the shop. */
const GROUP_2: BoardValue[] = [
  // Header (K .hd, .hd .nv)
  { piece: "header", page: SHOP, selector: HEADER, property: "box-height", phone: "60px", desktop: "76px" },
  { piece: "header", page: SHOP, selector: HEADER, property: "background-color", value: POMEGRANATE },
  { piece: "header", page: SHOP, selector: HEADER, property: "color", value: PAPER },
  { piece: "header", page: SHOP, selector: HEADER, property: "position", value: "sticky" },
  { piece: "header row", page: SHOP, selector: '[data-slot="header-row"]', property: "padding-inline-start", phone: "16px", desktop: "64px" },
  { piece: "header row", page: SHOP, selector: '[data-slot="header-row"]', property: "padding-inline-end", phone: "6px", desktop: "52px" },
  { piece: "header row", page: SHOP, selector: '[data-slot="header-row"]', property: "display", phone: "flex", desktop: "grid" },
  { piece: "main links", page: SHOP, selector: '[data-slot="main-nav"] ul', property: "column-gap", desktop: "40px" },
  { piece: "main links", page: SHOP, selector: '[data-slot="main-nav"] .link-z3', property: "font-size", desktop: "17px" },
  { piece: "language link", page: SHOP, selector: `${HEADER} [data-slot="language-switch"]`, property: "font-size", desktop: "16px" },
  { piece: "language link", page: SHOP, selector: `${HEADER} [data-slot="language-switch"]`, property: "margin-inline-end", desktop: "12px" },
  { piece: "language link", page: SHOP, selector: `${HEADER} [data-slot="language-switch"]`, property: "font-family", desktop: ALEXANDRIA },
  { piece: "basket button", page: SHOP, selector: '[data-slot="header-cart"]', property: "box-width", value: "44px" },
  { piece: "basket button", page: SHOP, selector: '[data-slot="header-cart"]', property: "box-height", value: "44px" },
  { piece: "basket button", page: SHOP, selector: '[data-slot="header-cart"]', property: "border-top-left-radius", value: "50%" },
  { piece: "basket icon", page: SHOP, selector: '[data-slot="header-cart"] svg', property: "box-width", value: "22px" },

  // Logo (logo board: mark 26px gold, words Alexandria 400 22px, 8px apart; D-01)
  { piece: "logo link", page: SHOP, selector: '[data-slot="logo-link"]', property: "box-height", value: "44px" },
  { piece: "logo", page: SHOP, selector: '[data-slot="site-logo"]', property: "column-gap", value: "8px" },
  { piece: "logo mark", page: SHOP, selector: '[data-slot="logo-mark"] svg', property: "box-height", value: "26px" },
  { piece: "logo mark", page: SHOP, selector: '[data-slot="logo-mark"] svg', property: "box-width", value: "20px" },
  { piece: "logo mark", page: SHOP, selector: '[data-slot="logo-mark"] svg', property: "color", value: GOLD },
  { piece: "logo words", page: SHOP, selector: '[data-slot="site-logo"] > span[aria-hidden] > span', property: "font-size", value: "22px" },
  { piece: "logo words", page: SHOP, selector: '[data-slot="site-logo"] > span[aria-hidden] > span', property: "font-weight", value: "400" },
  { piece: "logo words", page: SHOP, selector: '[data-slot="site-logo"] > span[aria-hidden] > span', property: "font-family", value: ALEXANDRIA },
  { piece: "logo words", page: SHOP, selector: '[data-slot="site-logo"] > span[aria-hidden] > span', property: "letter-spacing", en: "-0.22px", ar: "0px" },
  { piece: "logo words", page: SHOP, selector: '[data-slot="site-logo"] > span[aria-hidden]', property: "column-gap", value: "8px" },

  // Footer (research R13: the arch mark, the paper-to-blush ground, Z3 links; sizes D-07)
  { piece: "footer mark", page: SHOP, selector: 'footer svg[viewBox="16 10 68 90"]', property: "box-height", phone: "30px", desktop: "34px" },
  { piece: "footer mark", page: SHOP, selector: 'footer svg[viewBox="16 10 68 90"]', property: "color", value: ROSE },
  { piece: "footer ground", page: SHOP, selector: "footer", property: "background-image", value: { contains: "rgb(246, 230, 226)" } },
  { piece: "footer ground", page: SHOP, selector: "footer", property: "background-image", value: { contains: PAPER } },
  { piece: "footer link", page: SHOP, selector: 'footer [data-tone="footer"]', property: "font-size", value: "16px" },
  { piece: "footer link", page: SHOP, selector: 'footer [data-tone="footer"] .link-stem', property: "box-height", value: "12px" },
];

const CATEGORY = "/shop/bouquets";
const CART = "/cart";
const OPENING = '[data-slot="page-opening"]';
const CARD = '[data-slot="product-card"]';
const SMALL_TAG = `${CARD} [data-slot="kraft-tag"]`;
const KRAFT = "rgb(217, 190, 148)";

/** Group 3: page opening, kraft tag, product card and grid (contracts/pieces.md, K .op, .kt, .pc, .grid-p). */
const GROUP_3: BoardValue[] = [
  // Page opening (K .op, .op .in, .crumb)
  { piece: "opening", page: SHOP, selector: 'section[aria-labelledby="shop-title"]', property: "background-color", value: POMEGRANATE },
  { piece: "opening", page: SHOP, selector: OPENING, property: "padding-top", phone: "28px", desktop: "40px" },
  { piece: "opening", page: SHOP, selector: OPENING, property: "padding-bottom", phone: "40px", desktop: "64px" },
  { piece: "opening", page: SHOP, selector: OPENING, property: "padding-inline-start", phone: "16px", desktop: "64px" },
  { piece: "opening title", page: SHOP, selector: `${OPENING} h1`, property: "color", value: PAPER },
  { piece: "opening title", page: SHOP, selector: `${OPENING} h1`, property: "font-size", phone: "40px", desktop: "64px" },
  { piece: "opening title", page: SHOP, selector: `${OPENING} h1`, property: "font-weight", value: "300" },
  { piece: "opening lead", page: SHOP, selector: `${OPENING} p`, property: "color", value: "rgba(252, 248, 246, 0.8)" },
  { piece: "opening lead", page: SHOP, selector: `${OPENING} p`, property: "font-size", phone: "16px", desktop: "18px" },
  { piece: "opening lead", page: SHOP, selector: `${OPENING} p`, property: "max-width", value: "560px" },
  { piece: "opening lead", page: SHOP, selector: `${OPENING} p`, property: "margin-top", value: "14px" },
  { piece: "opening on the cart", page: CART, selector: OPENING, property: "padding-top", phone: "28px", desktop: "40px" },
  { piece: "crumbs", page: CATEGORY, selector: '[data-slot="page-crumbs"] ol', property: "font-size", value: "13px" },
  { piece: "crumbs", page: CATEGORY, selector: '[data-slot="page-crumbs"] ol', property: "color", value: "rgba(252, 248, 246, 0.7)" },
  { piece: "crumbs", page: CATEGORY, selector: '[data-slot="page-crumbs"] ol', property: "column-gap", value: "8px" },
  { piece: "crumbs", page: CATEGORY, selector: '[data-slot="page-crumbs"]', property: "margin-bottom", value: "18px" },

  // Kraft tag (K .kt, .kt.sm, .kt.out)
  { piece: "tag", page: SG, selector: s("kraft-normal") + ' [data-slot="kraft-tag"]', property: "padding-top", value: "10px" },
  { piece: "tag", page: SG, selector: s("kraft-normal") + ' [data-slot="kraft-tag"]', property: "padding-inline-start", value: "26px" },
  { piece: "tag", page: SG, selector: s("kraft-normal") + ' [data-slot="kraft-tag"]', property: "padding-inline-end", value: "14px" },
  { piece: "tag", page: SG, selector: s("kraft-normal") + ' [data-slot="kraft-tag"]', property: "background-color", value: KRAFT },
  { piece: "tag", page: SG, selector: s("kraft-normal") + ' [data-slot="kraft-tag"]', property: "color", value: POMEGRANATE },
  { piece: "tag", page: SG, selector: s("kraft-normal") + ' [data-slot="kraft-tag"]', property: "border-start-start-radius", value: "3px" },
  { piece: "tag", page: SG, selector: s("kraft-normal") + ' [data-slot="kraft-tag"]', property: "border-start-end-radius", value: "6px" },
  { piece: "tag", page: SG, selector: s("kraft-normal") + ' [data-slot="kraft-tag"]', property: "box-shadow", value: "rgba(58, 30, 36, 0.12) 0px 2px 6px 0px" },
  { piece: "sold-out tag", page: SG, selector: s("kraft-sold-out") + ' [data-slot="kraft-tag"]', property: "background-color", value: INK },
  { piece: "sold-out tag", page: SG, selector: s("kraft-sold-out") + ' [data-slot="kraft-tag"]', property: "color", value: PAPER },
  { piece: "small tag", page: SHOP, selector: SMALL_TAG, property: "padding-top", value: "5px" },
  { piece: "small tag", page: SHOP, selector: SMALL_TAG, property: "padding-inline-start", value: "20px" },
  // The board's 10px, and 44px for the basket on the tag's end (026 FR-012a, the owner's choice).
  { piece: "small tag", page: SHOP, selector: SMALL_TAG, property: "padding-inline-end", value: "54px" },
  { piece: "small tag", page: SHOP, selector: SMALL_TAG, property: "font-size", value: "13px" },
  { piece: "small tag", page: SHOP, selector: SMALL_TAG, property: "font-weight", value: "500" },
  { piece: "small tag", page: SHOP, selector: SMALL_TAG, property: "inset-inline-start", phone: "8px", desktop: "12px" },
  { piece: "small tag", page: SHOP, selector: SMALL_TAG, property: "bottom", phone: "8px", desktop: "12px" },

  // Product card (K .pc)
  { piece: "card photo", page: SHOP, selector: `${CARD} [data-slot="product-card-photo"] > div`, property: "border-top-left-radius", value: "8px" },
  { piece: "card photo", page: SHOP, selector: `${CARD} [data-slot="product-card-photo"] > div`, property: "background-color", value: "rgb(234, 223, 211)" },
  { piece: "card name", page: SHOP, selector: `${CARD} h2`, property: "font-family", value: ALEXANDRIA },
  { piece: "card name", page: SHOP, selector: `${CARD} h2`, property: "font-weight", value: "300" },
  { piece: "card name", page: SHOP, selector: `${CARD} h2`, property: "font-size", phone: "17px", desktop: "19px" },
  { piece: "card name", page: SHOP, selector: `${CARD} h2`, property: "line-height", phone: "21.25px", desktop: "23.75px" },
  { piece: "card name", page: SHOP, selector: `${CARD} h2`, property: "margin-top", phone: "10px", desktop: "14px" },
  { piece: "card category", page: SHOP, selector: '[data-slot="product-card-category"]', property: "font-size", value: "13px" },
  { piece: "card category", page: SHOP, selector: '[data-slot="product-card-category"]', property: "color", value: MUTED },
  { piece: "card category", page: SHOP, selector: '[data-slot="product-card-category"]', property: "margin-top", value: "2px" },
  { piece: "card heart", page: SHOP, selector: `${CARD} [data-slot="wishlist-heart-button"]`, property: "background-color", value: "rgba(252, 248, 246, 0.92)" },
  { piece: "card heart", page: SHOP, selector: `${CARD} [data-slot="wishlist-heart-button"]`, property: "box-width", value: "44px" },
  { piece: "card heart", page: SHOP, selector: `${CARD} [data-slot="wishlist-heart-button"]`, property: "color", value: INK },

  // Grid (K .grid-p)
  { piece: "grid", page: SHOP, selector: '[data-slot="product-grid"]', property: "column-gap", phone: "12px", desktop: "24px" },
  { piece: "grid", page: SHOP, selector: '[data-slot="product-grid"]', property: "row-gap", phone: "28px", desktop: "48px" },
];

/** Group 4: the style guide's own samples of the logo marks and the page opening (research R17). */
const GROUP_4: BoardValue[] = [
  { piece: "arch on dark", page: SG, selector: `${s("arch-dark")} svg`, property: "color", value: GOLD },
  { piece: "arch on dark", page: SG, selector: s("arch-dark"), property: "background-color", value: POMEGRANATE },
  { piece: "opening sample", page: SG, selector: `${s("opening-full")} section`, property: "background-color", value: POMEGRANATE },
  { piece: "opening sample", page: SG, selector: `${s("opening-full")} ${OPENING}`, property: "padding-top", phone: "28px", desktop: "40px" },
  { piece: "opening sample", page: SG, selector: `${s("opening-full")} ${OPENING}`, property: "padding-bottom", phone: "40px", desktop: "64px" },
  { piece: "opening sample title", page: SG, selector: `${s("opening-full")} h1`, property: "color", value: PAPER },
  { piece: "opening sample title", page: SG, selector: `${s("opening-full")} h1`, property: "font-weight", value: "300" },
  { piece: "opening sample title", page: SG, selector: `${s("opening-plain")} h1`, property: "font-family", value: ALEXANDRIA },
];

export const BOARD_VALUES: Record<1 | 2 | 3 | 4, BoardValue[]> = {
  1: GROUP_1,
  // Filled in its own phase (task T059).
  2: GROUP_2,
  3: GROUP_3,
  4: GROUP_4,
};

/** The pages each group's sideways-scroll check opens (SC-004). */
export const GROUP_PAGES: Record<1 | 2 | 3 | 4, string[]> = {
  1: [SG],
  2: [SG, "/shop"],
  3: [SG, "/shop", "/shop/bouquets", "/cart"],
  4: [SG],
};

export function expectedFor(entry: BoardValue, width: number, locale: Locale): Expected | undefined {
  const byLocale = entry[locale];
  if (byLocale !== undefined) return byLocale;
  return (width >= 1024 ? entry.desktop : entry.phone) ?? entry.value;
}
