import { expect, test, type Page } from "@playwright/test";
import { expectNoSeriousA11yIssues } from "./helpers/axe";
import { ALL_SLUGS, cardSlugs, expectedSlugs } from "./helpers/shop";

// specs/005-shop-discovery US3 (shop filters), FR-016 to FR-029. Since 026 the shop and every
// category keep their filters in the sheet, at every width.

const PHONE = { width: 390, height: 844 };
const CARDS = '[data-slot="shop-results"] [data-slot="product-card-link"]';

/** Opens the filter sheet. */
async function openFilters(page: Page) {
  await page.getByRole("button", { name: "Filters" }).click();
  const sheet = page.getByRole("dialog", { name: "Filters" });
  await expect(sheet).toBeVisible();
  return sheet;
}

/** Applies the choices with the sheet's button, and waits for the sheet to finish closing. */
async function showProducts(page: Page) {
  await page.locator('[data-slot="filters-show"]').click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

async function expectShows(page: Page, slugs: readonly string[]) {
  await expect(page.locator(CARDS)).toHaveCount(slugs.length);
  expect(await cardSlugs(page)).toEqual(slugs);
}

test.describe("shop filters on desktop (US3)", () => {
  test("showing the products of a color updates the address and grid without a full reload", async ({ page }) => {
    await page.goto("/en/shop/bouquets");
    const sheet = await openFilters(page);
    await sheet.getByLabel("Pink").check();
    let loads = 0;
    page.on("load", () => {
      loads += 1;
    });
    const expected = expectedSlugs("color=pink", "bouquets");
    // The page's own link prefetches come first, as they do for a person choosing filters.
    await page.waitForLoadState("networkidle");
    // Timed in the page, from the click to the grid changing, so test overhead doesn't count.
    await page.evaluate(({ cards, total }) => {
      const state = window as unknown as { clickedAt?: number; updatedAt?: number };
      document.addEventListener("click", () => (state.clickedAt ??= performance.now()), true);
      new MutationObserver(() => {
        if (document.querySelectorAll(cards).length !== total) state.updatedAt ??= performance.now();
      }).observe(document.body, { childList: true, subtree: true });
    }, { cards: CARDS, total: expectedSlugs("", "bouquets").length });
    await showProducts(page);
    await expect(page.locator(CARDS)).toHaveCount(expected.length);
    const elapsed = await page.evaluate(() => {
      const state = window as unknown as { clickedAt?: number; updatedAt?: number };
      return (state.updatedAt ?? Infinity) - (state.clickedAt ?? 0);
    });
    // SC-004: results within a second of a change (about 0.45 s end to end when run alone); the 1.5 s limit leaves
    // headroom for parallel workers sharing the machine.
    expect(elapsed).toBeLessThan(1_500);
    await expect(page).toHaveURL(/\/en\/shop\/bouquets\?color=pink$/);
    expect(await cardSlugs(page)).toEqual(expected);
    expect(loads).toBe(0);
    await expect((await openFilters(page)).getByLabel("Pink")).toBeChecked();
  });

  test("hand-written combinations", async ({ page }) => {
    await page.goto("/en/shop?color=green");
    await expectShows(page, ["zebra-haworthia-pot", "evergreen-desk-plant", "blooming-pincushion-cactus"]);
    await page.goto("/en/shop?occasion=sympathy");
    await expectShows(page, ["blush-rose-posy"]);
    await page.goto("/en/shop?min=50&max=70");
    await expectShows(page, ["tulip-carnival", "blush-rose-posy", "sunset-tulips", "crimson-bloom-basket"]);
    await page.goto("/en/shop?color=red&color=green");
    await expectShows(page, [
      "tulip-carnival",
      "zebra-haworthia-pot",
      "evergreen-desk-plant",
      "crimson-bloom-basket",
      "blooming-pincushion-cactus",
    ]);
  });

  for (const search of [
    "occasion=thank-you&occasion=sympathy",
    "color=orange&color=white",
    "occasion=new-home&color=pink",
    "color=purple&max=60",
    "min=58&max=58",
    "min=90&max=20",
    "q=rose&color=pink&min=60",
  ]) {
    test(`matches the computed products for ?${search}`, async ({ page }) => {
      await page.goto(`/en/shop?${search}`);
      await expectShows(page, expectedSlugs(search));
    });
  }

  test("an invalid price is reported while the other filters still apply", async ({ page }) => {
    await page.goto("/en/shop/plants?color=green&min=abc");
    await expectShows(page, expectedSlugs("color=green", "plants"));
    const sheet = await openFilters(page);
    await expect(sheet.locator('[data-slot="price-error"]')).toHaveText(
      "Use whole amounts only, such as 40. That value was ignored.",
    );
    await expect(sheet.getByLabel("Lowest")).toHaveAttribute("aria-invalid", "true");
  });

  test("Arabic-Indic digits are accepted", async ({ page }) => {
    await page.goto("/ar/shop?min=" + encodeURIComponent("٥٠") + "&max=" + encodeURIComponent("٧٠"));
    await expectShows(page, expectedSlugs("min=50&max=70"));
  });

  test("unknown values in the address are ignored", async ({ page }) => {
    const response = await page.goto("/en/shop?color=teal&occasion=birthday&foo=bar");
    expect(response?.status()).toBe(200);
    await expectShows(page, ALL_SLUGS);
  });

  test("typing a price applies on Enter", async ({ page }) => {
    await page.goto("/en/shop/single-flowers");
    const highest = (await openFilters(page)).getByLabel("Highest");
    await highest.fill("10");
    await highest.press("Enter");
    await expect(page).toHaveURL(/\/en\/shop\/single-flowers\?max=10$/);
    await expectShows(page, expectedSlugs("max=10", "single-flowers"));
  });

  test("category links keep the other filters", async ({ page }) => {
    await page.goto("/en/shop?color=pink");
    await page.getByRole("navigation", { name: "Product categories" }).getByRole("link", { name: "Plants" }).click();
    await expect(page).toHaveURL(/\/en\/shop\/plants\?color=pink$/);
    await expectShows(page, expectedSlugs("color=pink", "plants"));
  });

  test("chips remove one value; Clear all keeps the category", async ({ page }) => {
    await page.goto("/en/shop/bouquets?color=pink&occasion=sympathy");
    await expectShows(page, expectedSlugs("color=pink&occasion=sympathy", "bouquets"));
    await page.getByRole("link", { name: "Remove Pink" }).click();
    await expect(page).toHaveURL(/\/en\/shop\/bouquets\?occasion=sympathy$/);
    await page.locator('[data-slot="filters-clear"]').click();
    await expect(page).toHaveURL(/\/en\/shop\/bouquets$/);
    await expectShows(page, expectedSlugs("", "bouquets"));
  });

  test("Back and Forward restore earlier filters", async ({ page }) => {
    await page.goto("/en/shop/bouquets");
    await (await openFilters(page)).getByLabel("Pink").check();
    await showProducts(page);
    await expect(page).toHaveURL(/color=pink$/);
    await (await openFilters(page)).getByLabel("Sympathy").check();
    await showProducts(page);
    await expect(page).toHaveURL(/color=pink&occasion=sympathy|occasion=sympathy&color=pink/);
    await page.goBack();
    await expect(page).toHaveURL(/\/en\/shop\/bouquets\?color=pink$/);
    await expectShows(page, expectedSlugs("color=pink", "bouquets"));
    const sheet = await openFilters(page);
    await expect(sheet.getByLabel("Sympathy")).not.toBeChecked();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await page.goForward();
    await expectShows(page, expectedSlugs("color=pink&occasion=sympathy", "bouquets"));
  });

  test("filtered pages are not indexed and point to the plain path", async ({ page }) => {
    await page.goto("/en/shop/plants?color=green");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /follow/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/shop\/plants$/);
  });

  test("each tab's number is what the tab shows with the filter on (026 FR-012)", async ({ page }) => {
    await page.goto("/en/shop?color=pink");
    const tabs = page.getByRole("navigation", { name: "Product categories" }).getByRole("link");
    for (const [index, slug] of [null, "bouquets", "single-flowers", "plants", "gift-boxes"].entries()) {
      await expect(tabs.nth(index).locator('[data-slot="tab-count"]')).toHaveText(
        String(expectedSlugs("color=pink", slug).length),
      );
    }
  });

  for (const [locale, open] of [["en", "Filters"], ["ar", "التصفية"]] as const) {
    test(`every tab has the same button; the sheet stands at the start side (026 FR-013) (${locale})`, async ({ page }) => {
      for (const path of ["/shop", "/shop/plants"]) {
        await page.goto(`/${locale}${path}`);
        await page.getByRole("button", { name: open }).click();
        const box = (await page.getByRole("dialog").boundingBox())!;
        expect(Math.round(locale === "en" ? box.x : box.x + box.width), path).toBe(locale === "en" ? 0 : 1280);
      }
    });
  }

  test("choices in the sheet apply only on Show (026 FR-015)", async ({ page }) => {
    await page.goto("/en/shop");
    const sheet = await openFilters(page);
    await sheet.getByLabel("Green").check();
    await expect(page).toHaveURL(/\/en\/shop$/);
    await showProducts(page);
    await expect(page).toHaveURL(/\/en\/shop\?color=green$/);
    await expectShows(page, expectedSlugs("color=green"));
  });

  test("the sheet's Clear all empties the choices without applying them", async ({ page }) => {
    await page.goto("/en/shop?color=green");
    await page.getByRole("button", { name: "Filters" }).click();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await sheet.getByRole("button", { name: "Clear all" }).click();
    await expect(sheet.getByLabel("Green")).not.toBeChecked();
    await expect(sheet.locator('[data-slot="filters-show"]')).toHaveText(`Show ${ALL_SLUGS.length} products`);
    await expect(page).toHaveURL(/color=green$/);
    await sheet.locator('[data-slot="filters-show"]').click();
    await expect(page).toHaveURL(/\/en\/shop$/);
  });

  for (const path of ["/en/shop?color=pink&min=20", "/ar/shop?occasion=thank-you&max=80", "/en/shop/bouquets?color=pink"]) {
    test(`${path} has no serious accessibility issues`, async ({ page }) => {
      await page.goto(path);
      await expectNoSeriousA11yIssues(page);
    });
  }
});

