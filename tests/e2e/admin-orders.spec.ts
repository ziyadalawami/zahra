import type { Browser, Page } from "@playwright/test";
import { signUpAdminAndLogIn } from "./helpers/admin";
import { expectNoSeriousA11yIssues } from "./helpers/axe";
import {
  continueToReview,
  createOrdersFor,
  customerWithCart,
  DEFAULT_DETAILS,
  fillCheckoutDetails,
  placeOrder,
} from "./helpers/checkout";
import { expect, randomIp, sql, test } from "./helpers/users";

// specs/008-admin-panel US2 (FR-018–FR-022, SC-002, SC-008). Runs in the parallel `chromium`
// project: it never creates or deletes products (a deleted product is simulated by clearing the
// order line's product link).

test.describe.configure({ timeout: 120_000 });

async function adminWindow(browser: Browser, baseURL: string): Promise<Page> {
  const context = await browser.newContext({ baseURL, extraHTTPHeaders: { "X-Forwarded-For": randomIp() } });
  const page = await context.newPage();
  await signUpAdminAndLogIn(page, "Admin Mona");
  return page;
}

async function statusOf(orderNumber: string): Promise<string> {
  const [row] = await sql<{ status: string }>("select status::text as status from orders where order_number = $1", [
    orderNumber,
  ]);
  return row.status;
}

function formatted(orderNumber: string): string {
  return `${orderNumber.slice(0, 4)}-${orderNumber.slice(4)}`;
}

type StatusName = "Pending" | "Preparing" | "Out for delivery" | "Delivered" | "Cancelled";

/** Step 1: choose the status and review it; the confirmation takes focus. */
async function reviewStatus(page: Page, to: StatusName): Promise<void> {
  const form = page.locator('[data-slot="order-status-form"]');
  await form.getByLabel("New status").selectOption({ label: to });
  await form.getByRole("button", { name: "Review change" }).click();
  const confirm = page.locator('[data-slot="order-status-confirm"]');
  await expect(confirm.getByRole("heading", { name: "Change the status?" })).toBeFocused();
}

async function changeStatus(page: Page, to: StatusName): Promise<void> {
  await reviewStatus(page, to);
  await page.locator('[data-slot="order-status-confirm"]').getByRole("button", { name: "Yes, change it" }).click();
}

test("an admin finds an order, sees every detail and marks it delivered (US2-1–US2-5, SC-002)", async ({
  page,
  browser,
  baseURL,
}) => {
  await customerWithCart(page, [["sunset-tulips", 2]]);
  await page.goto("/en/checkout");
  await fillCheckoutDetails(page, { giftMessage: "Happy new home!" });
  await continueToReview(page);
  const orderNumber = await placeOrder(page);

  const admin = await adminWindow(browser, baseURL ?? "");
  await admin.goto("/en/admin/orders");
  await expectNoSeriousA11yIssues(admin);

  // Newest first.
  const rows = admin.locator('table [data-slot="admin-order-row"]');
  const first = await rows.nth(0).getAttribute("data-order-number");
  const second = await rows.nth(1).getAttribute("data-order-number");
  const placed = await sql<{ order_number: string; placed_at: Date }>(
    "select order_number, placed_at from orders where order_number = any($1)",
    [[first, second]],
  );
  const at = (n: string | null) => placed.find((row) => row.order_number === n)?.placed_at.getTime() ?? 0;
  expect(at(first)).toBeGreaterThanOrEqual(at(second));

  // Search in lower case with look-alike letters, then open it.
  const lookAlike = orderNumber.toLowerCase().replace(/1/g, "l").replace(/0/g, "o");
  const filters = admin.locator('[data-slot="order-list-filters"]');
  await filters.getByLabel("Order number").fill(`${lookAlike.slice(0, 4)}-${lookAlike.slice(4)}`);
  await filters.getByRole("button", { name: "Search" }).click();
  await expect(admin.locator('table [data-slot="admin-order-row"]')).toHaveCount(1);
  await admin.locator("table").getByRole("link", { name: formatted(orderNumber) }).click();
  await expect(admin).toHaveURL(new RegExp(`/en/admin/orders/${orderNumber}$`));

  const detail = admin.locator('[data-slot="admin-order-detail"]');
  await expect(detail.locator('[data-slot="order-line"]')).toContainText("Sunset Tulips");
  await expect(detail.locator('[data-slot="order-line"]')).toContainText("Quantity: 2");
  await expect(detail).toContainText(DEFAULT_DETAILS.recipientName);
  // Phones are stored without spaces (007 data-model).
  await expect(detail).toContainText(DEFAULT_DETAILS.recipientPhone.replace(/\s/g, ""));
  await expect(detail).toContainText(DEFAULT_DETAILS.addressNotes);
  await expect(detail).toContainText("Happy new home!");
  await expect(detail).toContainText("Cash on delivery");
  await expect(detail.locator('section[aria-labelledby="admin-order-customer"]')).toContainText("Sara");
  // The history starts with the order itself (specs/029-admin-pages FR-027).
  await expect(detail.locator('[data-slot="admin-order-history"] li')).toHaveCount(1);
  await expect(detail.locator('[data-slot="admin-order-history"] li')).toContainText("Placed");
  await expectNoSeriousA11yIssues(admin);

  await changeStatus(admin, "Delivered");
  await expect(admin.getByRole("status").filter({ hasText: "The status is now Delivered" })).toBeVisible();
  await expect(admin.locator('[data-slot="admin-order-status"]')).toContainText("Delivered");
  await expect(admin.locator('[data-slot="admin-order-history"]')).toContainText("Pending → Delivered");
  await expect(admin.locator('[data-slot="admin-order-history"]')).toContainText("Admin Mona");
  expect(await statusOf(orderNumber)).toBe("DELIVERED");

  // The customer's own page shows it at once (FR-020).
  await page.goto(`/en/orders/${orderNumber}`);
  await expect(page.locator('[data-slot="order-status"]')).toContainText("Delivered");

  // The Arabic panel works as well.
  await admin.goto(`/ar/admin/orders/${orderNumber}`);
  await expect(admin.locator("html")).toHaveAttribute("dir", "rtl");
  await expectNoSeriousA11yIssues(admin);
  await admin.context().close();
});

