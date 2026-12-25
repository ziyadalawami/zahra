/**
 * The design system's tokens as data, for the style guide page, the emails and the contrast test
 * (specs/024-brand-foundation data-model.md). The values MUST equal the CSS variables in
 * src/app/globals.css; tests/unit/theme-contrast.test.ts fails if they drift.
 */

export type ColorTokenGroup = "surface" | "text" | "brand" | "state";

export type ColorToken = {
  /** CSS variable name without `--`, also the Tailwind color name (`bg-<name>`). */
  name: string;
  /** Label under `styleGuide.colors` in the message files. */
  labelKey: string;
  /** The value in `:root`: hex, or `rgba()` for the see-through line colour. */
  value: string;
  group: ColorTokenGroup;
};

/** specs/024-brand-foundation data-model.md §1: the shadcn roles, then the brand names. */
export const COLOR_TOKENS = [
  { name: "background", labelKey: "background", value: "#FCF8F6", group: "surface" },
  { name: "card", labelKey: "card", value: "#FFFDFB", group: "surface" },
  { name: "muted", labelKey: "muted", value: "#EADFD3", group: "surface" },
  { name: "secondary", labelKey: "secondary", value: "#F4DCD7", group: "surface" },
  { name: "accent", labelKey: "accent", value: "#EBEEE5", group: "surface" },
  { name: "kraft-light", labelKey: "kraftLight", value: "#F1E3CC", group: "surface" },
  { name: "blush-soft", labelKey: "blushSoft", value: "#F6E6E2", group: "surface" },
  { name: "photo-ground", labelKey: "photoGround", value: "#EADFD3", group: "surface" },
  { name: "email-page", labelKey: "emailPage", value: "#F3ECE8", group: "surface" },
  { name: "email-foot", labelKey: "emailFoot", value: "#F7EEEB", group: "surface" },
  { name: "sky", labelKey: "sky", value: "#E3E8F0", group: "surface" },
  { name: "sage", labelKey: "sage", value: "#DCE5D3", group: "surface" },
  { name: "stone", labelKey: "stone", value: "#ECE6E4", group: "surface" },
  { name: "field-off", labelKey: "fieldOff", value: "#F4EFEA", group: "surface" },
  { name: "border", labelKey: "border", value: "rgba(58, 30, 36, 0.14)", group: "surface" },
  { name: "foreground", labelKey: "foreground", value: "#33282A", group: "text" },
  { name: "muted-foreground", labelKey: "mutedForeground", value: "#5E5250", group: "text" },
  { name: "secondary-foreground", labelKey: "secondaryForeground", value: "#8A3A49", group: "text" },
  { name: "accent-foreground", labelKey: "accentForeground", value: "#33282A", group: "text" },
  { name: "card-foreground", labelKey: "cardForeground", value: "#33282A", group: "text" },
  { name: "popover", labelKey: "popover", value: "#FFFDFB", group: "surface" },
  { name: "popover-foreground", labelKey: "popoverForeground", value: "#33282A", group: "text" },
  { name: "sky-foreground", labelKey: "skyForeground", value: "#34455E", group: "text" },
  { name: "ink", labelKey: "ink", value: "#33282A", group: "text" },
  { name: "pomegranate", labelKey: "pomegranate", value: "#3A1E24", group: "brand" },
  { name: "pomegranate-hover", labelKey: "pomegranateHover", value: "#4A2830", group: "brand" },
  { name: "mullion", labelKey: "mullion", value: "#5C303A", group: "brand" },
  { name: "paper", labelKey: "paper", value: "#FCF8F6", group: "brand" },
  { name: "gold", labelKey: "gold", value: "#E3B866", group: "brand" },
  { name: "kraft", labelKey: "kraft", value: "#D9BE94", group: "brand" },
  { name: "studio-dark", labelKey: "studioDark", value: "#1C1012", group: "brand" },
  { name: "kraft-back", labelKey: "kraftBack", value: "#CDAE80", group: "brand" },
  { name: "kraft-fold", labelKey: "kraftFold", value: "#D3B585", group: "brand" },
  { name: "drawing-leaf", labelKey: "drawingLeaf", value: "#D3DBC8", group: "brand" },
  { name: "drawing-petal", labelKey: "drawingPetal", value: "#E8B9B6", group: "brand" },
  { name: "shelf-top", labelKey: "shelfTop", value: "#6A3944", group: "brand" },
  { name: "shelf-front", labelKey: "shelfFront", value: "#55303A", group: "brand" },
  { name: "shelf-edge", labelKey: "shelfEdge", value: "#4A2830", group: "brand" },
  { name: "shelf-foot", labelKey: "shelfFoot", value: "#3F2129", group: "brand" },
  { name: "sill-top", labelKey: "sillTop", value: "#DCC6A4", group: "brand" },
  { name: "sill-front", labelKey: "sillFront", value: "#CBB08A", group: "brand" },
  { name: "sill-edge", labelKey: "sillEdge", value: "#C0A47C", group: "brand" },
  { name: "sill-foot", labelKey: "sillFoot", value: "#B3966E", group: "brand" },
  { name: "drawing-hall", labelKey: "drawingHall", value: "#F6D9A4", group: "brand" },
  { name: "primary", labelKey: "primary", value: "#A24A5B", group: "brand" },
  { name: "primary-foreground", labelKey: "primaryForeground", value: "#FCF8F6", group: "brand" },
  { name: "input", labelKey: "input", value: "#958581", group: "brand" },
  { name: "ring", labelKey: "ring", value: "#A24A5B", group: "brand" },
  { name: "destructive", labelKey: "destructive", value: "#9B2F3F", group: "state" },
  { name: "success", labelKey: "success", value: "#3B5530", group: "state" },
  { name: "warning", labelKey: "warning", value: "#6B4A1E", group: "state" },
] as const satisfies readonly ColorToken[];

