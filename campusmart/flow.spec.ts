import { test, expect } from "@playwright/test";
test("register, browse, reserve and inspect order", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Name", { exact: true }).fill("Campus Tester");
  await page.getByLabel("Email").fill(Date.now() + "@campus.test");
  await page.getByLabel("Password").fill(crypto.randomUUID());
  await page.getByRole("button", { name: "Register" }).click();
  await page.waitForURL("**/account");
  // Check before a reload, while Next.js can retain the hidden auth layout.
  await expect(page.locator("body")).toHaveCSS("background-image", "none");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(252, 252, 254)",
  );
  await page.getByText("Shop now", { exact: false }).click();
  await page.locator(".card").first().click();
  await page.getByRole("button", { name: "Reserve" }).click();
  await expect(page.locator("h1:visible")).toContainText("Order #");
  await expect(page.locator("h2:visible")).toHaveText("reserved");
});
test("vendor application, approval and suspension", async ({
  page,
  browser,
  baseURL,
}) => {
  test.skip(
    !process.env.DEMO_PASSWORD ||
      !baseURL ||
      !["127.0.0.1", "localhost"].includes(new URL(baseURL).hostname),
    "Requires a local seeded test database",
  );
  const admin = await browser.newPage({ baseURL });
  const id = Date.now(),
    shop = "Stationery " + id,
    email = id + "-shop@campus.test",
    pass = crypto.randomUUID();
  await page.goto("/register");
  await page.locator("label").filter({ hasText: "Vendor" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Campus Seller");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(pass);
  await page.getByLabel("Shop name").fill(shop);
  await page
    .getByLabel("Shop description")
    .fill("Sketchbooks for collection by the library.");
  await page.getByRole("button", { name: "Apply for a shop" }).click();
  await expect(page.locator("h1:visible")).toHaveText("Awaiting approval", {
    timeout: 15000,
  });
  await page.goto("/vendor/products/new");
  await expect(page.locator("h1:visible")).toHaveText("Awaiting approval");
  await admin.goto("/login");
  await admin.getByLabel("Email").fill("admin@campus.test");
  await admin.getByLabel("Password").fill(process.env.DEMO_PASSWORD!);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL("**/admin");
  await admin.getByText("Review vendors", { exact: false }).click();
  const row = admin.locator("form.vendor-review").filter({ hasText: shop });
  await row.getByRole("button", { name: "Approve" }).click();
  await expect(row.locator(".state")).toHaveText("approved");
  await page.goto("/vendor/dashboard");
  await expect(page.locator("h1:visible")).toHaveText(shop);
  await page.goto("/vendor/products/new");
  await page.getByLabel("Title").fill(shop);
  await page.getByLabel("Description").fill("Blank sketchbook");
  await page.getByLabel("Price").fill("14");
  await page.getByLabel("Stock").fill("3");
  await page.getByRole("button", { name: "Publish now" }).click();
  await page.waitForURL("**/vendor/products");
  const results = async () =>
    (await (await page.request.get("/api/products?q=" + id)).json()).items;
  expect(await results()).toHaveLength(1);
  await row.getByRole("button", { name: "Suspend" }).click();
  await expect(row.locator(".state")).toHaveText("suspended");
  expect(await results()).toHaveLength(0);
  await page.goto("/vendor/dashboard");
  await expect(page.locator("h1:visible")).toHaveText("Shop suspended");
  await admin.close();
});