test("filters by status, keeps it in the address, and explains an invalid number (US2-2, US2-3)", async ({
  page,
  browser,
  baseURL,
}) => {
  const admin = await adminWindow(browser, baseURL ?? "");
  const customer = await customerWithCart(page, []);
  const [ownerNumber] = await createOrdersFor(customer.email, { pending: 1 });

  await admin.goto("/en/admin/orders");
  const statuses = admin.getByRole("navigation", { name: "Status" });
  await statuses.getByRole("link", { name: "Delivered" }).click();
  await expect(admin).toHaveURL(/status=DELIVERED/);
  await expect(statuses.getByRole("link", { name: "Delivered" })).toHaveAttribute("aria-current", "page");
  for (const badge of await admin.locator('table [data-slot="order-status"]').all()) {
    await expect(badge).toHaveAttribute("data-status", "DELIVERED");
  }

  // A pending order searched under "Delivered" says no match instead of hiding why.
  await admin.goto(`/en/admin/orders?status=DELIVERED&q=${ownerNumber}`);
  await expect(admin.getByText("No orders match this search.").first()).toBeVisible();
  await admin.goto(`/en/admin/orders?status=PENDING&q=${ownerNumber}`);
  await expect(admin.locator('table [data-slot="admin-order-row"]')).toHaveCount(1);

  await admin.goto("/en/admin/orders?q=nope");
  await expect(admin.locator("#order-search-error")).toContainText("That isn't an order number.");
  await expect(admin.getByLabel("Order number")).toHaveAttribute("aria-invalid", "true");
  await admin.context().close();
});

