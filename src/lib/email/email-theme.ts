import type { AppLocale } from "@/i18n/routing";
import { COLOR_TOKENS, type ColorTokenName } from "@/lib/design-tokens";

/**
 * The email design's colors and type (specs/014-order-emails research R5; 024 T053, the board
 * `EmailOrder`, contracts/board-css/email.css). Colors are picked by name from the site's design
 * tokens, so a theme change reaches the emails too and `theme-contrast.test.ts` already covers every
 * pair used here. No hex value is typed in this file.
 */

const EMAIL_COLOR_NAMES = [
  "email-page",
  "card",
  "email-foot",
  "pomegranate",
  "mullion",
  "paper",
  "gold",
  "kraft",
  "kraft-light",
  "ink",
  "muted-foreground",
  "primary",
] as const satisfies readonly ColorTokenName[];

type EmailColorName = (typeof EMAIL_COLOR_NAMES)[number];

function pickColors(): Record<EmailColorName, string> {
  const colors = {} as Record<EmailColorName, string>;
  for (const name of EMAIL_COLOR_NAMES) {
    const token = COLOR_TOKENS.find((candidate) => candidate.name === name);
    if (!token) throw new Error(`Missing design token for emails: ${name}`);
    colors[name] = token.value.toLowerCase();
  }
  return colors;
}

export const EMAIL_COLORS = pickColors();

/** A token color at an alpha, as `rgba()`: the board's hairlines (pomegranate 14% and 22%) and the gift card's dashed rose. */
export function emailAlpha(name: "pomegranate" | "primary", alpha: number): string {
  const hex = EMAIL_COLORS[name].slice(1);
  const [r, g, b] = [0, 2, 4].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

type FontStacks = { heading: string; body: string };

/**
 * The site's fonts first, then close system fallbacks: most email apps can't load web fonts, so
 * the named fonts show only where they're installed (spec Assumptions).
 */
const FONT_STACKS: Record<AppLocale, FontStacks> = {
  en: {
    heading: "'Alexandria', 'Segoe UI', Helvetica, Arial, sans-serif",
    body: "'IBM Plex Sans', 'Segoe UI', Helvetica, Arial, sans-serif",
  },
  ar: {
    heading: "'Alexandria', Tahoma, 'Geeza Pro', 'Noto Sans Arabic', Arial, sans-serif",
    body: "'IBM Plex Sans Arabic', Tahoma, 'Geeza Pro', 'Noto Sans Arabic', Arial, sans-serif",
  },
};

export function emailFonts(locale: AppLocale): FontStacks {
  return FONT_STACKS[locale];
}

/**
 * The arch mark: open, in gold on the pomegranate band at the top (research R6, 024 T055), and in
 * rose on the blush footer. Served from `public/email/`, drawn at twice the display size by
 * `npm run email:logo`.
 */
export const EMAIL_LOGO_PATH = "/email/logo-mark.png";
export const EMAIL_FOOT_LOGO_PATH = "/email/logo-mark-foot.png";

/** Display sizes (the board's 40 x 54 and 22 x 30). */
export const EMAIL_LOGO_SIZE = { width: 40, height: 54 } as const;
export const EMAIL_FOOT_LOGO_SIZE = { width: 22, height: 30 } as const;

export function emailLogoUrl(baseUrl: string, path: string = EMAIL_LOGO_PATH): string {
  return `${baseUrl.replace(/\/+$/, "")}${path}`;
}
