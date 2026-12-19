import { createTranslator } from "next-intl";
import { getDirection } from "@/i18n/locale-config";
import {
  EMAIL_COLORS,
  EMAIL_FOOT_LOGO_PATH,
  EMAIL_FOOT_LOGO_SIZE,
  EMAIL_LOGO_SIZE,
  emailAlpha,
  emailFonts,
  emailLogoUrl,
} from "./email-theme";
import type { AppLocale } from "@/i18n/routing";
import { INTL_FORMATS } from "@/lib/locale-format";
import arMessages from "../../../messages/ar.json";
import enMessages from "../../../messages/en.json";

/**
 * The shell every store email shares (specs/014-order-emails contracts/emails.md, which replaces
 * 002's "Common structure"). Pure: no environment access, so it is unit-tested directly. Links are
 * passed in already built.
 */

const MESSAGES = { en: enMessages, ar: arMessages } as const;

export type EmailType =
  | "verification"
  | "passwordReset"
  | "passwordChanged"
  | "googleLinked"
  | "orderConfirmation"
  | "orderStatus";

export type RenderedEmail = {
  subject: string;
  html: string;
  text: string;
  links: string[];
};

export function getEmailTranslator(locale: AppLocale) {
  return createTranslator({ locale, messages: MESSAGES[locale], namespace: "emails", formats: INTL_FORMATS });
}

/**
 * A translator over every namespace, for emails that reuse the site's own wording (status names,
 * slot names, "Free delivery"), so an email reads exactly like the order page (014 FR-003).
 */