export type ColorTokenName = (typeof COLOR_TOKENS)[number]["name"];

/** A token's value by name, for places outside CSS (emails, scripts, the browser theme colour). */
export function colorToken(name: ColorTokenName): string {
  const token = COLOR_TOKENS.find((candidate) => candidate.name === name);
  if (!token) throw new Error(`Missing design token ${name}`);
  return token.value;
}

export const COLOR_TOKEN_GROUPS: readonly ColorTokenGroup[] = ["surface", "text", "brand", "state"];

/** WCAG 2.2 AA: 4.5:1 for text, 3:1 for field borders, focus rings and icons. */
export const TEXT_CONTRAST = 4.5;
export const NON_TEXT_CONTRAST = 3;

export type ContrastPair = {
  foreground: ColorTokenName;
  /** A see-through foreground (`paper/70` on the opening): mixed over the background first. */
  alpha?: number;
  background: ColorTokenName;
  minRatio: number;
};

/** The pairs the pieces use (024 data-model.md §2). */
export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  { foreground: "foreground", background: "background", minRatio: TEXT_CONTRAST },
  { foreground: "foreground", background: "card", minRatio: TEXT_CONTRAST },
  { foreground: "foreground", background: "muted", minRatio: TEXT_CONTRAST },
  { foreground: "foreground", background: "secondary", minRatio: TEXT_CONTRAST },
  { foreground: "foreground", background: "accent", minRatio: TEXT_CONTRAST },
  { foreground: "foreground", background: "kraft-light", minRatio: TEXT_CONTRAST },
  { foreground: "muted-foreground", background: "background", minRatio: TEXT_CONTRAST },
  { foreground: "muted-foreground", background: "card", minRatio: TEXT_CONTRAST },
  { foreground: "muted-foreground", background: "photo-ground", minRatio: TEXT_CONTRAST },
  { foreground: "muted-foreground", background: "kraft-light", minRatio: TEXT_CONTRAST },
  { foreground: "muted-foreground", background: "accent", minRatio: TEXT_CONTRAST },
  { foreground: "muted-foreground", background: "secondary", minRatio: TEXT_CONTRAST },
  { foreground: "primary", background: "background", minRatio: TEXT_CONTRAST },
  { foreground: "primary", background: "card", minRatio: TEXT_CONTRAST },
  { foreground: "primary", background: "blush-soft", minRatio: TEXT_CONTRAST },
  { foreground: "primary", background: "accent", minRatio: TEXT_CONTRAST },
  { foreground: "primary-foreground", background: "primary", minRatio: TEXT_CONTRAST },
  { foreground: "paper", background: "pomegranate", minRatio: TEXT_CONTRAST },
  { foreground: "paper", background: "pomegranate-hover", minRatio: TEXT_CONTRAST },
  { foreground: "gold", background: "pomegranate", minRatio: TEXT_CONTRAST },
  { foreground: "pomegranate", background: "gold", minRatio: TEXT_CONTRAST },
  { foreground: "pomegranate", background: "kraft", minRatio: TEXT_CONTRAST },
  { foreground: "pomegranate", background: "paper", minRatio: TEXT_CONTRAST },
  { foreground: "paper", background: "ink", minRatio: TEXT_CONTRAST },
  { foreground: "paper", alpha: 0.7, background: "pomegranate", minRatio: TEXT_CONTRAST },
  { foreground: "paper", alpha: 0.72, background: "pomegranate", minRatio: TEXT_CONTRAST },
  { foreground: "paper", alpha: 0.78, background: "pomegranate", minRatio: TEXT_CONTRAST },
  { foreground: "paper", alpha: 0.8, background: "pomegranate", minRatio: TEXT_CONTRAST },
  { foreground: "paper", alpha: 0.82, background: "pomegranate", minRatio: TEXT_CONTRAST },
  { foreground: "paper", alpha: 0.86, background: "pomegranate", minRatio: TEXT_CONTRAST },
  { foreground: "destructive", background: "background", minRatio: TEXT_CONTRAST },
  { foreground: "destructive", background: "card", minRatio: TEXT_CONTRAST },
  { foreground: "success", background: "card", minRatio: TEXT_CONTRAST },
  { foreground: "success", background: "accent", minRatio: TEXT_CONTRAST },
  { foreground: "warning", background: "card", minRatio: TEXT_CONTRAST },
  { foreground: "secondary-foreground", background: "secondary", minRatio: TEXT_CONTRAST },
  { foreground: "accent-foreground", background: "accent", minRatio: TEXT_CONTRAST },
  { foreground: "input", background: "background", minRatio: NON_TEXT_CONTRAST },
  { foreground: "input", background: "card", minRatio: NON_TEXT_CONTRAST },
  { foreground: "ring", background: "background", minRatio: NON_TEXT_CONTRAST },
  { foreground: "ring", background: "card", minRatio: NON_TEXT_CONTRAST },
  { foreground: "gold", background: "pomegranate", minRatio: NON_TEXT_CONTRAST },
  { foreground: "primary", background: "kraft-light", minRatio: NON_TEXT_CONTRAST },
  // 027: the summary tag, the notices' grounds and the gift card's border on its envelope.
  { foreground: "destructive", background: "kraft-light", minRatio: TEXT_CONTRAST },
  { foreground: "success", background: "kraft-light", minRatio: TEXT_CONTRAST },
  { foreground: "warning", background: "secondary", minRatio: NON_TEXT_CONTRAST },
  { foreground: "muted-foreground", background: "kraft", minRatio: NON_TEXT_CONTRAST },
  // 028: the status labels, and the email that can't be changed.
  { foreground: "warning", background: "kraft-light", minRatio: TEXT_CONTRAST },
  { foreground: "destructive", background: "secondary", minRatio: TEXT_CONTRAST },
  { foreground: "sky-foreground", background: "sky", minRatio: TEXT_CONTRAST },
  { foreground: "success", background: "sage", minRatio: TEXT_CONTRAST },
  { foreground: "muted-foreground", background: "stone", minRatio: TEXT_CONTRAST },
  { foreground: "muted-foreground", background: "field-off", minRatio: TEXT_CONTRAST },
];

/** The kit's type styles (contracts/pieces.md "Type"), largest first. `key` names the label. */
export const TYPE_SCALE = [
  { key: "h1", className: "type-h1" },
  { key: "h2", className: "type-h2" },
  { key: "h3", className: "type-h3" },
  { key: "lead", className: "type-lead" },
  { key: "body", className: "text-base" },
  { key: "label", className: "label-text" },
] as const;

/** 8 px on every frame, round only for true circles (024 FR-010). */
export const RADIUS_SCALE = [
  { key: "md", className: "rounded-md" },
  { key: "full", className: "rounded-full" },
] as const;

