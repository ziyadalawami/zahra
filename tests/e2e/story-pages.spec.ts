import { expect, test, type Page } from "@playwright/test";
import { expectNoSeriousA11yIssues } from "./helpers/axe";

// specs/025-home-and-story US2 to US4: About, Contact and Privacy as their boards show them.

const PRIVACY_IDS = ["collect", "use", "share", "google", "cookies", "keep"];

function sectionOrder(page: Page) {
  return page
    .locator("main")
    .locator("[data-slot]")
    .evaluateAll((elements) =>
      elements
        .map((element) => element.getAttribute("data-slot") ?? "")
        .filter((slot) => /^(about|contact)-(hero|journey|delivery|close|intro|ways|help)$/.test(slot)),
    );
}

for (const locale of ["en", "ar"] as const) {
  test.describe(`story pages (${locale})`, () => {
    test("About: four sections, the staff's delivery slots and both ways into the shop", async ({ page }) => {
      await page.goto(`/${locale}/about`);
      expect(await sectionOrder(page)).toEqual(["about-hero", "about-journey", "about-delivery", "about-close"]);
      await expect(page.locator('[data-slot="about-journey"] li')).toHaveCount(4);

      // The seeded settings have all three slots on; the roles hold on the phone's blocks too.
      const table = page.getByRole("table");
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 844 });
        await expect(table.getByRole("rowheader")).toHaveCount(3);
        await expect(table.getByRole("cell")).toHaveCount(6);
        await expect(table.getByRole("columnheader")).toHaveCount(3);
      }
      await expect(page.locator('[data-slot="about-delivery"]')).toContainText("60");

      const close = page.locator('[data-slot="about-close"]').getByRole("link");
      await expect(close.nth(0)).toHaveAttribute("href", `/${locale}/shop`);
      await expect(close.nth(1)).toHaveAttribute("href", `/${locale}/occasions`);
    });

    test("Contact: the four ways, then answers that open by keyboard", async ({ page }) => {
      await page.goto(`/${locale}/contact`);
      expect(await sectionOrder(page)).toEqual(["contact-intro", "contact-ways", "contact-help"]);
      const ways = page.locator('[data-slot="contact-ways"]');
      await expect(ways.getByRole("listitem")).toHaveCount(4);
      await expect(ways.locator('a[href="mailto:hello@zahra.example"]')).toBeVisible();
      await expect(ways.locator('a[href^="tel:+"]')).toBeVisible();
      // The email and the number read left to right in Arabic too.
      await expect(ways.locator('bdi[dir="ltr"]')).toHaveCount(2);

      const help = page.locator('[data-slot="contact-help"]');
      await expect(help.locator(`a[href="/${locale}/orders"]`)).toBeVisible();
      const answers = help.locator("details");
      await expect(answers).toHaveCount(5);
      await expect(answers.first().locator("p")).toBeVisible();
      await expect(answers.nth(1).locator("p")).toBeHidden();
      await answers.nth(1).locator("summary").focus();
      await page.keyboard.press("Enter");
      await expect(answers.nth(1).locator("p")).toBeVisible();
    });

    test("Privacy: the notice first, and the contents land below the header", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/${locale}/privacy`);
      const headings = page.getByRole("main").getByRole("heading", { level: 2 });
      await expect(headings).toHaveCount(1 + PRIVACY_IDS.length);
      await expect(page.locator('[data-slot="privacy-demo"]').getByRole("heading")).toHaveCount(1);
      const links = page.locator('[data-slot="privacy-contents"]').getByRole("link");
      await expect(links).toHaveCount(PRIVACY_IDS.length);
      for (const [index, id] of PRIVACY_IDS.slice(0, 3).entries()) {
        await links.nth(index).click();
        const heading = page.locator(`#${id} h2`);
        await expect(heading).toBeInViewport({ ratio: 1 });
        await expect
          .poll(async () => {
            const [headerBox, headingBox] = await Promise.all([
              page.getByRole("banner").boundingBox(),
              heading.boundingBox(),
            ]);
            return headingBox!.y - (headerBox!.y + headerBox!.height);
          })
          .toBeGreaterThanOrEqual(0);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(page.locator('[data-slot="privacy-contents"]')).toBeHidden();
    });

    for (const path of ["about", "contact", "privacy"]) {
      test(`/${path} has no serious accessibility issues and never scrolls sideways`, async ({ page }) => {
        await page.goto(`/${locale}/${path}`);
        await expectNoSeriousA11yIssues(page);
        for (const width of [320, 820, 1024]) {
          await page.setViewportSize({ width, height: 800 });
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
        }
      });
    }
  });
}

test("Contact's answers open without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en/contact");
  const answer = page.locator('[data-slot="contact-help"] details').nth(2);
  await answer.locator("summary").click();
  await expect(answer.locator("p")).toBeVisible();
  await context.close();
});
