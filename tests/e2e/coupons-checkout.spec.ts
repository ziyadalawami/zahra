import { expectNoSeriousA11yIssues } from "./helpers/axe";
import { formatPrice, priceOf } from "./helpers/cart";
import { CONTINUE, PLACE_ORDER, continueToReview, customerWithCart, field, fillCheckoutDetails, placeOrder, waitForHydration, sidewaysScroll } from "./helpers/checkout";
import {
  applyCode,
  couponError,
  couponInput,
  couponOrders,
  createCoupon,
  discountRow,
  removeCode,
  updateCoupon,
} from "./helpers/coupons";
import { waitForEmail } from "./helpers/outbox";
import { chooseCard } from "./helpers/payments";
import { expect, test } from "./helpers/users";

// specs/018-discount-coupons US1 (FR-007–FR-011, FR-016, FR-017, SC-001, SC-002). Fresh accounts
// and their own codes; the delivery fee is 0 as reset by global setup.

test.describe.configure({ timeout: 120_000 });

const SLUG = "blush-rose-posy";
const SUBTOTAL = priceOf(SLUG) * 2;

async function onReview(page: Parameters<typeof customerWithCart>[0], locale: "en" | "ar" = "en") {
  const account = await customerWithCart(page, [[SLUG, 2]], locale);
  await page.goto(`/${locale}/checkout`);
  await fillCheckoutDetails(page);
  await continueToReview(page, locale);
  return account;
}

const total = (page: Parameters<typeof customerWithCart>[0]) => page.locator('[data-slot="checkout-total"]');

test("a percentage code typed loosely applies, survives editing the details, and is replaced and removed", async ({
  page,
}) => {
  const fifteen = await createCoupon({ percent: 15 });
  const fixed = await createCoupon({ kind: "FIXED_AMOUNT", amountMinor: 1000 });
  await onReview(page);
  await waitForHydration(page);

  // Spaces and lower case are forgiven (FR-008).
  await applyCode(page, `  ${fifteen.code.toLowerCase()} `);
  await expect(page).toHaveURL(/coupon=applied/);
  const discount = Math.floor((SUBTOTAL * 15) / 100);
  await expect(discountRow(page)).toContainText(fifteen.code);
  await expect(discountRow(page)).toContainText(formatPrice(discount));
  await expect(total(page)).toHaveText(formatPrice(SUBTOTAL - discount));
  await expect(page.locator('[data-slot="coupon-applied"]')).toContainText(fifteen.code);
  await expectNoSeriousA11yIssues(page);

  // Back to the details and forward again: the code is kept (research R5).
  await page.goto("/en/checkout");
  await continueToReview(page);
  await expect(discountRow(page)).toContainText(fifteen.code);

  // A new code replaces the current one (FR-011): on the first step, where the field stays
  // (specs/027-cart-and-checkout FR-027).
  await expect(couponInput(page)).toHaveCount(0);
  await page.goto("/en/checkout");
  await waitForHydration(page);
  await applyCode(page, fixed.code);
  await expect(page.locator('[data-slot="coupon-notice"]')).toBeVisible();
  await expect(discountRow(page)).toHaveCount(1);
  await expect(discountRow(page)).toContainText(fixed.code);
  await expect(total(page)).toHaveText(formatPrice(SUBTOTAL - 1000));
  await continueToReview(page);
  await expect(total(page)).toHaveText(formatPrice(SUBTOTAL - 1000));

  await removeCode(page);
  await expect(discountRow(page)).toHaveCount(0);
  await expect(total(page)).toHaveText(formatPrice(SUBTOTAL));
  await expect(couponInput(page)).toHaveValue("");
});