test("a stale status change is refused and shows the current status (US2-6)", async ({ page, browser, baseURL }) => {
  const customer = await customerWithCart(page, []);
  const [orderNumber] = await createOrdersFor(customer.email, { pending: 1 });
  const admin = await adminWindow(browser, baseURL ?? "");
  const second = await admin.context().newPage();

  await admin.goto(`/en/admin/orders/${orderNumber}`);
  await second.goto(`/en/admin/orders/${orderNumber}`);

  // Both reach the confirmation step; the first confirms, then the second.
  await second.bringToFront();
  await reviewStatus(second, "Delivered");
  await admin.bringToFront();
  await changeStatus(admin, "Cancelled");
  await expect(admin.getByRole("status").filter({ hasText: "The status is now Cancelled" })).toBeVisible();

  await second.bringToFront();
  await second.locator('[data-slot="order-status-confirm"]').getByRole("button", { name: "Yes, change it" }).click();
  await expect(second.getByRole("status").filter({ hasText: "it is now Cancelled" })).toBeVisible();
  expect(await statusOf(orderNumber)).toBe("CANCELLED");
  const [{ count }] = await sql<{ count: string }>(
    "select count(*) from order_status_changes c join orders o on o.id = c.order_id where o.order_number = $1",
    [orderNumber],
  );
  expect(Number(count)).toBe(1);

  // A review based on an old page is refused at once, too.
  await admin.reload();
  await second.reload();
  await admin.getByLabel("New status").selectOption({ label: "Pending" });
  await second.getByLabel("New status").selectOption({ label: "Delivered" });
  await sql("update orders set status = 'DELIVERED' where order_number = $1", [orderNumber]);
  await second.getByRole("button", { name: "Review change" }).click();
  await expect(second.getByRole("status").filter({ hasText: "it is now Delivered" })).toBeVisible();
  await sql("update orders set status = 'CANCELLED' where order_number = $1", [orderNumber]);

  // Cancel in the confirmation step changes nothing.
  await second.reload();
  const form = second.locator('[data-slot="order-status-form"]');
  await form.getByLabel("New status").selectOption({ label: "Pending" });
  await form.getByRole("button", { name: "Review change" }).click();
  await second.locator('[data-slot="order-status-confirm"]').getByRole("link", { name: "Cancel" }).click();
  await expect(second.locator('[data-slot="order-status-form"]')).toBeVisible();
  expect(await statusOf(orderNumber)).toBe("CANCELLED");
  await admin.context().close();
});

test("cancelling an order frees a customer at the pending limit (SC-008)", async ({ page, browser, baseURL }) => {
  const customer = await customerWithCart(page, [["sunset-tulips", 1]]);
  const numbers = await createOrdersFor(customer.email, { pending: 5 });
  await page.goto("/en/checkout");
  await expect(page.locator('[data-slot="order-limit-notice"]')).toBeVisible();

  const admin = await adminWindow(browser, baseURL ?? "");
  await admin.goto(`/en/admin/orders/${numbers[0]}`);
  await changeStatus(admin, "Cancelled");
  await expect(admin.getByRole("status").filter({ hasText: "The status is now Cancelled" })).toBeVisible();
  await admin.context().close();

  await page.goto("/en/checkout");
  await expect(page.locator('[data-slot="order-limit-notice"]')).toHaveCount(0);
  await expect(page.locator('[data-slot="checkout-details"]')).toBeVisible();
});

test("an order line whose product is gone keeps its copied name and price (US2-7)", async ({
  page,
  browser,
  baseURL,
}) => {
  await customerWithCart(page, [["sunset-tulips", 1]]);
  await page.goto("/en/checkout");
  await fillCheckoutDetails(page);
  await continueToReview(page);
  const orderNumber = await placeOrder(page);
  await sql(
    "update order_items set product_id = null where order_id = (select id from orders where order_number = $1)",
    [orderNumber],
  );

  const admin = await adminWindow(browser, baseURL ?? "");
  await admin.goto(`/en/admin/orders/${orderNumber}`);
  const line = admin.locator('[data-slot="order-line"]');
  await expect(line).toContainText("Sunset Tulips");
  await expect(line).toContainText("Quantity: 1");
  await expect(line.locator('[data-slot="price"]').first()).toBeVisible();
  await admin.context().close();
});

test("the status can be changed with the keyboard alone (FR-026)", async ({ page, browser, baseURL }) => {
  const customer = await customerWithCart(page, []);
  const [orderNumber] = await createOrdersFor(customer.email, { pending: 1 });
  const admin = await adminWindow(browser, baseURL ?? "");
  await admin.goto(`/en/admin/orders/${orderNumber}`);

  const choice = admin.getByLabel("New status");
  await choice.focus();
  // The first letters choose an option in a native select.
  await admin.keyboard.type("Deliv");
  await expect(choice).toHaveValue("DELIVERED");
  await admin.keyboard.press("Tab");
  await expect(admin.getByRole("button", { name: "Review change" })).toBeFocused();
  await admin.keyboard.press("Enter");
  await expect(admin.getByRole("heading", { name: "Change the status?" })).toBeFocused();
  // The "Notify the customer" box (specs/014-order-emails) comes before the confirm button.
  await admin.keyboard.press("Tab");
  await expect(admin.getByRole("checkbox", { name: "Notify the customer by email" })).toBeFocused();
  await admin.keyboard.press("Tab");
  await expect(admin.getByRole("button", { name: "Yes, change it" })).toBeFocused();
  await admin.keyboard.press("Enter");
  await expect(admin.getByRole("status").filter({ hasText: "The status is now Delivered" })).toBeFocused();
  expect(await statusOf(orderNumber)).toBe("DELIVERED");
  await admin.context().close();
});

