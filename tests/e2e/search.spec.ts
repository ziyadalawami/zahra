import { expect, test, type Page } from "@playwright/test";
import { expectNoSeriousA11yIssues } from "./helpers/axe";
import { waitForHydration } from "./helpers/checkout";
import { ALL_SLUGS, cardSlugs, expectedSlugs } from "./helpers/shop";

// specs/005-shop-discovery US2 (search by name), FR-010 to FR-015, FR-025, FR-026, FR-029, and the panel of
// specs/026-shop-and-product US3 (FR-029 to FR-033).

const PHONE = { width: 390, height: 844 };

function headerSearch(page: Page) {
  return page.getByRole("banner").getByRole("searchbox", { name: /Search products|ابحث في المنتجات/ });
}

/** The header search is a round icon that opens the search row at every width (024 clarification 3). */
async function openHeaderSearch(page: Page) {
  await page.locator('[data-slot="search-toggle"] summary').click();
  await expect(headerSearch(page)).toBeVisible();
  return headerSearch(page);
}

async function expectResults(page: Page, search: string) {
  const expected = expectedSlugs(search);
  await expect(page.locator('[data-slot="shop-results"] [data-slot="product-card-link"]')).toHaveCount(
    expected.length,
  );
  expect(await cardSlugs(page)).toEqual(expected);
}

