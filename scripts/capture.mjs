import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const [base, output, ...selected] = process.argv.slice(2);
if (!base || !output)
  throw new Error(
    "Usage: node scripts/capture.mjs <site-root-url> <output-directory> [routes...]",
  );
const ids = ["a5", "a6", "q5", "q6", "rs-gt", "concept-c"];
const routes = [
  "",
  "models",
  "compare",
  "configure",
  "electric",
  "sport",
  "technology",
  "discover",
  "credits",
  "about",
  ...ids.map((id) => "models/" + id),
];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: process.env.MOTION === "1" ? "no-preference" : "reduce",
    });
    for (const route of selected.length ? selected : routes) {
      await page.goto("about:blank");
      const language =
        process.env.LANGUAGE === "zh-CN"
          ? "zh-CN"
          : process.env.LANGUAGE === "en"
            ? "en"
            : width === 390
              ? "zh-CN"
              : "en";
      await page.goto(
        new URL(language + "/" + (route ? route + "/" : ""), base).href,
      );
      await page.locator("#main-content h1").waitFor();
      if (route === "credits")
        await page.locator(".credit-list summary").first().waitFor();
      if (route === "configure")
        await page.locator(".material-photo img").last().waitFor();
      const capture = async (name) => {
        await page.evaluate(async () => {
          await document.fonts.ready;
          const frame = () =>
            new Promise((done) =>
              requestAnimationFrame(() => requestAnimationFrame(done)),
            );
          await frame();
          await Promise.all(
            [...document.images]
              .filter(
                (i) =>
                  i.getBoundingClientRect().top < innerHeight &&
                  i.getBoundingClientRect().bottom > 0 &&
                  i.getBoundingClientRect().width > 0,
              )
              .map((i) => i.decode()),
          );
          await frame();
        });
        await page.screenshot({
          path: output + "/" + width + "-" + name + ".png",
        });
      };
      if (process.env.MOTION === "1") await page.waitForTimeout(1650);
      await capture(route.replace("/", "-") || "home");
      if (route === "" && process.env.MOTION === "1") {
        for (const [selector, progress] of [
          [".prologue", 0.25],
          [".prologue", 0.5],
          [".prologue", 0.75],
          [".stats", 0],
          [".sequence", 1 / 12],
          [".sequence", 1 / 6],
          [".sequence", 1 / 4],
          [".sequence", 1 / 3],
          [".engineering", 0],
          [".sport-feature", 0],
        ]) {
          await page.locator(selector).evaluate((el, x) => {
            const r = el.getBoundingClientRect();
            scrollTo(0, scrollY + r.top + (r.height - innerHeight) * x);
          }, progress);
          if (selector === ".stats")
            await page.locator('.stats[data-phase="complete"]').waitFor();
          await page.waitForTimeout(900);
          await capture(selector.slice(1) + "-" + Math.round(progress * 100));
        }
        await page.evaluate(() => scrollTo(0, 0));
      }
      if (route === "" && width === 390) {
        for (const i of [1, 2]) {
          await page.locator(".poster-pager button").nth(i).click();
          await page
            .locator('.poster [data-frame="current"][data-photo="' + i + '"]')
            .waitFor();
          if (process.env.MOTION === "1") await page.waitForTimeout(1250);
          await capture("home-" + i);
        }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}