test("a cash order keeps the discount on its page, in My orders and in the email", async ({ page }) => {
  const coupon = await createCoupon({ percent: 20 });
  const account = await onReview(page);
  await applyCode(page, coupon.code);
  const discount = Math.floor((SUBTOTAL * 20) / 100);
  await expect(total(page)).toHaveText(formatPrice(SUBTOTAL - discount));

  const started = Date.now();
  const orderNumber = await placeOrder(page);
  await expect(page.locator('[data-slot="charges-discount"]')).toContainText(formatPrice(discount));
  await expect(page.locator('[data-slot="order-total"]')).toHaveText(formatPrice(SUBTOTAL - discount));

  await page.goto("/en/orders");
  // The code is on the order's own page only (028 FR-017).
  await expect(page.locator('[data-slot="order-card"]')).toHaveCount(1);
  await expect(page.locator('[data-slot="order-list"]')).not.toContainText(coupon.code);
  await page.goto(`/en/orders/${orderNumber}`);
  await expect(page.locator('[data-slot="charges-discount-row"]')).toContainText(coupon.code);

  const email = await waitForEmail(account.email, "orderConfirmation", { after: started, orderNumber });
  expect(email.text).toContain(coupon.code);
  expect(email.text).toContain(formatPrice(discount));

  const [row] = await couponOrders(coupon.code);
  expect(row).toMatchObject({ discount_minor: discount, subtotal_minor: SUBTOTAL, total_minor: SUBTOTAL - discount });
});