test.describe("shop filters on phones (US3)", () => {
  test.use({ viewport: PHONE });

  test("the sheet keeps a draft until Show N products", async ({ page }) => {
    await page.goto("/en/shop");
    const trigger = page.getByRole("button", { name: "Filters" });
    await trigger.click();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await expect(sheet).toBeVisible();
    await sheet.getByLabel("Sympathy").check();
    // The page behind it doesn't change.
    await expect(page).toHaveURL(/\/en\/shop$/);
    await expect(page.locator(CARDS)).toHaveCount(ALL_SLUGS.length);
    const show = sheet.locator('[data-slot="filters-show"]');
    await expect(show).toHaveText("Show 1 product");
    await sheet.getByLabel("Green").check();
    // Sympathy (blush-rose-posy only) and green (the plants) share nothing.
    expect(expectedSlugs("occasion=sympathy&color=green")).toEqual([]);
    await expect(show).toHaveText("No products to show");
    await sheet.getByLabel("Green").uncheck();
    await show.click();
    await expect(page).toHaveURL(/\/en\/shop\?occasion=sympathy$/);
    await expectShows(page, ["blush-rose-posy"]);
    await expect(trigger).toContainText("1");
  });

  test("Escape and the overlay discard the draft and return focus", async ({ page }) => {
    await page.goto("/en/shop");
    const trigger = page.getByRole("button", { name: "Filters" });
    await trigger.click();
    await page.getByRole("dialog").getByLabel("Pink").check();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(page).toHaveURL(/\/en\/shop$/);

    await trigger.click();
    await expect(page.getByRole("dialog").getByLabel("Pink")).not.toBeChecked();
    await page.mouse.click(10, 20);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL(/\/en\/shop$/);
  });

  for (const locale of ["en", "ar"] as const) {
    test(`the open sheet has no serious accessibility issues (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}/shop`);
      await page.locator('[data-slot="filter-sheet"] button').first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expectNoSeriousA11yIssues(page);
    });
  }
});

test.describe("shop filters without JavaScript (FR-026)", () => {
  test.use({ javaScriptEnabled: false });

  test("desktop: the form applies with its Apply button", async ({ page }) => {
    await page.goto("/en/shop/plants");
    const panel = page.locator('[data-slot="filter-sheet"]');
    await panel.locator("summary").click();
    await panel.getByLabel("Green").check();
    await panel.getByLabel("Highest").fill("20");
    await panel.getByRole("button", { name: "Apply filters" }).click();
    await expect(page).toHaveURL(/color=green/);
    await expectShows(page, expectedSlugs("color=green&max=20", "plants"));
  });

  test("phones: the Filters disclosure shows the form inline", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/en/shop");
    const panel = page.locator('[data-slot="filter-sheet"]');
    await panel.locator("summary").click();
    await panel.getByLabel("Sympathy").check();
    await panel.getByRole("button", { name: "Apply filters" }).click();
    await expect(page).toHaveURL(/occasion=sympathy/);
    await expectShows(page, ["blush-rose-posy"]);
  });
});
