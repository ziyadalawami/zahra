import { addDays } from "../../src/lib/checkout/delivery-date";
import {
  comfortableDate,
  continueToReview,
  currentWindow,
  customerWithCart,
  fillCheckoutDetails,
  findOrders,
  sidewaysScroll,
  submitPlaceOrder,
  waitForHydration,
} from "./helpers/checkout";
import { expect, sql, test } from "./helpers/users";

// specs/007-checkout US3: the delivery date picker (FR-010–FR-012, FR-011a, research R2, R3).

// Each test signs up, verifies, logs in and fills a cart before checking out.
test.describe.configure({ timeout: 90_000 });

test("the open calendar allows only the delivery window and works with the keyboard", async ({ page }) => {
  await customerWithCart(page, [["sunset-tulips", 1]]);
  await page.goto("/en/checkout");
  await waitForHydration(page);
  const window = currentWindow();

  const hint = page.locator('[data-slot="delivery-date-hint"]');
  // Same-day is open while any slot is still bookable today (012 FR-003b).
  const sameDayOpen = window.earliest === window.today;
  await expect(hint).toContainText(sameDayOpen ? "for delivery today" : "The earliest date is tomorrow");

  // It stands open on the page (specs/027-cart-and-checkout FR-020).
  const calendar = page.locator('[data-slot="delivery-calendar"]');
  await expect(calendar).toBeVisible();

  const before = addDays(window.earliest, -1);
  if (before.slice(0, 7) === window.earliest.slice(0, 7)) {
    await expect(calendar.locator(`[data-day="${before}"]`)).toHaveAttribute("data-disabled", "true");
  }
  await expect(calendar.locator(`[data-day="${window.earliest}"]`)).not.toHaveAttribute("data-disabled", "true");

  // Arrow keys move between days, Enter chooses one.
  await calendar.locator(`[data-day="${window.earliest}"] button`).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(calendar.locator(`[data-day="${addDays(window.earliest, 1)}"] button`)).toBeFocused();
  await expect(page.locator('input[type="hidden"][name="deliveryDate"]')).toHaveValue(addDays(window.earliest, 1));
});

test("the calendar is Arabic and right to left, with Western digits", async ({ page }) => {
  await customerWithCart(page, [["sunset-tulips", 1]], "ar");
  await page.goto("/ar/checkout");
  await waitForHydration(page);
  const calendar = page.locator('[data-slot="delivery-calendar"]');
  await expect(calendar.locator("[dir='rtl']").first()).toBeAttached();
  const text = (await calendar.innerText()) ?? "";
  expect(text).toMatch(/[؀-ۿ]/);
  expect(text).not.toMatch(/[٠-٩]/);
  expect(text).toMatch(/\d/);

  // Right to left, the next day is on the left.
  const { earliest } = currentWindow();
  await calendar.locator(`[data-day="${earliest}"] button`).focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(page.locator('input[type="hidden"][name="deliveryDate"]')).toHaveValue(addDays(earliest, 1));
});

for (const locale of ["en", "ar"] as const) {
  test(`days are at least 44px and nothing scrolls sideways at any width (${locale}, specs/027 FR-020)`, async ({ page }) => {
    await customerWithCart(page, [["sunset-tulips", 1]], locale);
    await page.goto(`/${locale}/checkout`);
    await waitForHydration(page);
    for (const width of [320, 820, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      const box = (await page.locator('[data-slot="delivery-calendar"] [data-day] button').first().boundingBox())!;
      expect(box.height, `${width}`).toBeGreaterThanOrEqual(44);
      expect(box.width, `${width}`).toBeGreaterThanOrEqual(44);
      expect(await sidewaysScroll(page), `${width}`).toBeLessThanOrEqual(0);
    }
  });
}

test("a draft whose date has passed cannot be placed", async ({ page }) => {
  const account = await customerWithCart(page, [["sunset-tulips", 1]]);
  await page.goto("/en/checkout");
  await fillCheckoutDetails(page, { deliveryDate: comfortableDate() });
  await continueToReview(page);

  await sql(
    "update checkout_drafts set delivery_date = $2::date where user_id = (select id from users where email = $1)",
    [account.email.toLowerCase(), addDays(currentWindow().today, -1)],
  );
  // Placing from the summary that was already open is refused by the server.
  await submitPlaceOrder(page);
  await expect(page.locator('[data-slot="place-order-error"]')).toContainText("no longer available");
  await expect(page.locator('[data-slot="place-order-error"]').getByRole("link", { name: "Choose a new date" })).toBeVisible();

  // A fresh summary shows the notice and only the "Edit details" link.
  await page.reload();
  await expect(page.locator('[data-slot="date-unavailable"]')).toContainText("no longer available");
  await expect(page.getByRole("link", { name: "Edit details" })).toBeVisible();
  await expect(page.locator('[data-slot="place-order"]')).toHaveCount(0);
  expect(await findOrders(account.email)).toHaveLength(0);
});