test("a fixed amount is capped at the subtotal, and the card page asks for the discounted total", async ({ page }) => {
  const coupon = await createCoupon({ kind: "FIXED_AMOUNT", amountMinor: 3000 });
  await onReview(page);
  await applyCode(page, coupon.code);
  await expect(total(page)).toHaveText(formatPrice(SUBTOTAL - 3000));

  await chooseCard(page);
  await page.locator(PLACE_ORDER).click();
  await expect(page).toHaveURL(/\/payments\/test-gateway\//);
  await expect(page.locator('[data-slot="test-gateway-amount"]')).toHaveText(formatPrice(SUBTOTAL - 3000));
});

test("a 100% coupon leaves nothing to pay: no card, and the order is placed by cash", async ({ page }) => {
  const coupon = await createCoupon({ percent: 100 });
  await onReview(page);
  await applyCode(page, coupon.code);
  await expect(total(page)).toHaveText(formatPrice(0));

  const form = page.locator('[data-slot="place-order"]');
  await expect(form.locator('input[name="paymentMethod"][value="CARD"]')).toHaveCount(0);
  await expect(form.locator('[data-slot="payment-card-unavailable"]')).toContainText("nothing to pay");
  await expect(form.locator('[data-slot="payment-test-mode"]')).toHaveCount(0);
  await expect(form.locator('[data-slot="cod-confirm"]')).toContainText("nothing is due on delivery");

  await placeOrder(page);
  await expect(page.locator('[data-slot="order-total"]')).toHaveText(formatPrice(0));
  await expect(page.locator('[data-slot="order-payment"]')).toContainText("Nothing to pay on delivery");
});

test("the code applies on the Arabic page, with the code kept left to right", async ({ page }) => {
  const coupon = await createCoupon({ percent: 10 });
  await onReview(page, "ar");
  await applyCode(page, coupon.code);
  const discount = Math.floor(SUBTOTAL / 10);
  await expect(discountRow(page)).toContainText(coupon.code);
  await expect(discountRow(page)).toContainText(formatPrice(discount, "ar"));
  await expect(discountRow(page).locator('bdi[dir="ltr"]')).toHaveText(coupon.code);
  await expectNoSeriousA11yIssues(page);
});

test("the review page with a coupon fits a phone screen in both languages (T051)", async ({ page }) => {
  const coupon = await createCoupon({ percent: 10 });
  await page.setViewportSize({ width: 375, height: 800 });
  await onReview(page, "ar");
  await applyCode(page, coupon.code);
  for (const locale of ["ar", "en"] as const) {
    await page.goto(`/${locale}/checkout/review`);
    await expect(discountRow(page)).toContainText(coupon.code);
    expect(await sidewaysScroll(page), locale).toBeLessThanOrEqual(0);
  }
});

test.describe("the coupon on the first step (specs/027-cart-and-checkout FR-022, FR-023)", () => {
  test("applies, refuses and removes without losing typed text, before any details are saved", async ({ page }) => {
    const coupon = await createCoupon({ percent: 10 });
    const account = await customerWithCart(page, [[SLUG, 2]]);
    await page.goto("/en/checkout");
    await waitForHydration(page);
    // Ticked, then unticked: an answer doesn't tick it again.
    await page.getByLabel("I'm the recipient").check();
    await page.getByLabel("I'm the recipient").uncheck();
    await field(page, "recipientName").fill("Typed Name");
    await field(page, "giftMessage").fill("Typed gift");

    await applyCode(page, "NOT-A-REAL-CODE");
    await expect(couponError(page)).toContainText("isn't valid");
    await expect(couponInput(page)).toBeFocused();
    await expect(couponInput(page)).toHaveValue("NOT-A-REAL-CODE");
    await expect(field(page, "recipientName")).toHaveValue("Typed Name");

    // Enter in the coupon field applies; it never continues.
    await couponInput(page).fill(coupon.code);
    await couponInput(page).press("Enter");
    await expect(discountRow(page)).toContainText(coupon.code);
    await expect(total(page)).toHaveText(formatPrice(SUBTOTAL - Math.floor(SUBTOTAL / 10)));
    await expect(page.locator('[data-slot="coupon-applied"] p')).toBeFocused();
    await expect(page).toHaveURL(/\/en\/checkout$/);
    await expect(field(page, "recipientName")).toHaveValue("Typed Name");
    await expect(field(page, "giftMessage")).toHaveValue("Typed gift");
    await expect(page.getByLabel("I'm the recipient")).not.toBeChecked();

    await removeCode(page);
    await expect(total(page)).toHaveText(formatPrice(SUBTOTAL));
    await expect(field(page, "recipientName")).toHaveValue("Typed Name");

    // Applied again, then carried to the review step and the order, with one total everywhere.
    await applyCode(page, coupon.code);
    await expect(discountRow(page)).toContainText(coupon.code);
    await fillCheckoutDetails(page);
    // Enter in a text field continues.
    await field(page, "recipientName").press("Enter");
    await expect(page).toHaveURL(/\/en\/checkout\/review$/);
    const expected = formatPrice(SUBTOTAL - Math.floor(SUBTOTAL / 10));
    await expect(total(page)).toHaveText(expected);
    const started = Date.now();
    const orderNumber = await placeOrder(page);
    await expect(page.locator('[data-slot="order-total"]')).toHaveText(expected);
    const email = await waitForEmail(account.email, "orderConfirmation", { after: started, orderNumber });
    expect(email.text).toContain(expected);
  });

  test("a code that stops working before Continue keeps the details and says so", async ({ page }) => {
    const coupon = await createCoupon({ percent: 10 });
    await customerWithCart(page, [[SLUG, 2]]);
    await page.goto("/en/checkout");
    await fillCheckoutDetails(page);
    await applyCode(page, coupon.code);
    await expect(discountRow(page)).toContainText(coupon.code);
    await updateCoupon(coupon.id, { enabled: false });
    await page.locator(CONTINUE).click();
    await expect(page.locator('[data-slot="coupon-not-added"]')).toContainText("We saved your details");
    await expect(page).toHaveURL(/\/en\/checkout$/);
    await expect(total(page)).toHaveText(formatPrice(SUBTOTAL));
    await continueToReview(page);
    await expect(discountRow(page)).toHaveCount(0);
  });

  test("wrong codes on both steps count together (018 FR-013)", async ({ page }) => {
    await onReview(page);
    await waitForHydration(page);
    const tryWrong = async (code: string) => {
      await applyCode(page, code);
      await expect(couponInput(page)).toHaveValue(code);
      await expect(couponError(page)).toBeVisible();
    };
    for (let i = 0; i < 5; i += 1) await tryWrong(`WRONG-REVIEW-${i}`);
    await page.goto("/en/checkout");
    await waitForHydration(page);
    for (let i = 0; i < 5; i += 1) await tryWrong(`WRONG-DETAILS-${i}`);
    await applyCode(page, "WRONG-LAST");
    await expect(couponError(page)).toContainText(/minute/);
  });

  test("works without JavaScript and keeps what was typed", async ({ page, browser, baseURL }) => {
    const coupon = await createCoupon({ percent: 10 });
    await customerWithCart(page, [[SLUG, 2]]);
    const context = await browser.newContext({ baseURL, storageState: await page.context().storageState(), javaScriptEnabled: false });
    const noJs = await context.newPage();
    await noJs.goto("/en/checkout");
    await field(noJs, "recipientName").fill("Typed Name");
    await couponInput(noJs).fill(coupon.code);
    await noJs.locator('[data-slot="coupon-apply"]').click();
    await expect(discountRow(noJs)).toContainText(coupon.code);
    await expect(field(noJs, "recipientName")).toHaveValue("Typed Name");
    await fillCheckoutDetails(noJs);
    await continueToReview(noJs);
    await expect(discountRow(noJs)).toContainText(coupon.code);
    await context.close();
  });
});
