import { expect, test } from "@playwright/test";
import { OCCASION_SEEDS } from "../../prisma/seed-data/occasions";
import { expectNoSeriousA11yIssues } from "./helpers/axe";
import { nameOf } from "./helpers/cart";
import { sidewaysScroll } from "./helpers/checkout";

// specs/005-shop-discovery US4 (real home page content), FR-030 to FR-033,
// on the page as rebuilt by specs/025-home-and-story (FR-010 to FR-018) and given its garden, shelf
// and movement by specs/030-home-depth-motion.

// The studio shelf (specs/030-home-depth-motion FR-030 to FR-036): what stands in each place, in
// order, while every sample product is in stock. Featured products come first, then the shop's order.
const SHELF = [
  ["coral-garden-rose", "flame-tulip", "ranunculus-stems"],
  ["tulip-carnival", "sunset-tulips"],
  ["zebra-haworthia-pot", "evergreen-desk-plant", "crimson-bloom-basket"],
  ["vintage-rose-garden", "blush-rose-posy"],
] as const;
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
        "home-shelf",
        "home-steps",
        "home-note",
      ]);

      await expect(main.locator('[data-slot="shelf-tag"]')).toHaveCount(4);
      for (const [index, [first]] of SHELF.entries()) {
        await expect(main.locator('[data-slot="shelf-tag"]').nth(index)).toHaveAttribute(
          "href",
          `/${locale}/products/${first}`,
        );
      }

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
    await page.locator('[data-slot="home-shelf"]').getByRole("link", { name: "See all products" }).click();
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

  test("a shelf tag opens its product, which has the same name and price", async ({ page }) => {
    for (const [locale, index] of [["en", 0], ["ar", 3]] as const) {
      await page.goto(`/${locale}`);
      const tag = page.locator('[data-slot="shelf-tag"]').nth(index);
      const [name, price] = await tag.locator(".shelf-tag-words > span").allTextContents();
      expect((await tag.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await tag.click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/products/${SHELF[index][0]}$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
      await expect(page.getByRole("main")).toContainText(price);
    }
  });

  test("the shelf goes round by keyboard, also with motion off", async ({ page }) => {
    await page.goto("/en");
    const place = page.locator('[data-slot="shelf-place"]').first();
    await place.locator('[data-slot="shelf-flower"]').focus();
    for (const slug of [...SHELF[0].slice(1), SHELF[0][0]]) {
      await page.keyboard.press("Enter");
      await expect(place.locator('[data-slot="shelf-tag"]')).toHaveAttribute("href", `/en/products/${slug}`);
      await expect(place.getByRole("status")).toHaveText(`${nameOf(slug)} is on the shelf now`);
      await expect(place.locator(".shelf-layer")).toHaveCount(1);
    }
  });

  test("quick taps leave one flower with its own tag, and the shelf keeps its height", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "no-preference", viewport: { width: 390, height: 844 }, hasTouch: true });
    const page = await context.newPage();
    await page.goto("/en");
    const place = page.locator('[data-slot="shelf-place"]').first();
    const flower = place.locator('[data-slot="shelf-flower"]');
    await flower.scrollIntoViewIfNeeded();
    const height = (await place.boundingBox())!.height;
    for (let taps = 0; taps < 10; taps += 1) await flower.tap();
    const slug = SHELF[0][10 % SHELF[0].length];
    await expect(place.locator('[data-slot="shelf-tag"]')).toHaveAttribute("href", `/en/products/${slug}`);
    await expect(place.locator('[data-slot="shelf-tag"]')).toContainText(nameOf(slug));
    await expect(place.locator(".shelf-layer")).toHaveCount(1);
    expect((await place.boundingBox())!.height).toBe(height);
    await context.close();
  });

  test("the shelf's flowers sway once when they are seen, then rest", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "no-preference" });
    const page = await context.newPage();
    await page.goto("/en");
    const sway = page.locator('[data-slot="shelf-place"] .shelf-sway[data-sway]').first();
    const state = () => sway.evaluate((flower) => flower.getAnimations()[0]?.playState ?? "rested");
    // It waits until it is seen.
    expect(await state()).toBe("paused");
    await sway.scrollIntoViewIfNeeded();
    await expect.poll(state).toBe("running");
    await expect.poll(state).toBe("rested");
    // Nothing on the page runs for ever, or by itself for more than 5 seconds.
    const longest = await page.evaluate(() =>
      Math.max(
        0,
        ...document
          .getAnimations()
          .filter((animation) => animation instanceof CSSAnimation && animation.animationName.startsWith("sway-"))
          .map((animation) => Number(animation.effect!.getComputedTiming().endTime)),
      ),
    );
    expect(longest).toBeLessThan(5000);
    await context.close();
  });

  for (const locale of ["en", "ar"] as const) {
    test(`on desktop the moments pass without an end as the page scrolls, and by hand (${locale})`, async ({ browser }) => {
      const context = await browser.newContext({
        reducedMotion: "no-preference",
        viewport: { width: 1440, height: 900 },
      });
      const page = await context.newPage();
      await page.goto(`/${locale}`);
      const row = page.locator('[data-slot="moments-row"]');
      await expect(row).toHaveCSS("overflow-x", "hidden");
      const photos = row.locator("li");
      await expect(photos).toHaveCount(5);
      const start = await row.evaluate((element) => element.getBoundingClientRect().top + window.scrollY - 700);
      // How far the row has come, and its length: it goes round when it gets there.
      const sign = locale === "ar" ? 1 : -1;
      const come = async () =>
        sign * (await row.locator(".moments-track").evaluate((track) => new DOMMatrix(getComputedStyle(track).transform).e));
      const length = await row.locator(".moments-track").evaluate((track) => (track as HTMLElement).offsetWidth);
      const rested = () => expect(row).not.toHaveAttribute("data-moving", "", { timeout: 10_000 });
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), start);
      await rested();
      await page.mouse.move(700, 450);
      const shifts = [await come()];
      for (let turn = 0; turn < 7; turn += 1) {
        const before = await page.evaluate(() => window.scrollY);
        await page.mouse.wheel(0, 100);
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before + 100);
        await page.waitForTimeout(60);
        shifts.push(await come());
      }
      // It glides on once the page rests, and stops by itself.
      await rested();
      shifts.push(await come());
      expect(shifts).toEqual([...shifts].sort((a, b) => a - b));
      expect(shifts.at(-1)! - shifts[0]).toBeGreaterThan(400);
      expect(shifts.at(-1)! - shifts.at(-2)!).toBeGreaterThan(100);
      // Going up moves it the other way.
      await page.mouse.wheel(0, -100);
      await expect.poll(come).toBeLessThan(shifts.at(-1)! - 20);
      await rested();

      // By hand: it follows the mouse, and stays where it is held before it is let go.
      const box = (await row.boundingBox())!;
      const held = await come();
      await page.mouse.move(700, box.y + 100);
      await page.mouse.down();
      await page.mouse.move(700 + sign * 200, box.y + 100, { steps: 5 });
      await page.waitForTimeout(200);
      await page.mouse.up();
      await rested();
      expect(await come()).toBeCloseTo(held + 200, 0);
      // The arrow keys take it past its end, where the first photo comes round again.
      await row.focus();
      let last = await come();
      let wentRound = false;
      for (let press = 0; press < Math.ceil(length / (1440 * 0.3)) + 1; press += 1) {
        await page.keyboard.press(locale === "ar" ? "ArrowLeft" : "ArrowRight");
        await expect(row).toHaveAttribute("data-moving", "");
        await rested();
        const now = await come();
        if (now < last) wentRound = true;
        last = now;
        await expect
          .poll(() => photos.evaluateAll((all) => all.filter((photo) => {
            const { left, right } = photo.getBoundingClientRect();
            return right > 0 && left < window.innerWidth;
          }).length))
          .toBeGreaterThanOrEqual(3);
      }
      expect(wentRound).toBe(true);
      await context.close();
    });

    test(`on a phone the moments move only by hand (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${locale}`);
      const row = page.locator('[data-slot="moments-row"]');
      await row.scrollIntoViewIfNeeded();
      await expect(row).toHaveCSS("overflow-x", "auto");
      await expect(row.locator("li").first()).toBeInViewport({ ratio: 0.5 });
      await page.mouse.wheel(0, 150);
      await page.waitForTimeout(200);
      expect(await row.evaluate((element) => element.scrollLeft)).toBe(0);
      await row.evaluate((element, sign) => element.scrollTo({ left: sign * element.scrollWidth }), locale === "ar" ? -1 : 1);
      await expect(row.locator("li").last()).toBeInViewport({ ratio: 0.5 });
      // The arrow keys move it too.
      const end = await row.evaluate((element) => Math.abs(element.scrollLeft));
      await row.focus();
      await page.keyboard.press(locale === "ar" ? "ArrowRight" : "ArrowLeft");
      await expect.poll(() => row.evaluate((element) => Math.abs(element.scrollLeft))).toBeLessThan(end);
    });
  }

  test("a touch phone swipes the moments itself, without an end, and no label covers another", async ({ browser }) => {
    for (const locale of ["en", "ar"] as const) {
      const context = await browser.newContext({
        reducedMotion: "no-preference",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.goto(`/${locale}`);
      const row = page.locator('[data-slot="moments-row"]');
      await row.scrollIntoViewIfNeeded();
      await expect(row).toHaveAttribute("data-swipes", "");
      await expect(row).toHaveCSS("overflow-x", "auto");
      for (const way of [1, -1]) {
        // Two rows on, in steps of half a screen.
        for (let step = 0; step < 15; step += 1) {
          await row.evaluate((element, by) => element.scrollBy({ left: by, behavior: "instant" }), way * 195);
          const seen = () =>
            row.evaluate((element) => {
              const boxes = (selector: string) =>
                [...element.querySelectorAll(selector)].map((item) => item.getBoundingClientRect()).sort((a, b) => a.left - b.left);
              const labels = boxes(".moment-label");
              return {
                photos: boxes(".moment").filter(({ left, right }) => right > 0 && left < window.innerWidth).length,
                smallestGap: Math.min(...labels.slice(1).map((label, index) => label.left - labels[index].right)),
              };
            });
          await expect.poll(async () => (await seen()).photos, `${locale}, step ${step}`).toBeGreaterThan(0);
          expect((await seen()).smallestGap, `${locale}, step ${step}`).toBeGreaterThanOrEqual(12);
        }
      }
      await context.close();
    }
  });

  test("without JavaScript every moment, shelf tag and step is there", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/en");
    const row = page.locator('[data-slot="moments-row"]');
    await expect(row.getByRole("img")).toHaveCount(5);
    await expect(page.locator('[data-slot="shelf-flower"]')).toHaveCount(0);
    const tags = page.locator('[data-slot="shelf-tag"]');
    await expect(tags).toHaveCount(4);
    await tags.nth(1).click();
    await expect(page).toHaveURL(new RegExp(`/en/products/${SHELF[1][0]}$`));
    await context.close();
  });

  test("no sideways scrolling anywhere on the page", async ({ page }) => {
    for (const locale of ["en", "ar"] as const) {
      for (const width of [320, 1024, 1920]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${locale}`);
        for (const slot of ["home-gallery", "home-shelf", "home-steps", "site-footer"]) {
          await page.locator(`[data-slot="${slot}"]`).scrollIntoViewIfNeeded();
          expect(await sidewaysScroll(page), `${locale} at ${width}px, ${slot}`).toBeLessThanOrEqual(0);
        }
      }
    }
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
    // How far through the held section the page is: 0 at its start, 1 at its end. Its foot, where the
    // footer's curve rises (030 FR-042), comes after the hold.
    const scrollTo = (part: number) =>
      note.evaluate((section, at) => {
        const top = section.getBoundingClientRect().top + window.scrollY;
        const held = section.getBoundingClientRect().height - parseFloat(getComputedStyle(section).paddingBottom);
        window.scrollTo({ top: top + (held - window.innerHeight) * at, behavior: "instant" });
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