// specs/013-order-tracking-cancel US1 (FR-001, FR-003–FR-005).
test("staff move an order through all five statuses, forward and back, and filter by each (013 US1)", async ({
  page,
  browser,
  baseURL,
}) => {
  const customer = await customerWithCart(page, []);
  const [orderNumber] = await createOrdersFor(customer.email, { pending: 1 });
  const admin = await adminWindow(browser, baseURL ?? "");
  await admin.goto(`/en/admin/orders/${orderNumber}`);

  // The other four statuses, in progress order.
  const options = admin.getByLabel("New status").locator("option:not([value=''])");
  await expect(options).toHaveCount(4);
  expect(await options.evaluateAll((items) => items.map((item) => (item as HTMLOptionElement).value))).toEqual([
    "PREPARING",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ]);

  const path: [StatusName, string][] = [
    ["Preparing", "PREPARING"],
    ["Out for delivery", "OUT_FOR_DELIVERY"],
    ["Delivered", "DELIVERED"],
    // Backward moves are allowed (clarification: any status to any other).
    ["Preparing", "PREPARING"],
  ];
  for (const [name, value] of path) {
    await changeStatus(admin, name);
    await expect(admin.getByRole("status").filter({ hasText: `The status is now ${name}` })).toBeVisible();
    expect(await statusOf(orderNumber)).toBe(value);
    await expect(admin.locator('[data-slot="admin-order-status"] [data-slot="order-status"]')).toHaveAttribute("data-status", value);
  }
  await expectNoSeriousA11yIssues(admin);

  // The customer sees the new status by name in both languages.
  for (const [locale, word] of [
    ["en", "Preparing"],
    ["ar", "قيد التحضير"],
  ] as const) {
    await page.goto(`/${locale}/orders`);
    const badge = page.locator(`[data-slot="order-status"][data-status="PREPARING"]`).first();
    await expect(badge).toContainText(word);
  }

  // The list filters by each new status.
  for (const status of ["PREPARING", "OUT_FOR_DELIVERY"]) {
    await admin.goto(`/en/admin/orders?status=${status}`);
    const badges = admin.locator('table [data-slot="order-status"]');
    for (const badge of await badges.all()) {
      await expect(badge).toHaveAttribute("data-status", status);
    }
  }
  await admin.goto(`/en/admin/orders?status=PREPARING&q=${orderNumber}`);
  await expect(admin.locator('table [data-slot="admin-order-row"]')).toHaveCount(1);
  await admin.goto(`/en/admin/orders?status=OUT_FOR_DELIVERY&q=${orderNumber}`);
  await expect(admin.getByText("No orders match this search.").first()).toBeVisible();
  await admin.context().close();
});

// specs/029-admin-pages US2 (FR-018–FR-020).
test("a status link keeps the date and drops the page; more filters open while in use (029 US2)", async ({
  page,
}) => {
  await signUpAdminAndLogIn(page);
  const more = page.locator('[data-slot="order-more-filters"]');
  await page.goto("/en/admin/orders");
  await expect(more).not.toHaveAttribute("open", /.*/);

  await page.goto("/en/admin/orders?date=2031-01-15&status=PENDING&page=2");
  await expect(more).toHaveAttribute("open", /.*/);
  await page.getByRole("navigation", { name: "Status" }).getByRole("link", { name: "Delivered" }).click();
  await expect(page).toHaveURL(/date=2031-01-15/);
  await expect(page).toHaveURL(/status=DELIVERED/);
  expect(new URL(page.url()).searchParams.has("page")).toBe(false);

  await page.getByRole("link", { name: "Clear these filters" }).click();
  await expect(page).toHaveURL(/\/en\/admin\/orders\?status=DELIVERED$/);
});

test("on a phone the whole card opens its order (029 US2)", async ({ page }) => {
  const admin = await signUpAdminAndLogIn(page);
  const [orderNumber] = await createOrdersFor(admin.email, { pending: 1 });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/en/admin/orders?q=${orderNumber}`);
  const card = page.locator(`[data-slot="admin-order-row"][data-order-number="${orderNumber}"]:visible`);
  await expect(card).toHaveCount(1);
  await card.getByRole("link").click();
  await expect(page).toHaveURL(new RegExp(`/en/admin/orders/${orderNumber}$`));
  // Any page of the section keeps it marked in the row above.
  await expect(
    page.locator('[data-slot="admin-nav"]:visible').getByRole("link", { name: /^Orders/ }),
  ).toHaveAttribute("aria-current", "page");
});
