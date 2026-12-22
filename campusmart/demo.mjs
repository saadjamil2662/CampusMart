import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://localhost:3000";
const p = await browser.newPage({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: "../recording", size: { width: 1280, height: 800 } },
});
p.setDefaultTimeout(12000);
fs.mkdirSync("../frames", { recursive: true });
let index = 0;
async function shot(title, caption) {
  await p.waitForTimeout(800);
  await p.evaluate(
    ([t, c, i]) => {
      document.querySelector("#caption")?.remove();
      const div = document.createElement("div");
      div.id = "caption";
      div.style.cssText =
        "position:fixed;bottom:0;left:0;width:100%;padding:20px 45px;background:#102b28;color:white;z-index:99999;font:20px/1.55 Arial;box-sizing:border-box";
      const b = document.createElement("strong");
      b.style.cssText = "display:block;color:#daf58e;font-size:24px";
      b.textContent = String(i).padStart(2, "0") + "    /    " + t;
      div.append(b, c);
      document.body.append(div);
    },
    [title, caption, ++index],
  );
  await p.screenshot({ path: "../frames/" + index + ".png" });
  await p.evaluate(() => document.querySelector("#caption")?.remove());
  console.log(index, title);
}
const go = async (url) => {
  await p.goto(base + url);
  await p.waitForTimeout(500);
};
const btn = (name) => p.getByRole("button", { name, exact: true }).click();
async function login(email, url) {
  await p.locator("input[name=email]:visible").fill(email + "@campus.test");
  await p
    .locator("input[name=password]:visible")
    .fill(process.env.DEMO_PASSWORD);
  await btn("Sign in");
  await p.waitForURL("**/" + url);
}
try {
  await go("/");
  await shot(
    "CampusMart",
    "Student sellers list items for local pickup. Visitors can explore the market without signing in.",
  );
  await p.evaluate(() => scrollBy(0, 475));
  await shot(
    "Featured listings",
    "The server renders these product cards. A tagged cache refreshes shared data after 60 seconds.",
  );
  await go("/categories/books/engineering/mechanics");
  await shot(
    "Nested categories",
    "Three path segments select mechanics. Only top-level categories need to be built ahead of time.",
  );
  await go("/products");
  await shot(
    "Catalogue",
    "The first page contains twelve listings. A price and ID pair identifies where the next page begins.",
  );
  await p.locator(".search input").fill("second-hand calculus textbook");
  await p.waitForURL("**/products?q=*");
  await p.waitForTimeout(900);
  await shot(
    "Search",
    "Typing updates the URL after a short pause. Suggestions come from the paginated products API.",
  );
  await go(
    "/products?q=second-hand+calculus+textbook&category=books&min=18&max=19&sort=low",
  );
  await shot(
    "Filter by price",
    "This search limits results to books priced from $18 to $19. The sort puts cheaper items first.",
  );
  await p.locator('.card[href="/products/1"]:visible').first().click();
  await p.waitForURL("**/products/1");
  await shot(
    "Product 1",
    "The textbook costs $18. The stock badge polls every four seconds while reviews stream separately.",
  );
  await btn("Reserve");
  await p.waitForURL("**/login?*");
  await shot(
    "Authentication",
    "Reserve takes a visitor to sign-in. The next parameter preserves the original product URL.",
  );
  await login("buyer1", "products/1");
  await shot(
    "Return to the book",
    "After sign-in the buyer can choose a quantity. The server checks current stock and price on submission.",
  );
  await btn("Reserve");
  await p.waitForURL("**/account/orders/*");
  const order = p.url().split("/").pop();
  await shot(
    "Reservation receipt",
    "The stock decrement and order insert commit together. Order " +
      order +
      " now belongs to buyer 1.",
  );
  await go("/account/orders");
  await shot(
    "Order history",
    "The account sidebar persists. The order list uses a buyer ID from the session and reads live data.",
  );
  await go("/account/orders/2");
  await shot(
    "Ownership check",
    "Order 2 belongs to another account. The buyer-scoped lookup returns the missing-page view.",
  );
  await go("/products/1");
  await p.getByRole("button", { name: /Save to wishlist/ }).click();
  await p.waitForURL("**/account/wishlist");
  await shot(
    "Wishlist",
    "The composite primary key prevents duplicate saves. Removing a saved product leaves orders intact.",
  );
  await p.context().clearCookies();
  await go("/login");
  await login("vendor1", "vendor/dashboard");
  await shot(
    "Seller dashboard",
    "North Gate 1 sees its own completed sales and can update the shop description.",
  );
  await go("/vendor/orders");
  await shot(
    "Incoming orders",
    "The seller can confirm or cancel a reservation. A cancellation restores stock in the same transaction.",
  );
  await p.locator("button[value=confirmed]").first().click();
  await p.locator("button[value=completed]").first().waitFor();
  await shot(
    "Confirmed pickup",
    "The seller can now mark the order completed. Completed purchases unlock one review per buyer and product.",
  );
  await p.locator("button[value=completed]").first().click();
  await p.waitForTimeout(1000);
  await go("/vendor/products");
  await shot(
    "Inventory",
    "A vendor can edit its own products. Removing a listing preserves the references on historical orders.",
  );
  async function publish(value) {
    await go("/vendor/products/1/edit");
    await p.locator("[name=price]").fill(value);
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    if (value === "18.75")
      await shot(
        "Change the price",
        "The seller has entered $18.75. Publish now will expire the shared products tag.",
      );
    await btn("Publish now");
    await p.waitForURL("**/vendor/products");
  }
  await publish("18.75");
  await go("/products/1");
  await p.getByText("$18.75", { exact: true }).waitFor();
  await shot(
    "Cache invalidation",
    "The public detail page now shows $18.75 without waiting for the one-minute refresh.",
  );
  await go("/products?q=calculus&min=18.75&max=18.75");
  await shot(
    "Catalogue verification",
    "A search at the exact new price also finds the book. The demo restores the original price next.",
  );
  await publish("18.00");
  await go("/s/studio-1");
  await shot(
    "Storefront",
    "The short shop URL serves the vendor page through a rewrite. The original price is back.",
  );
  await p.context().clearCookies();
  await go("/login");
  await login("admin", "admin");
  await shot(
    "Platform overview",
    "The administrator sees aggregate counts. Server checks run independently of the route proxy.",
  );
  await go("/admin/vendors");
  await shot(
    "Vendor moderation",
    "Approval makes a shop visible. Suspended shops are excluded from the public catalogue view.",
  );
  await go("/admin/reports");
  await shot(
    "Review and listing controls",
    "Administrators can remove reviews or find a listing by title or ID. No moderation changes are needed here.",
  );
  await go("/help/orders/refunds");
  await shot(
    "Static help",
    "The refund article is generated at build time. The marketplace records reservations and leaves payment to pickup.",
  );
  await go("/api/health");
  await shot(
    "Database health",
    "The health handler runs a database query. An unavailable database returns HTTP 503.",
  );
  const result = execFileSync(
    process.execPath,
    ["--env-file=.env.local", "race.mjs"],
    { encoding: "utf8" },
  );
  await p.setContent(
    '<body style="padding:90px;background:#133c34;color:white;font:26px/1.7 monospace"><h1>Last-unit race</h1><p>Two buyers · one product · one unit</p><pre style="color:#dbfa90">node --env-file=.env.local race.mjs<br><br>' +
      result +
      "</pre></body>",
  );
  await shot(
    "Concurrent reservations",
    "Two transactions compete for one unit. One returns an order ID. The other returns null and stock ends at zero.",
  );
  await go("/help");
  await shot(
    "End of walkthrough",
    "The demo used a local production build, synthetic PostgreSQL records and separate sessions for all three roles.",
  );
} finally {
  await p.context().close();
  await browser.close();
}
