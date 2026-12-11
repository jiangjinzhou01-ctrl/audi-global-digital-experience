import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const [base, output, ...selected] = process.argv.slice(2);
if (!base || !output) throw new Error("Usage: node scripts/capture.mjs <site-root-url> <output-directory> [routes...]");
const ids = ["a5", "a6", "q5", "q6", "rs-gt", "concept-c"];
const routes = ["", "models", "configure", "electric", "sport", "technology", "discover", "credits", "about", ...ids.map(id => "models/" + id)];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  for (const [width, height] of [[390,844], [1280,800], [1440,900], [1920,1080]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    for (const route of selected.length ? selected : routes) {
      await page.goto("about:blank");
      await page.goto(base + "?lang=" + (width === 390 ? "zh-CN" : "en") + "#/" + route);
      await page.locator("main h1").waitFor();
      if (route === "credits") await page.locator(".credit-list summary").first().waitFor();
      if (route === "configure") await page.locator(".material-photo img").last().waitFor();
      const capture = async name => {
        await page.evaluate(async () => {
          await document.fonts.ready;
          const frame = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
          await frame();
          await Promise.all([...document.images].filter(i => i.getBoundingClientRect().top < innerHeight).map(i => i.decode()));
          await frame();
        });
        await page.screenshot({ path: output + "/" + width + "-" + name + ".png" });
      };
      await capture(route.replace("/", "-") || "home");
      if (route === "" && width === 390) {
        for (const i of [1,2]) {
          await page.locator(".poster-pager button").nth(i).click();
          await capture("home-" + i);
        }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}
