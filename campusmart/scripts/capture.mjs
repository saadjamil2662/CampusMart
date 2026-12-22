import { chromium } from "@playwright/test";

import sharp from "sharp";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.on("console", (m) => console.log(m.text().slice(0, 180)));
  await page.route("http://studio.local/**", async (route) => {
    const name = new URL(route.request().url()).pathname;
    if (name === "/")
      return route.fulfill({
        contentType: "text/html",
        body:
          '<script type="importmap">' +
          JSON.stringify({
            imports: {
              three: "/node_modules/three/build/three.module.js",
              "three/addons/": "/node_modules/three/examples/jsm/",
            },
          }) +
          "</script>",
      });
    if (
      name.includes("..") ||
      !/^\/(node_modules\/three|src\/art|scripts)\//.test(name)
    )
      return route.abort();
    return route.fulfill({ path: "." + name, contentType: "text/javascript" });
  });
  await page.goto("http://studio.local/");
  for (const i of process.argv.includes("--items")
    ? [0, 1, 2, 3, 4, 5, 6, 7]
    : [-1]) {
    const data = await page.evaluate(async (i) => {
      const { build, studio } = await import("/src/art/robot.mjs");
      const canvas = document.createElement("canvas"),
        hero = i < 0;
      const { scene, render, dispose } = studio(
        canvas,
        hero ? 1460 : 880,
        hero ? 980 : 660,
        hero ? 7.3 : 5.2,
      );
      if (hero) build(scene);
      else (await import("/scripts/items.mjs")).product(scene, i);
      render();
      const result = canvas.toDataURL();
      dispose();
      return result.split(",")[1];
    }, i);
    const pic = sharp(Buffer.from(data, "base64"));
    if (i < 0) {
      await pic.webp({ quality: 94 }).toFile("public/orbit.webp");
      await pic
        .resize(730)
        .flatten({ background: "#2944f5" })
        .png()
        .toFile("../.tools/orbit.png");
    } else await pic.webp({ quality: 92 }).toFile("public/goods" + i + ".webp");
  }
} finally {
  await browser.close();
}
