import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Page } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArchMark } from "../src/components/brand/arch-mark";
import { COLOR_TOKENS } from "../src/lib/design-tokens";
import {
  EMAIL_FOOT_LOGO_PATH,
  EMAIL_FOOT_LOGO_SIZE,
  EMAIL_LOGO_PATH,
  EMAIL_LOGO_SIZE,
} from "../src/lib/email/email-theme";

/**
 * Draws the arch marks the emails show (specs/014-order-emails research R6; 024 T055): the site's
 * open `ArchMark` in gold on the pomegranate band (`public/email/logo-mark.png`) and in rose on the
 * blush footer (`logo-mark-foot.png`), each at twice its display size. Dev only: run
 * `npm run email:logo` when the mark changes and commit the PNGs. The mark has no text, so one
 * image serves both languages.
 */

function token(name: string): string {
  const found = COLOR_TOKENS.find((candidate) => candidate.name === name);
  if (!found) throw new Error(`Missing design token ${name}`);
  return found.value;
}

async function drawMark(
  page: Page,
  { path, size, background, color }: { path: string; size: { width: number; height: number }; background: string; color: string },
): Promise<void> {
  const svg = renderToStaticMarkup(createElement(ArchMark, { height: 90 }));
  await page.setViewportSize({ width: size.width + 40, height: size.height + 40 });
  await page.setContent(`<!doctype html><html><head><style>
    html, body { margin: 0; background: ${background}; }
    #mark { width: ${size.width}px; height: ${size.height}px; color: ${color}; }
    #mark svg { width: 100%; height: 100%; display: block; }
  </style></head><body><div id="mark">${svg}</div></body></html>`);
  const output = join(process.cwd(), "public", path);
  await mkdir(join(output, ".."), { recursive: true });
  await page.locator("#mark").screenshot({ path: output });
  console.info(`Wrote ${output} (${size.width * 2} x ${size.height * 2})`);
}

async function main(): Promise<void> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ deviceScaleFactor: 2 });
    await drawMark(page, { path: EMAIL_LOGO_PATH, size: EMAIL_LOGO_SIZE, background: token("pomegranate"), color: token("gold") });
    await drawMark(page, { path: EMAIL_FOOT_LOGO_PATH, size: EMAIL_FOOT_LOGO_SIZE, background: token("email-foot"), color: token("primary") });
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
