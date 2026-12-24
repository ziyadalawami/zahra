import { expect, test } from "@playwright/test";
import { OCCASION_SEEDS } from "../../prisma/seed-data/occasions";
import { PRODUCT_SEEDS } from "../../prisma/seed-data/products";
import { expectNoSeriousA11yIssues } from "./helpers/axe";
import { cardSlugs } from "./helpers/shop";

// specs/005-shop-discovery US4 (real home page content), FR-030 to FR-033,
// on the page as rebuilt by specs/025-home-and-story (FR-010 to FR-018).

const FEATURED = [...PRODUCT_SEEDS]
  .filter((product) => product.featured)
  .sort((a, b) => a.position - b.position)
  .slice(0, 4)
  .map((product) => product.slug);
const OCCASIONS = [...OCCASION_SEEDS].sort((a, b) => a.position - b.position);

test.describe("home page (US4)", () => {
  for (const locale of ["en", "ar"] as const) {
    test(`the sections come in the board's order (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}`);
      const main = page.locator("main");
      const occasions = main.locator('[data-slot="home-occasions"]');
      const order = await main
        .locator("section[data-slot]")
        .evaluateAll((sections) => sections.map((section) => section.getAttribute("data-slot")));
      expect(order).toEqual([
        "home-hero",
        "home-gallery",
        "home-occasions",
        "home-featured",
        "home-steps",
        "home-note",
      ]);

      expect(FEATURED.length).toBeGreaterThan(0);
      expect(await cardSlugs(page)).toEqual(FEATURED);

      const tiles = occasions.locator('[data-slot="occasion-tile"]');
      // The home page shows the first four; the overview link leads to the rest.
      await expect(tiles).toHaveCount(4);
      for (const [index, occasion] of OCCASIONS.slice(0, 4).entries()) {
        await expect(tiles.nth(index)).toHaveAttribute("href", `/${locale}/occasions/${occasion.slug}`);
      }
    });
  }

  test("the view-all links go to the shop and the occasions", async ({ page }) => {
    await page.goto("/en");
    await page.locator('[data-slot="home-featured"]').getByRole("link", { name: "See all products" }).click();
    await expect(page).toHaveURL(/\/en\/shop$/);
    await page.goto("/en");
    await page.locator('[data-slot="home-occasions"]').getByRole("link", { name: "See all occasions" }).click();
    await expect(page).toHaveURL(/\/en\/occasions$/);
  });

  test("an occasion tile opens its page", async ({ page }) => {
    await page.goto("/ar");
    await page.locator('[data-slot="home-occasions"] [data-slot="occasion-tile"]').first().click();
    await expect(page).toHaveURL(new RegExp(`/ar/occasions/${OCCASIONS[0].slug}$`));
  });

  for (const locale of ["en", "ar"] as const) {
    test(`on a phone, tapping a name or swiping keeps the occasion in step (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${locale}`);
      const strip = page.locator('[data-slot="occasion-strip"]');
      const names = strip.getByRole("group").getByRole("button");
      const photos = strip.locator("li");
      const row = strip.locator("ul");
      const texts = strip.locator('[data-slot="occasion-text"]');
      const dots = strip.locator('[data-slot="occasion-dots"] > span');
      await expect(names).toHaveCount(4);
      await strip.scrollIntoViewIfNeeded();

      async function expectCurrent(index: number) {
        await expect(names.nth(index)).toHaveAttribute("aria-pressed", "true");
        await expect(strip.locator('[aria-pressed="true"]')).toHaveCount(1);
        await expect(names.nth(index)).toBeInViewport({ ratio: 0.99 });
        await expect(texts.nth(index)).toBeVisible();
        await expect(texts.filter({ visible: true })).toHaveCount(1);
        await expect(dots.nth(index)).toHaveAttribute("data-current", "");
        await expect(photos.nth(index)).toBeInViewport({ ratio: 0.99 });
        await expect(strip.locator("a.occasion-strip-shop")).toHaveAttribute(
          "href",
          `/${locale}/occasions/${OCCASIONS[index].slug}`,
        );
      }

      await expectCurrent(0);
      await names.nth(2).click();
      await expectCurrent(2);
      // A swipe is a scroll of the row; Arabic rows scroll to negative offsets.
      const sign = locale === "ar" ? -1 : 1;
      await page.waitForTimeout(400);
      await row.evaluate((element, x) => element.scrollTo({ left: x }), sign * 312);
      await expectCurrent(1);
      await names.nth(3).click();
      await expectCurrent(3);
      await strip.locator("a.occasion-strip-shop").click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/occasions/${OCCASIONS[3].slug}$`));
    });
  }

  test("without JavaScript every occasion on a phone is named, described and one tap away", async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto("/en");
    const strip = page.locator('[data-slot="occasion-strip"]');
    await expect(strip.getByRole("button")).toHaveCount(0);
    for (const [index, occasion] of OCCASIONS.slice(0, 4).entries()) {
      await expect(strip.locator('[data-slot="occasion-text"]').nth(index)).toContainText(occasion.nameEn);
      await expect(strip.locator('[data-slot="occasion-text"]').nth(index)).toBeVisible();
      await expect(strip.locator("li a").nth(index)).toHaveAttribute("href", `/en/occasions/${occasion.slug}`);
    }
    await context.close();
  });

  test("a pick is one keyboard stop, moves its dot when swiped, and opens its product", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");
    const pick = page.locator('[data-slot="home-featured"] [data-slot="product-card"]').first();
    await expect(pick.locator('a:not([tabindex="-1"])')).toHaveCount(1);
    const dots = pick.locator('[data-slot="pick-dots"] > span');
    await expect(dots.first()).toHaveAttribute("data-current", "");
    await pick.scrollIntoViewIfNeeded();
    await pick
      .locator('[data-slot="pick-photos"]')
      .evaluate((element) => element.scrollTo({ left: element.scrollWidth }));
    await expect(dots.nth(1)).toHaveAttribute("data-current", "");
    await pick.locator('[data-slot="pick-photos"]').click();
    await expect(page).toHaveURL(new RegExp(`/en/products/${FEATURED[0]}$`));
  });

  test("the gift card's button goes to the shop", async ({ page }) => {
    await page.goto("/en");
    const note = page.locator('[data-slot="home-note"]');
    await expect(note.locator('[data-slot="gift-envelope"]')).toHaveAttribute("aria-hidden", "true");
    await note.getByRole("link", { name: "Choose a bouquet" }).click();
    await expect(page).toHaveURL(/\/en\/shop$/);
  });

  test("the gift card holds still while the scroll opens it, and closes again on the way back", async ({ browser }) => {
    const context = await browser.newContext({
      reducedMotion: "no-preference",
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    await page.goto("/en");
    const note = page.locator('[data-slot="home-note"]');
    // How far through the held section the page is: 0 at its start, 1 at its end.
    const scrollTo = (part: number) =>
      note.evaluate((section, at) => {
        const top = section.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + (section.getBoundingClientRect().height - window.innerHeight) * at, behavior: "instant" });
      }, part);
    const cardLift = () =>
      note.locator(".envelope-card").evaluate((card) => new DOMMatrix(getComputedStyle(card).transform).f);
    const buttonTop = async () => (await note.getByRole("link").boundingBox())!.y;

    // Still closed before it is reached, too.
    await scrollTo(-0.5);
    await expect.poll(cardLift).toBe(0);
    await scrollTo(0);
    await expect.poll(cardLift).toBe(0);
    const held = await buttonTop();
    await scrollTo(1);
    await expect.poll(cardLift).toBeLessThan(-100);
    expect(Math.abs((await buttonTop()) - held)).toBeLessThanOrEqual(1);
    await scrollTo(0);
    await expect.poll(cardLift).toBe(0);
    await context.close();
  });

  test("the hero never mentions birthdays (constitution VII)", async ({ page }) => {
    for (const locale of ["en", "ar"]) {
      await page.goto(`/${locale}`);
      const text = await page.locator('[data-slot="home-hero"]').textContent();
      expect(text ?? "").not.toMatch(/birthday|ميلاد/i);
    }
  });

  for (const locale of ["en", "ar"]) {
    test(`/${locale} has no serious accessibility issues`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await expectNoSeriousA11yIssues(page);
    });
  }
});