export function getSiteTranslator(locale: AppLocale) {
  return createTranslator({ locale, messages: MESSAGES[locale], formats: INTL_FORMATS });
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

/** Absolute link to a page in the email's language (FR-033). `path` has no locale prefix. */
export function buildEmailLink(baseUrl: string, locale: AppLocale, path: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/${locale}${path}`;
}

type AccountEmailContent = {
  locale: AppLocale;
  subject: string;
  /** Paragraphs shown before the button. */
  intro: string[];
  button: { label: string; url: string };
  /** Paragraphs shown after the button (expiry, "didn't request this"). */
  notes: string[];
  /** The user's name, shown in the greeting. Escaped by the layout. */
  name: string;
};

/**
 * The account emails (verification, password reset, password changed) in the shared branded
 * layout (specs/014-order-emails US4, FR-019): the same wording, link and notes as before, with the
 * subject as the heading and the existing footer line as the reason. The site origin comes from the
 * action link itself, which is always absolute and built from `BETTER_AUTH_URL`.
 */
export function renderAccountEmail({ locale, subject, intro, button, notes, name }: AccountEmailContent): RenderedEmail {
  const t = getEmailTranslator(locale);
  return renderEmailLayout({
    locale,
    subject,
    preheader: intro[0] ?? subject,
    greeting: t("common.greeting", { name: isolate(name) }),
    heading: subject,
    blocks: intro.map((text) => ({ kind: "paragraph" as const, text })),
    button,
    afterButton: notes,
    reason: t("common.footer", { storeName: t("common.storeName") }),
    baseUrl: new URL(button.url).origin,
  });
}

/* ---------------------------------------------------------------------------------------------
 * The shared branded layout (specs/014-order-emails contracts/emails.md "Common layout",
 * research R4–R8). Pure: links and the base URL are passed in, so it is unit-tested directly.
 * ------------------------------------------------------------------------------------------- */

/** One value inside a block. `ltr` marks Western text (order numbers, phones) in Arabic emails. */
export type EmailValue = { text: string; ltr?: boolean };

export type EmailBlock =
  /** A paragraph, optionally ending with a link (the contact page in a store cancellation). */
  | { kind: "paragraph"; text: string; link?: { label: string; url: string } }
  | { kind: "details"; title?: string; rows: { label: string; value: string | EmailValue }[] }
  | { kind: "items"; title?: string; rows: { name: string; detail: string; amount: string }[] }
  | { kind: "totals"; rows: { label: string; value: string }[] }
  /** A boxed note: the payment line on kraft paper (`pay`), or the gift message on a dashed card (`gift`). */
  | { kind: "note"; title: string; text: string; tone?: "pay" | "gift" };

export type EmailLayoutContent = {
  locale: AppLocale;
  subject: string;
  /** The hidden preview line most inboxes show after the subject. */
  preheader: string;
  /** "Hi Layla," above the heading. */
  greeting?: string;
  /** The heading; an `<em>…</em>` in it is the rose accent words (the message's own markup). */
  heading: string;
  /** The kraft order tag under the opening paragraphs ("Order K7MQ-4T9D"). */
  tag?: { label: string; value: string };
  blocks: EmailBlock[];
  button?: { label: string; url: string };
  /** Paragraphs after the button (expiry, "didn't request this"). */
  afterButton?: string[];
  /** The footer line saying why the customer got this email. */
  reason: string;
  /** The site origin (`BETTER_AUTH_URL`), for the logo and the footer links. */
  baseUrl: string;
};

const FSI = "⁨";
const PDI = "⁩";

/**
 * Isolates an interpolated value (a name, an order number) so its own direction never reorders the
 * sentence around it (research R8). Unicode isolates work in HTML, plain text and subjects alike.
 */
export function isolate(value: string): string {
  return `${FSI}${value}${PDI}`;
}

const C = EMAIL_COLORS;

/** Text that may wrap anywhere, for long names, addresses, URLs and gift messages. */
const WRAP = "overflow-wrap: anywhere; word-break: break-word;";

function valueHtml(value: string | EmailValue): string {
  const { text, ltr } = typeof value === "string" ? { text: value, ltr: false } : value;
  return ltr ? `<bdi dir="ltr">${escapeHtml(text)}</bdi>` : `<bdi>${escapeHtml(text)}</bdi>`;
}

function valueText(value: string | EmailValue): string {
  return typeof value === "string" ? value : value.text;
}

function blockText(block: EmailBlock): string {
  switch (block.kind) {
    case "paragraph":
      return block.link ? `${block.text} ${block.link.label}: ${block.link.url}` : block.text;
    case "details":
      return [...(block.title ? [block.title] : []), ...block.rows.map((row) => `${row.label}: ${valueText(row.value)}`)].join("\n");
    case "items":
      return [...(block.title ? [block.title] : []), ...block.rows.map((row) => `${row.name} (${row.detail}): ${row.amount}`)].join("\n");
    case "totals":
      return block.rows.map((row) => `${row.label}: ${row.value}`).join("\n");
    case "note":
      return `${block.title}\n${block.text}`;
  }
}

/**
 * Escapes text, then turns the message's own `<em>…</em>` back into the rose accent (the heading
 * and the footer tagline, which come from the message files, never from customer data).
 */
function accentHtml(value: string, style: string): string {
  return escapeHtml(value).replace(/&lt;em&gt;([\s\S]*?)&lt;\/em&gt;/g, `<em style="${style}">$1</em>`);
}

function stripAccent(value: string): string {
  return value.replace(/<\/?em>/g, "");
}

/**
 * The layout (024 T054): the board `EmailOrder` (contracts/board-css/email.css,
 * email-markup.html) in tables and inline styles. A 600 px card on the warm page, the pomegranate
 * band with the gold arch mark and "Zahra زهرة", the 6 px mullion, the body, and the blush footer
 * with the tagline. The greeting sits above the heading and the button follows the opening
 * paragraphs, as on the board. Rounded corners, web fonts and the narrow-screen rules are extras:
 * without them the card still reads.
 */
export function renderEmailLayout(content: EmailLayoutContent): RenderedEmail {
  const { locale, subject, preheader, greeting, heading, tag, blocks, button, reason, baseUrl } = content;
  const afterButton = content.afterButton ?? [];
  const emails = getEmailTranslator(locale);
  const site = getSiteTranslator(locale);
  const dir = getDirection(locale);
  const fonts = emailFonts(locale);
  const base = baseUrl.replace(/\/+$/, "");
  const homeUrl = `${base}/${locale}`;
  const contactUrl = `${base}/${locale}/contact`;
  const storeName = emails("common.storeName");
  const signOff = emails("common.signOff");
  const linkFallback = emails("common.linkFallback");
  const visitStore = emails("common.visitStore");
  const contactUs = emails("common.contactUs");
  const tagline = site.raw("footer.tagline") as string;
  const arabic = locale === "ar";
  const line = emailAlpha("pomegranate", 0.14);
  const strongLine = emailAlpha("pomegranate", 0.22);

  // The logo: the page's own language first, then the other ("Zahra زهرة", "زهرة Zahra").
  const logoWords: { lang: AppLocale; word: string }[] = (arabic ? ["ar", "en"] : ["en", "ar"]).map((lang) => ({
    lang: lang as AppLocale,
    word: getSiteTranslator(lang as AppLocale)("common.logoWord"),
  }));

  // Letter-spacing never applies to Arabic (it would break letter joining).
  const tracking = (em: number) => (arabic ? "" : ` letter-spacing: ${em}em;`);
  // Every text cell sets its own background and text color, so forced dark modes invert them as a
  // pair and text stays readable (research R7).
  const cell = (background: string, color: string, extra = "") =>
    `background-color: ${background}; color: ${color}; font-family: ${fonts.body}; text-align: start;${extra ? ` ${extra}` : ""}`;
  const table = (margin: string, extra = "") =>
    `<table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin: ${margin};${extra}">`;
  const paragraph = (value: string, extra = "") =>
    `<p style="margin: 0 0 16px; text-align: start; ${WRAP}${extra}">${escapeHtml(value)}</p>`;
  const display = (size: number, weight: number) =>
    `font-family: ${fonts.heading}; font-size: ${size}px; font-weight: ${weight};${tracking(-0.025)}`;
  const subheading = (title: string | undefined) =>
    title
      ? `<h2 style="margin: 34px 0 6px; ${display(20, 400)} line-height: 1.3; color: ${C.ink}; text-align: start;">${escapeHtml(title)}</h2>`
      : "";
  const ACCENT = `font-style: normal; color: ${C.primary}; font-weight: 400;`;

  // The opening paragraphs come before the button (the board's lead), the rest after it.
  const leadCount = Math.max(0, blocks.findIndex((block) => block.kind !== "paragraph"));
  const lead = blocks.every((block) => block.kind === "paragraph") ? blocks : blocks.slice(0, leadCount);
  const rest = blocks.slice(lead.length);

  const blockHtml = (block: EmailBlock, index: number, muted: boolean): string => {
    switch (block.kind) {
      case "paragraph": {
        const color = muted && index === 0 ? ` color: ${C["muted-foreground"]};` : "";
        return block.link
          ? `<p style="margin: 0 0 16px; text-align: start; ${WRAP}${color}">${escapeHtml(block.text)} <a href="${escapeHtml(block.link.url)}" style="color: ${C.primary};">${escapeHtml(block.link.label)}</a></p>`
          : paragraph(block.text, color);
      }
      case "details":
        return `${subheading(block.title)}
${table(block.title ? "0" : "24px 0 0", ` border-top: 1px solid ${line};`)}
${block.rows
  .map(
    (row) =>
      `<tr><td class="email-row-l" width="150" style="${cell(C.card, C["muted-foreground"], `padding: 11px 0; padding-inline-end: 12px; font-size: 15px; vertical-align: top; border-bottom: 1px solid ${line};`)}">${escapeHtml(row.label)}</td><td class="email-row-v" style="${cell(C.card, C.ink, `padding: 11px 0; font-size: 15px; border-bottom: 1px solid ${line}; ${WRAP}`)}">${valueHtml(row.value)}</td></tr>`,
  )
  .join("\n")}
</table>`;
      case "items":
        return `${subheading(block.title)}
${table("0", ` border-top: 1px solid ${line};`)}
${block.rows
  .map(
    (row) => `<tr>
<td style="${cell(C.card, C.ink, `padding: 12px 0; border-bottom: 1px solid ${line}; ${WRAP}`)}"><bdi style="display: block; ${display(17, 300)} color: ${C.ink};">${escapeHtml(row.name)}</bdi><span style="font-size: 14px; color: ${C["muted-foreground"]};"><bdi>${escapeHtml(row.detail)}</bdi></span></td>
<td style="${cell(C.card, C.ink, `padding: 12px 0; padding-inline-start: 16px; border-bottom: 1px solid ${line}; font-size: 15px; font-weight: 500; text-align: end; white-space: nowrap; vertical-align: top;`)}"><bdi>${escapeHtml(row.amount)}</bdi></td>
</tr>`,
  )
  .join("\n")}
</table>`;
      case "totals":
        return `${table("10px 0 0")}
${block.rows
  .map((row, index) => {
    const last = index === block.rows.length - 1;
    const style = last
      ? `padding: 12px 0 7px; font-size: 18px; font-weight: 600; border-top: 1px solid ${strongLine};`
      : "padding: 7px 0; font-size: 15px;";
    return `<tr><td style="${cell(C.card, C.ink, style)}">${escapeHtml(row.label)}</td><td style="${cell(C.card, C.ink, `${style} text-align: end; white-space: nowrap;`)}"><bdi>${escapeHtml(row.value)}</bdi></td></tr>`;
  })
  .join("\n")}
</table>`;
      case "note":
        return block.tone === "gift"
          ? `${table("14px 0 0", " border-collapse: separate;")}
<tr><td style="${cell(C.card, C.ink, `padding: 18px; border: 1px dashed ${emailAlpha("primary", 0.55)}; border-radius: 8px; font-size: 15px; ${WRAP}`)}"><p style="margin: 0 0 6px; font-weight: 600; color: ${C.primary}; text-align: start;">${escapeHtml(block.title)}</p><p style="margin: 0; ${display(18, 300)} line-height: 1.45; color: ${C.ink}; text-align: start; white-space: pre-line;"><bdi>${escapeHtml(block.text)}</bdi></p></td></tr>
</table>`
          : `${table("28px 0 0", " border-collapse: separate;")}
<tr><td style="${cell(C["kraft-light"], C.ink, `padding: 16px 18px; border-radius: 8px; font-size: 15px; ${WRAP}`)}"><p style="margin: 0 0 2px; font-weight: 600; text-align: start;">${escapeHtml(block.title)}</p><p style="margin: 0; text-align: start; white-space: pre-line;"><bdi>${escapeHtml(block.text)}</bdi></p></td></tr>
</table>`;
    }
  };

  // The board's kraft tag (`.tagk`, 18px under the lead, whose paragraph already leaves 16px): its
  // punched hole is a small round span, since an email cannot draw `::before`.
  const tagHtml = tag
    ? `<table role="presentation" dir="${dir}" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate; margin: 2px 0 0;">
<tr><td style="${cell(C.kraft, C.pomegranate, "padding: 6px 12px; padding-inline-start: 8px; border-radius: 6px; border-start-start-radius: 3px; border-end-start-radius: 3px; font-size: 14px; font-weight: 500; white-space: nowrap;")}"><span style="display: inline-block; width: 6px; height: 6px; margin-inline-end: 8px; border-radius: 50%; background-color: ${C.pomegranate}; vertical-align: middle;"></span>${escapeHtml(tag.label)} <b style="${display(15, 400)}"><bdi dir="ltr">${escapeHtml(tag.value)}</bdi></b></td></tr>
</table>`
    : "";

  const buttonHtml = button
    ? `<table role="presentation" dir="${dir}" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate; margin: 24px 0 0;">
<tr><td bgcolor="${C.pomegranate}" style="${cell(C.pomegranate, C.paper, "border-radius: 8px;")}"><a href="${escapeHtml(button.url)}" style="display: inline-block; padding: 0 28px; font-family: ${fonts.body}; font-size: 16px; font-weight: 500; line-height: 52px; color: ${C.paper}; text-decoration: none; border-radius: 8px;">${escapeHtml(button.label)}</a></td></tr>
</table>
<p style="margin: 10px 0 0; font-size: 13px; color: ${C["muted-foreground"]}; text-align: start;">${escapeHtml(linkFallback)}<br><a href="${escapeHtml(button.url)}" dir="ltr" style="color: ${C.primary}; ${WRAP}">${escapeHtml(button.url)}</a></p>`
    : "";

  const html = `<!doctype html>
<html lang="${locale}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(subject)}</title>
<style>
:root { color-scheme: light; }
@media (max-width: 520px) {
  .email-gutter { padding: 12px 0 24px !important; }
  .email-card { border-radius: 0 !important; }
  .email-body { padding: 28px 20px 26px !important; }
  .email-h1 { font-size: 28px !important; }
  .email-row-l, .email-row-v { display: block !important; width: auto !important; }
  .email-row-l { padding-bottom: 0 !important; border-bottom: 0 !important; }
}
</style>
</head>
<body style="margin: 0; padding: 0; background-color: ${C["email-page"]}; color: ${C.ink};">
<div style="display: none; max-height: 0; overflow: hidden; mso-hide: all;">${escapeHtml(preheader)}</div>
${table("0")}
<tr><td class="email-gutter" style="${cell(C["email-page"], C.ink, "padding: 28px 16px 40px;")}">
<!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table class="email-card" role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate; width: 100%; max-width: 600px; margin: 0 auto; border-radius: 8px; overflow: hidden;">
<tr><td bgcolor="${C.pomegranate}" style="${cell(C.pomegranate, C.paper, "padding: 30px 24px 26px; text-align: center;")}">
<img src="${escapeHtml(emailLogoUrl(base))}" width="${EMAIL_LOGO_SIZE.width}" height="${EMAIL_LOGO_SIZE.height}" alt="" style="display: block; margin: 0 auto; border: 0; width: ${EMAIL_LOGO_SIZE.width}px; height: ${EMAIL_LOGO_SIZE.height}px;">
<p style="margin: 12px 0 0; font-family: ${emailFonts("en").heading}; font-size: 26px; font-weight: 400; line-height: 1.2; color: ${C.paper}; text-align: center;">${logoWords
    .map(({ lang, word }) => `<span lang="${lang}" dir="${getDirection(lang)}" style="font-family: ${emailFonts(lang).heading};">${escapeHtml(word)}</span>`)
    .join("&nbsp; ")}</p>
<p style="margin: 6px 0 0; font-family: ${fonts.body}; font-size: 12px; font-weight: 500; color: ${C.gold}; text-align: center;">${escapeHtml(site("common.logoSub"))}</p>
</td></tr>
<tr><td height="6" style="${cell(C.mullion, C.paper, "height: 6px; font-size: 0; line-height: 0;")}">&nbsp;</td></tr>
<tr><td class="email-body" style="${cell(C.card, C.ink, "padding: 36px 32px 32px; font-size: 16px; line-height: 1.6;")}">
${greeting ? paragraph(greeting, " margin: 0;") : ""}
<h1 class="email-h1" style="margin: 10px 0 14px; ${display(32, 300)} line-height: 1.2; color: ${C.ink}; text-align: start;">${accentHtml(heading, ACCENT)}</h1>
${lead.map((block, index) => blockHtml(block, index, true)).join("\n")}
${tagHtml}
${buttonHtml}
${rest.map((block, index) => blockHtml(block, index + lead.length, false)).join("\n")}
${afterButton.map((value) => paragraph(value, " margin-top: 16px;")).join("\n")}
${paragraph(signOff, " margin: 30px 0 0;")}
</td></tr>
<tr><td style="${cell(C["email-foot"], C["muted-foreground"], "padding: 26px 24px 30px; font-size: 13px; line-height: 1.6; text-align: center;")}">
<img src="${escapeHtml(emailLogoUrl(base, EMAIL_FOOT_LOGO_PATH))}" width="${EMAIL_FOOT_LOGO_SIZE.width}" height="${EMAIL_FOOT_LOGO_SIZE.height}" alt="" style="display: block; margin: 0 auto; border: 0; width: ${EMAIL_FOOT_LOGO_SIZE.width}px; height: ${EMAIL_FOOT_LOGO_SIZE.height}px;">
<p style="margin: 10px 0 8px; ${display(19, 300)} line-height: 1.4; color: ${C.ink}; text-align: center;">${accentHtml(tagline, `font-style: normal; color: ${C.primary};`)}</p>
<p style="margin: 0 0 8px; text-align: center;"><a href="${escapeHtml(homeUrl)}" style="color: ${C.primary};">${escapeHtml(visitStore)}</a> &middot; <a href="${escapeHtml(contactUrl)}" style="color: ${C.primary};">${escapeHtml(contactUs)}</a></p>
<p style="margin: 0; text-align: center; ${WRAP}">${escapeHtml(reason)}</p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;

  const text = [
    ...(greeting ? [greeting] : []),
    stripAccent(heading),
    ...lead.map(blockText),
    ...(tag ? [`${tag.label} ${tag.value}`] : []),
    ...(button ? [`${button.label}: ${button.url}`] : []),
    ...rest.map(blockText),
    ...afterButton,
    signOff,
    "--",
    storeName,
    `${visitStore}: ${homeUrl}`,
    `${contactUs}: ${contactUrl}`,
    reason,
  ].join("\n\n");

  // `links` holds the action link only, as the auth emails always have (e2e tests follow links[0]).
  return { subject, html, text, links: button ? [button.url] : [] };
}