test.describe("search (US2)", () => {
  test("the header search on a desktop opens the shop with matching products", async ({ page }) => {
    await page.goto("/en/about");
    const field = await openHeaderSearch(page);
    await field.fill("tulip");
    await field.press("Enter");
    await expect(page).toHaveURL(/\/en\/shop\?q=tulip$/);
    await expectResults(page, "q=tulip");
    expect(await cardSlugs(page)).toEqual(["tulip-carnival", "flame-tulip", "sunset-tulips"]);
    await expect(page.locator('[data-slot="result-count"]')).toHaveText("3 products match");
    await expect(page.getByRole("link", { name: "Remove Search: tulip" })).toBeVisible();
    // The field keeps the query on the shop (the row itself closes once the results show).
    await expect(page.locator("#header-search-panel")).toHaveValue("tulip");
  });

  test("a search from a category page covers every category", async ({ page }) => {
    await page.goto("/en/shop/plants");
    const field = await openHeaderSearch(page);
    await field.fill("rose");
    await field.press("Enter");
    await expect(page).toHaveURL(/\/en\/shop\?q=rose$/);
    await expectResults(page, "q=rose");
  });

  test("Arabic search and its spelling variants", async ({ page }) => {
    await page.goto("/ar/shop?q=" + encodeURIComponent("توليب"));
    await expectResults(page, "q=توليب");
    expect(await cardSlugs(page)).toHaveLength(3);

    await page.goto("/ar/shop?q=" + encodeURIComponent("تُوليب"));
    await expectResults(page, "q=تُوليب");
    expect(await cardSlugs(page)).toHaveLength(3);

    await page.goto("/ar/shop?q=" + encodeURIComponent("التوليب"));
    await expectResults(page, "q=التوليب");
    expect(await cardSlugs(page)).toEqual(["tulip-carnival"]);
  });

  test("an Arabic query on the English shop finds the English card", async ({ page }) => {
    await page.goto("/en/shop?q=" + encodeURIComponent("كرنفال"));
    expect(await cardSlugs(page)).toEqual(["tulip-carnival"]);
    await expect(page.locator('[data-slot="product-card-link"]').first()).toContainText("Tulip Carnival");
  });

  test("case and surrounding spaces are ignored", async ({ page }) => {
    await page.goto("/en/shop?q=" + encodeURIComponent("  TULIP  "));
    expect(await cardSlugs(page)).toEqual(["tulip-carnival", "flame-tulip", "sunset-tulips"]);
  });

  test("no results repeat the query and offer Clear all", async ({ page }) => {
    await page.goto("/en/shop?q=orchid");
    const empty = page.locator('[data-slot="shop-no-results"]');
    await expect(empty).toContainText("orchid");
    await empty.getByRole("link", { name: "Clear all" }).click();
    await expect(page).toHaveURL(/\/en\/shop$/);
    expect(await cardSlugs(page)).toEqual(ALL_SLUGS);
  });

  test("an empty query shows every product", async ({ page }) => {
    await page.goto("/en/shop?q=");
    expect(await cardSlugs(page)).toEqual(ALL_SLUGS);
    await expect(page.locator('[data-slot="active-filters"]')).toHaveCount(0);
  });

  test("long queries and markup are handled as plain text", async ({ page }) => {
    const long = "a".repeat(150);
    const response = await page.goto(`/en/shop?q=${long}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('[data-slot="shop-no-results"]')).toBeVisible();

    let dialogs = 0;
    page.on("dialog", (dialog) => {
      dialogs += 1;
      void dialog.dismiss();
    });
    await page.goto("/en/shop?q=" + encodeURIComponent("<script>alert(1)</script>"));
    await expect(page.locator('[data-slot="shop-no-results"]')).toContainText("<script>alert(1)</script>");
    expect(dialogs).toBe(0);
  });

  test("a copied address reproduces the results, and switching language keeps it", async ({ page }) => {
    await page.goto("/en/shop?q=rose");
    const before = await cardSlugs(page);
    await page.goto(page.url());
    expect(await cardSlugs(page)).toEqual(before);
    await page.getByRole("link", { name: "Switch to Arabic" }).first().click();
    await expect(page).toHaveURL(/\/ar\/shop\?q=rose$/);
    expect(await cardSlugs(page)).toEqual(before);
  });

  test("searched pages are not indexed and point to the plain shop", async ({ page }) => {
    await page.goto("/en/shop?q=rose");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/shop$/);
  });

  test("the phone search icon opens a search row", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/en");
    await page.locator('[data-slot="search-toggle"] summary').click();
    const field = page.locator("#header-search-panel");
    await expect(field).toBeFocused();
    await field.fill("tulip");
    await field.press("Enter");
    await expect(page).toHaveURL(/\/en\/shop\?q=tulip$/);
    expect(await cardSlugs(page)).toHaveLength(3);
  });

  test("the phone search row closes when its results arrive, on a new page, and on Escape", async ({ page }) => {
    await page.setViewportSize(PHONE);
    const toggle = page.locator('[data-slot="search-toggle"]');
    const field = page.locator("#header-search-panel");
    await page.goto("/en/shop");
    await toggle.locator("summary").click();
    await field.fill("tulip");
    await field.press("Enter");
    await expect(page).toHaveURL(/\/en\/shop\?q=tulip$/);
    await expect(toggle).not.toHaveAttribute("open");

    await toggle.locator("summary").click();
    await expect(field).toBeFocused();
    // The panel covers the page, so a new page comes from a link inside it (026).
    await page.locator('[data-slot="search-occasions"]').getByRole("link").first().click();
    await expect(page).toHaveURL(/\/en\/occasions\//);
    await expect(toggle).not.toHaveAttribute("open");

    await toggle.locator("summary").click();
    await expect(field).toBeFocused();
    await field.press("Escape");
    await expect(toggle).not.toHaveAttribute("open");
    await expect(toggle.locator("summary")).toBeFocused();
  });

  test("opening the phone search closes the phone menu, and the panel covers it (026)", async ({ page }) => {
    await page.setViewportSize(PHONE);
    const toggle = page.locator('[data-slot="search-toggle"]');
    const menuButton = page.locator('[data-slot="mobile-menu-button"]');
    await page.goto("/en/shop");
    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");

    await toggle.locator("summary").click();
    await expect(toggle).toHaveAttribute("open");
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#mobile-menu-panel")).toBeHidden();
  });

  for (const path of ["/en/shop?q=tulip", "/ar/shop?q=" + encodeURIComponent("توليب")]) {
    test(`${decodeURIComponent(path)} has no serious accessibility issues`, async ({ page }) => {
      await page.goto(path);
      await expectNoSeriousA11yIssues(page);
    });
  }
});

test.describe("results while typing (026 US3)", () => {
  const results = (page: Page) => page.locator('[data-slot="search-results"]');
  const recent = (page: Page) => page.locator('[data-slot="recent-searches"]');

  async function openAndType(page: Page, path: string, text: string) {
    await page.goto(path);
    await waitForHydration(page);
    const field = await openHeaderSearch(page);
    await expect(field).toBeFocused();
    await field.pressSequentially(text);
    return field;
  }

  async function resultSlugs(page: Page) {
    const hrefs = await results(page)
      .locator('a[href*="/products/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    return hrefs.map((href) => href.split("/").pop());
  }

  for (const [locale, text, marked, seeAll] of [
    ["en", "tul", "Tul", "See all results"],
    ["ar", "توليب", "توليب", "عرض كل النتائج"],
  ] as const) {
    test(`the first matches show in the shop's order with the typed part marked (${locale})`, async ({ page }) => {
      await openAndType(page, `/${locale}/about`, text);
      const expected = expectedSlugs(`q=${text}`);
      await expect(results(page).getByRole("status")).toContainText(String(expected.length));
      expect(await resultSlugs(page)).toEqual(expected.slice(0, 4));
      await expect(results(page).locator("mark").first()).toHaveText(marked);
      await expectNoSeriousA11yIssues(page);
      await results(page).getByRole("link", { name: seeAll }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/shop\\?q=`));
      await expectResults(page, `q=${text}`);
    });
  }

  test("fast typing shows only the last text, even when an earlier answer is slow", async ({ page }) => {
    await page.route("**/api/search?*", async (route) => {
      const q = new URL(route.request().url()).searchParams.get("q");
      if (q === "tulip") await new Promise((resolve) => setTimeout(resolve, 1_500));
      await route.continue().catch(() => undefined);
    });
    const field = await openAndType(page, "/en/about", "tulip");
    await page.waitForRequest((request) => request.url().includes("q=tulip"));
    await field.fill("rose");
    const expected = expectedSlugs("q=rose").slice(0, 4);
    await expect.poll(() => resultSlugs(page)).toEqual(expected);
    // The slow answer never replaces it.
    await page.waitForTimeout(1_800);
    expect(await resultSlugs(page)).toEqual(expected);
  });

  test("no match says so and keeps the occasions; one letter asks nothing", async ({ page }) => {
    const field = await openAndType(page, "/en/about", "orchid");
    await expect(results(page).getByRole("status")).toContainText("orchid");
    await expect(results(page).getByRole("link")).toHaveCount(0);
    await expect(page.locator('[data-slot="search-occasions"]').getByRole("link")).toHaveCount(8);
    await field.fill("o");
    await expect(results(page).getByRole("status")).toHaveText("");
  });

  test("a failed request says so, and Enter still opens the shop", async ({ page }) => {
    await page.route("**/api/search?*", (route) => route.abort());
    const field = await openAndType(page, "/en/about", "tulip");
    await expect(results(page).getByRole("status")).toHaveText(
      "We can't show results here right now. Press Enter to search the shop.",
    );
    await field.press("Enter");
    await expect(page).toHaveURL(/\/en\/shop\?q=tulip$/);
    await expectResults(page, "q=tulip");
  });

  test("recent searches are saved, newest first, reused and cleared", async ({ page }) => {
    for (const text of ["tulip", "rose"]) {
      const field = await openAndType(page, "/en/about", text);
      await field.press("Enter");
      await expect(page).toHaveURL(new RegExp(`q=${text}$`));
    }
    await page.goto("/en/about");
    await waitForHydration(page);
    await openHeaderSearch(page);
    await expect(recent(page).getByRole("link")).toHaveText(["rose", "tulip"]);
    await recent(page).getByRole("link", { name: "tulip" }).click();
    await expect(page).toHaveURL(/\/en\/shop\?q=tulip$/);

    await page.goto("/en/about");
    await waitForHydration(page);
    const field = await openHeaderSearch(page);
    await expect(recent(page).getByRole("link")).toHaveText(["tulip", "rose"]);
    await recent(page).getByRole("button", { name: "Clear" }).click();
    await expect(recent(page)).toHaveCount(0);
    await expect(field).toBeFocused();
  });

  test("the keyboard alone reaches a product, and pressing outside closes the desktop card", async ({ page }) => {
    await openAndType(page, "/en/about", "tulip");
    await expect(results(page).getByRole("link").first()).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(results(page).getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/en\/products\/tulip-carnival$/);

    const toggle = page.locator('[data-slot="search-toggle"]');
    await openHeaderSearch(page);
    await page.mouse.click(20, 600);
    await expect(toggle).not.toHaveAttribute("open");
  });

  test("on a phone nothing behind the panel scrolls or takes focus, and the offline notice stays above", async ({
    page,
    context,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/en/shop");
    await waitForHydration(page);
    await context.setOffline(true);
    const notice = page.locator('[data-slot="offline-notice"]');
    await expect(notice).toBeVisible();
    await openHeaderSearch(page);
    const panel = page.locator('[data-slot="search-panel"]');
    await expect
      .poll(async () => {
        const [above, below] = [await notice.boundingBox(), await panel.boundingBox()];
        return above && below ? Math.abs(above.y + above.height - below.y) : 99;
      })
      .toBeLessThanOrEqual(2);
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    for (let press = 0; press < 16; press += 1) {
      await page.keyboard.press("Tab");
      const outside = await page.evaluate(() => {
        const active = document.activeElement;
        return Boolean(
          active && active !== document.body && !active.closest('[data-slot="search-toggle"], [data-slot="offline-notice"], nextjs-portal'),
        );
      });
      expect(outside, `after ${press + 1} tabs`).toBe(false);
    }
    await context.setOffline(false);
  });

  test("the search address refuses bad input", async ({ request }) => {
    for (const query of ["locale=en&q=a", "locale=fr&q=tulip", "q=tulip", "locale=en", `locale=en&q=${"a".repeat(150)}`]) {
      expect((await request.get(`/api/search?${query}`)).status(), query).toBe(400);
    }
    expect((await request.post("/api/search?locale=en&q=tulip")).status()).toBe(405);
  });
});

test.describe("search without JavaScript (FR-026)", () => {
  test.use({ javaScriptEnabled: false });

  test("the desktop search row opens and submits as a normal form", async ({ page }) => {
    await page.goto("/en");
    const field = await openHeaderSearch(page);
    await field.fill("tulip");
    await field.press("Enter");
    await expect(page).toHaveURL(/\/en\/shop\?q=tulip$/);
    expect(await cardSlugs(page)).toEqual(["tulip-carnival", "flame-tulip", "sunset-tulips"]);
  });

  test("the panel's occasion links work", async ({ page }) => {
    await page.goto("/en/about");
    await openHeaderSearch(page);
    await page.locator('[data-slot="search-occasions"]').getByRole("link").first().click();
    await expect(page).toHaveURL(/\/en\/occasions\/[a-z-]+$/);
  });

  test("the phone toggle opens and its form submits", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/ar");
    await page.locator('[data-slot="search-toggle"] summary').click();
    const field = page.locator("#header-search-panel");
    await field.fill("توليب");
    await field.press("Enter");
    await expect(page).toHaveURL(/\/ar\/shop\?q=/);
    expect(await cardSlugs(page)).toHaveLength(3);
  });
});
