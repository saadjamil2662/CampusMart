import { chromium } from "@playwright/test";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const live = "https://campusmart-bai6-046.vercel.app",
  local = "http://127.0.0.1:3047";
const section = process.argv[2];
if (!["orbit", "market"].includes(section))
  throw Error("Choose orbit or market");
if (
  section === "market" &&
  (!["127.0.0.1", "localhost"].includes(
    new URL(process.env.DATABASE_URL).hostname,
  ) ||
    new URL(process.env.DATABASE_URL).pathname !== "/orbit_film" ||
    process.env.SITE_URL !== local)
)
  throw Error("Use the isolated orbit_film fixture only");
const dir = "../recording/" + section;
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir, size: { width: 1280, height: 800 } },
});
const p = await context.newPage();
const video = p.video();
const ticks = [],
  clock = Date.now();
const now = () => (Date.now() - clock) / 1000;
const pause = (ms) => p.waitForTimeout(ms);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const go = async (path) => {
  await p.goto((section === "orbit" ? live : local) + path);
  await pause(400);
};
const shot = async (name) => {
  await pause(350);
  await p.screenshot({ path: dir + "/" + name + ".png" });
};
async function cue(title, line, action = async () => {}, hold = 2900) {
  ticks.push({ at: now(), title, line });
  console.log(ticks.length, title);
  await action();
  await pause(hold);
}
async function drag(sel, x, y) {
  const b = await p.locator(sel).boundingBox();
  const u = b.x + b.width * 0.45,
    v = b.y + b.height * 0.45;
  await p.mouse.move(u, v);
  await p.mouse.down();
  await p.mouse.move(u + x, v + y, { steps: 22 });
  await p.mouse.up();
}
async function login(role, route) {
  await p.locator("input[name=email]:visible").fill(role + "@campus.test");
  await p
    .locator("input[name=password]:visible")
    .fill(process.env.DEMO_PASSWORD);
  await pause(500);
  await click("Sign in");
  await p.waitForURL(local + route);
  await p.reload();
  await pause(500);
}
async function role(account, route) {
  await context.clearCookies();
  await go("/login");
  await login(account, route);
}
try {
  if (section === "orbit") {
    await go("/");
    await p.waitForSelector(".space[data-scene=ready]");
    await cue(
      "CampusMart",
      "Welcome to CampusMart, a marketplace for campus pickup. This is the public storefront on Vercel, backed by Neon PostgreSQL.",
      async () => {
        await p.mouse.move(910, 310);
        await shot("home");
      },
      4100,
    );
    await cue(
      "Meet Orbit",
      "Orbit is an original Three.js mascot. Watch the antenna, visor and backpack as the robot turns in three dimensions.",
      async () => {
        await click("Spin Orbit");
        await pause(1900);
        await drag(".space canvas", 185, 0);
      },
      2400,
    );
    await cue(
      "Motion controls",
      "Pause stops the idle animation. You can still drag the model, and visitors who prefer reduced motion start with the scene paused.",
      async () => {
        await click("Pause animation");
        await drag(".space canvas", -124, 0);
        await pause(1100);
        await click("Play animation");
      },
    );
    await cue(
      "Eight product illustrations",
      "Scroll down to see the eight sample designs. Each card uses a lightweight WebP still rendered from the same geometry as its interactive model.",
      async () => {
        await p.evaluate(() =>
          window.scrollTo({ top: 550, behavior: "smooth" }),
        );
        await pause(800);
        await shot("shelf");
      },
    );
    await cue(
      "Featured categories",
      "Switching categories filters the featured cards in the browser. Choose Tech to compare the headphones and keyboard.",
      async () => {
        await click("Books");
        await pause(1100);
        await click("Tech");
      },
    );
    await cue(
      "From image to model",
      "The headphones open with a static illustration. Selecting View in 3D loads the viewer on demand and keeps the purchase controls available.",
      async () => {
        await p.locator('.card[href="/products/2"]:visible').click();
        await p.waitForURL(live + "/products/2");
        await pause(1350);
        await click("View in 3D");
        await p.locator(".inspector[data-open=true]").waitFor();
      },
    );
    await cue(
      "Drag to inspect",
      "Drag left and right to turn the headphones. A vertical drag changes the viewing angle so you can see the headband and ear cushions.",
      async () => {
        await drag(".inspector canvas", 151, 39);
        await pause(540);
        await drag(".inspector canvas", -179, -57);
        await shot("viewer");
      },
    );
    await cue(
      "Keyboard controls",
      "The rotation buttons work from the keyboard, too. Closing the viewer releases its rendering resources and restores the product image.",
      async () => {
        await click("Rotate right");
        await pause(720);
        await p.getByRole("button", { name: "Rotate left" }).focus();
        await p.keyboard.press("Enter");
        await pause(1100);
        await click("Close 3D viewer");
      },
    );
    await cue(
      "Another angle",
      "The watercolour set uses the same viewer. Rotate it to see the depth of the tray, the two brushes and the individual paint wells.",
      async () => {
        await go("/products/3");
        await click("View in 3D");
        await p.locator(".inspector[data-open=true]").waitFor();
        await drag(".inspector canvas", -55, 46);
        await shot("paint");
      },
    );
    await cue(
      "Student shops",
      "A shop page groups items by seller. Buyers can check pickup instructions before deciding which items to reserve.",
      async () => {
        await go("/vendors");
        await pause(900);
        await go("/vendors/studio-1");
      },
    );
    await cue(
      "Search the catalogue",
      "The search box waits for a pause in typing. It then updates the address and requests suggestions without adding a history entry for every letter.",
      async () => {
        await p
          .locator(".search input:visible")
          .pressSequentially("second-hand calculus textbook", { delay: 65 });
        await p.waitForURL("**/products?q=*");
        await pause(1050);
        await p.keyboard.press("Tab");
      },
    );
    await cue(
      "Narrow the results",
      "Select Books and set the price range from eighteen to nineteen dollars. Price sorting breaks ties by product ID for consistent pagination.",
      async () => {
        await go("/products?q=calculus");
        await p.locator(".filters select[name=category]").selectOption("books");
        await p.locator("[name=min]").fill("18");
        await p.locator("[name=max]").fill("19");
        await p.locator("[name=sort]").selectOption("low");
        await click("Apply");
        await p.locator('.card[href="/products/1"]:visible').first().waitFor();
        await shot("search");
      },
    );
    await cue(
      "The calculus textbook",
      "The textbook is eighteen dollars. Its stock badge polls every four seconds. Reviews load separately, so the main product can appear first.",
      async () => {
        await p.locator('.card[href="/products/1"]:visible').first().click();
        await p.waitForURL(live + "/products/1");
        await p.getByRole("button", { name: "Reserve", exact: true }).waitFor();
        await shot("book");
      },
    );
  } else {
    await go("/products/1");
    await cue(
      "Buyer demonstration",
      "We now switch to an isolated copy of the application with synthetic accounts. These purchases and price changes leave the public database untouched.",
      async () => {
        await p.getByRole("button", { name: "Reserve", exact: true }).waitFor();
      },
    );
    await cue(
      "Return after sign-in",
      "A visitor who selects Reserve is asked to sign in. The application remembers which product the visitor was looking at.",
      async () => {
        await click("Reserve");
        await p.waitForURL("**/login?*");
        await shot("login");
      },
    );
    await cue(
      "One unit for pickup",
      "After authentication, the buyer returns to the textbook. The server checks the price and remaining quantity again when the buyer reserves a copy.",
      async () => {
        await login("buyer1", "/products/1");
        await pause(1250);
        await click("Reserve");
        await p.waitForURL("**/account/orders/*");
        await p.reload();
        await shot("order");
      },
    );
    const order = p.url().split("/").pop();
    await cue(
      "Order history",
      "The new reservation appears at the top of the order list. The receipt keeps the original amount even if the seller changes the price later.",
      async () => {
        await go("/account/orders");
      },
    );
    await cue(
      "Order ownership",
      "This buyer tries to open order two, which belongs to someone else. The server returns a 404 without disclosing another buyer’s details.",
      async () => {
        const r = await p.goto(local + "/account/orders/2");
        if (r.status() !== 404) throw Error("Expected 404");
        await shot("denied");
      },
    );
    await cue(
      "Save for later",
      "The heart adds an item to the wishlist. A unique buyer and product pair prevents duplicates, and saving an item does not change stock.",
      async () => {
        await go("/products/2");
        await p.getByRole("button", { name: /Save to wishlist/ }).click();
        await p.waitForURL("**/account/wishlist");
      },
    );
    await cue(
      "Seller dashboard",
      "Now we sign in as the seller. North Gate One sees its own completed sales, profile and collection instructions.",
      async () => {
        await role("vendor1", "/vendor/dashboard");
        await shot("shop");
      },
    );
    await cue(
      "Confirm the order",
      "The seller opens incoming orders and confirms the textbook reservation. This changes the status without subtracting a second unit from inventory.",
      async () => {
        await go("/vendor/orders");
        const r = p
          .locator("form.panel")
          .filter({ hasText: "#" + order + " " });
        await r.getByText("Mark confirmed").click();
        await r.getByText("Mark completed").waitFor();
        await shot("inbox");
      },
    );
    await cue(
      "Complete the pickup",
      "Once the item changes hands, the seller marks the order completed. Only a buyer with a completed order can post a review.",
      async () => {
        await p
          .locator("form.panel")
          .filter({ hasText: "#" + order + " " })
          .getByText("Mark completed")
          .click();
        await pause(900);
        await go("/vendor/products");
      },
    );
    async function editor(value) {
      await go("/vendor/products/1/edit");
      await p.locator("input[name=price]").fill(value);
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    }
    async function publish() {
      await click("Publish now");
      await p.waitForURL("**/vendor/products");
      await pause(800);
    }
    await cue(
      "Edit the listing",
      "The seller changes the price from eighteen dollars to eighteen seventy-five. The edit form also checks whether stock has changed since the page opened.",
      async () => {
        await editor("18.75");
        await pause(1300);
        await shot("edit");
      },
    );
    await cue(
      "Publish now",
      "Publishing invalidates the shared products tag. Opening the public product route immediately shows the new price without waiting a minute.",
      async () => {
        await publish();
        await go("/products/1");
        await p.getByText("$18.75", { exact: true }).waitFor();
        await shot("price");
      },
    );
    await cue(
      "Verify the catalogue",
      "A search with both price limits set to eighteen seventy-five finds the updated listing. The demonstration restores the original price next.",
      async () => {
        await go("/products?q=calculus&min=18.75&max=18.75");
        await p.locator('.card[href="/products/1"]').first().waitFor();
        await shot("changed");
      },
    );
    await cue(
      "Restore the original price",
      "Publishing the original price returns the book to eighteen dollars. The short storefront address is a rewrite of the vendor route.",
      async () => {
        await editor("18.00");
        await publish();
        await go("/s/studio-1");
        await p.getByText("$18.00", { exact: true }).first().waitFor();
      },
    );
    await cue(
      "Administrator overview",
      "The administrator can see aggregate member, listing and order counts. Every protected operation independently checks the signed-in user’s role.",
      async () => {
        await role("admin", "/admin");
        await shot("admin");
      },
    );
    await cue(
      "Moderation",
      "Administrators can approve or suspend a shop, remove a listing, or moderate a review. These screens use the same isolated test database.",
      async () => {
        await go("/admin/vendors");
        await pause(1800);
        await go("/admin/reports");
      },
    );
    await cue(
      "Static help centre",
      "The refund policy is a prebuilt article. CampusMart tracks reservations and pickup, while payment takes place directly with the seller.",
      async () => {
        await go("/help/orders/refunds");
      },
    );
    const result = execFileSync(
      process.execPath,
      ["--env-file=.env.local", "race.mjs"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    console.log(result);
    await pause(1500);
    await p.goto("about:blank");
    await p.setContent(
      '<body style="margin:0;background:#253de4;color:white;font:25px Arial;padding:110px 88px"><b style="color:#e2fd73;letter-spacing:4px">CAMPUSMART   /   POSTGRESQL</b><h1 style="font-size:72px;letter-spacing:-3px">Who gets the last copy?</h1><p>Two buyers &nbsp; / &nbsp; One unit available</p><pre style="background:#131528;padding:40px;border-radius:24px;color:#e2fd73;font-size:28px">node --env-file=.env.local race.mjs<br><br>' +
        result +
        "</pre><p>Conditional stock update and order insertion in one transaction.</p></body>",
    );
    await cue(
      "Concurrency test",
      "Two buyers compete for one unit. One receives an order number, the other receives null, and the final count is one order with zero units left.",
      async () => {
        await shot("race");
      },
      4500,
    );
    await cue(
      "Explore CampusMart",
      "Try the live marketplace or open the public GitHub repository for the source, setup instructions and tests. Both links are in the report.",
      async () => {
        await p.goto(live);
        await p.waitForSelector(".space[data-scene=ready]");
        await click("Spin Orbit");
      },
      4000,
    );
  }
} finally {
  const end = now();
  await context.close();
  await browser.close();
  fs.writeFileSync(
    dir + "/timeline.json",
    JSON.stringify(
      { ticks, end, video: (await video.path()).split(/[\\/]/).pop() },
      null,
      2,
    ),
  );
}
