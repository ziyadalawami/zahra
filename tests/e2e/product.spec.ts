import { waitForHydration } from "./helpers/checkout";
import type { Page } from "@playwright/test";
import { CATEGORY_SEEDS } from "../../prisma/seed-data/categories";
import { PRODUCT_SEEDS } from "../../prisma/seed-data/products";
import { expect, test } from "./helpers/users";

// specs/004-product-catalog US2 (product page) and US3 (flower info).

const CARD = '[data-slot="product-card-link"]';
const PHOTO = '[data-slot="product-gallery-photo"]';
const TOAST = '[data-slot="cart-toast"]';

function seed(slug: string) {
  const product = PRODUCT_SEEDS.find((item) => item.slug === slug);
  if (!product) {
    throw new Error(`No seed product ${slug}`);
  }
  return product;
}

const PRODUCT = seed("tulip-carnival");
const CATEGORY = CATEGORY_SEEDS.find((category) => category.slug === PRODUCT.categorySlug)!;

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test.describe("product page (US2)", () => {
  test("a shop card opens its product, with the same price", async ({ page }) => {
    await page.goto("/en/shop");
    const card = page.locator(CARD, { hasText: PRODUCT.nameEn });
    const price = await card.locator('[data-slot="price"]').innerText();
    await card.click();
    await expect(page).toHaveURL(new RegExp(`/en/products/${PRODUCT.slug}$`));

    const main = page.getByRole("main");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(PRODUCT.nameEn);
    await expect(main.locator('[data-slot="product-info"] [data-slot="price"]')).toHaveText(price);
    for (const paragraph of PRODUCT.descriptionEn.split("\n\n")) {
      await expect(main.getByText(paragraph, { exact: true })).toBeVisible();
    }
    await expect(page.getByRole("banner").getByRole("link", { name: "Shop" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("thumbnails change the large photo by click and by keyboard", async ({ page }) => {
    await page.goto(`/en/products/${PRODUCT.slug}`);
    const gallery = page.getByRole("group", { name: "Product photos" });
    // Thumbnails are links to each slide (specs/010-product-extras research R4).
    const thumbnails = gallery.locator('[data-slot="product-gallery-thumbnail"]');
    await expect(thumbnails).toHaveCount(PRODUCT.images.length);
    const current = gallery.locator('figure[data-current="true"] ' + PHOTO);
    await waitForHydration(page);
    await expect(current).toHaveAttribute("alt", PRODUCT.images[0].altEn);
    await expect(thumbnails.first()).toHaveAttribute("aria-current", "true");

    await gallery.getByRole("link", { name: "Show photo 2 of 2" }).click();
    await expect(current).toHaveAttribute("alt", PRODUCT.images[1].altEn);
    await expect(thumbnails.nth(1)).toHaveAttribute("aria-current", "true");
    await expect(thumbnails.first()).not.toHaveAttribute("aria-current", "true");
    await expect(gallery.getByRole("status")).toHaveText("Photo 2 of 2");

    await thumbnails.first().focus();
    await page.keyboard.press("Enter");
    await expect(current).toHaveAttribute("alt", PRODUCT.images[0].altEn);
    await page.keyboard.press("Tab");
    await expect(thumbnails.nth(1)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(current).toHaveAttribute("alt", PRODUCT.images[1].altEn);
  });

  test("the category link opens the category", async ({ page }) => {
    await page.goto(`/en/products/${PRODUCT.slug}`);
    const link = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: CATEGORY.nameEn });
    await expect(link).toHaveAttribute("href", `/en/shop/${CATEGORY.slug}`);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/en/shop/${CATEGORY.slug}$`));
  });

  test("Add to cart adds the product and stays on the page (specs/006-shopping-cart US1)", async ({ page }) => {
    await page.goto(`/en/products/${PRODUCT.slug}`);
    await page.getByRole("button", { name: "Add to cart" }).click();
    await expect(page.locator(TOAST)).toContainText(`${PRODUCT.nameEn} added to your cart`);
    await expect(page).toHaveURL(new RegExp(`/en/products/${PRODUCT.slug}$`));
  });

  test("the language switch keeps the product and shows it in Arabic", async ({ page }) => {
    await page.goto(`/en/products/${PRODUCT.slug}`);
    // A click while the switch's Suspense boundary is still hydrating can be dropped.
    await waitForHydration(page);
    await page.getByRole("banner").getByRole("link", { name: "Switch to Arabic" }).click();
    await expect(page).toHaveURL(new RegExp(`/ar/products/${PRODUCT.slug}$`));
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(PRODUCT.nameAr);
    await page.getByRole("button", { name: "أضف إلى السلة" }).click();
    await expect(page.locator(TOAST)).toContainText(`أُضيف ${PRODUCT.nameAr} إلى سلتك`);
  });

  for (const slug of ["nothing", "Bad_Slug"]) {
    test(`/en/products/${slug} is a translated 404`, async ({ page }) => {
      const response = await page.goto(`/en/products/${slug}`);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
    });
  }

  for (const locale of ["en", "ar"]) {
    for (const width of [320, 820, 1024, 1280]) {
      test(`/${locale} product page has no horizontal scroll at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${locale}/products/${PRODUCT.slug}`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expectNoHorizontalScroll(page);
      });
    }
  }

  test("the sections come in the board's order, and the occasions lead to their pages (026 US2)", async ({ page }) => {
    await page.goto(`/en/products/${PRODUCT.slug}`);
    await expect(page.locator("main h2:not([data-slot='product-card'] h2)")).toHaveText([
      "Delivery and payment",
      "For",
      "Flower info",
      "Reviews",
      "You may also like",
    ]);
    await expect(page.locator('[data-slot="no-reviews-link"]')).toHaveText("No reviews yet");
    const occasions = page.locator('[data-slot="product-occasions"]').getByRole("link");
    await expect(occasions).toHaveCount(PRODUCT.occasionSlugs.length);
    await occasions.first().click();
    await expect(page).toHaveURL(/\/en\/occasions\/[a-z-]+$/);
  });

  test("up to four other products close the page, never this one (026 FR-026)", async ({ page }) => {
    for (const product of PRODUCT_SEEDS.slice(0, 5)) {
      await page.goto(`/en/products/${product.slug}`);
      const hrefs = await page
        .locator('[data-slot="related-products"] [data-slot="product-card-link"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
      expect(hrefs.length).toBeGreaterThan(0);
      expect(hrefs.length).toBeLessThanOrEqual(4);
      expect(hrefs).not.toContain(`/en/products/${product.slug}`);
    }
  });

  test("the Arabic page words two hours as Arabic does (026 FR-023)", async ({ page }) => {
    await page.goto(`/ar/products/${PRODUCT.slug}`);
    await expect(page.locator('[data-slot="product-info"]')).toContainText("قبل ساعتين");
  });

  test("the heart saves from the buying row", async ({ page }) => {
    await page.goto(`/en/products/${PRODUCT.slug}`);
    await expect(page.locator('[data-slot="buying-row"] [data-slot="wishlist-heart-button"]')).toBeVisible();
  });

  test("adding works without JavaScript", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`/en/products/${PRODUCT.slug}`);
    await page.getByRole("button", { name: "Add to cart" }).click();
    await expect(page.locator('[data-slot="add-to-cart-status"]')).toContainText(PRODUCT.nameEn);
    await context.close();
  });

  test("has hreflang links and a link preview photo", async ({ page }) => {
    await page.goto(`/en/products/${PRODUCT.slug}`);
    for (const locale of ["en", "ar"]) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${locale}"]`)).toHaveAttribute(
        "href",
        new RegExp(`/${locale}/products/${PRODUCT.slug}$`),
      );
    }
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(image).toMatch(/^https?:\/\//);
    expect(image?.endsWith(PRODUCT.images[0].path)).toBe(true);
    await expect(page).toHaveTitle(`${PRODUCT.nameEn} | Zahra Flowers`);
  });
});

test.describe("flower info (US3)", () => {
  const TEXT = {
    en: {
      title: "Flower info",
      terms: ["Scent", "How long it lasts", "What it says", "Caring for them"],
      scent: { NONE: "No scent", LIGHT: "Light", MEDIUM: "Medium", STRONG: "Strong" },
    },
    ar: {
      title: "معلومات الزهور",
      terms: ["الرائحة", "مدة بقائها", "ماذا تقول", "نصائح العناية"],
      scent: { NONE: "بلا رائحة", LIGHT: "خفيفة", MEDIUM: "متوسطة", STRONG: "قوية" },
    },
  } as const;

  /** One product per category: [slug, English lifespan, Arabic lifespan]. */
  const SAMPLES = [
    ["tulip-carnival", "5–7 days", "من 5 إلى 7 أيام"],
    ["coral-garden-rose", "7 days", "7 أيام"],
    ["zebra-haworthia-pot", "5–10 years", "من 5 إلى 10 سنوات"],
    ["keepsake-flower-box", "6–12 months", "من 6 إلى 12 شهرًا"],
  ] as const;

  for (const [slug, lifespanEn, lifespanAr] of SAMPLES) {
    for (const locale of ["en", "ar"] as const) {
      test(`${slug} shows its four facts in order (${locale})`, async ({ page }) => {
        const product = seed(slug);
        const text = TEXT[locale];
        await page.goto(`/${locale}/products/${slug}`);

        const section = page.locator('[data-slot="flower-info"]');
        await expect(section.getByRole("heading", { level: 2 })).toHaveText(text.title);
        await expect(section.locator("dt")).toHaveText([...text.terms]);

        const values = section.locator("dd");
        await expect(values.nth(0)).toHaveText(text.scent[product.scentLevel]);
        await expect(values.nth(2)).toHaveText(locale === "en" ? product.meaningEn : product.meaningAr);
        await expect(values.nth(3).getByRole("listitem").locator("span:last-child")).toHaveText(
          locale === "en" ? product.careTipsEn : product.careTipsAr,
        );
        await expect(values.nth(1)).toHaveText(locale === "en" ? lifespanEn : lifespanAr);
      });
    }
  }
});
