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
