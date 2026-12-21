import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const [base, output] = process.argv.slice(2);
if (!base || !output)
  throw new Error(
    "Usage: node scripts/measure.mjs <site-root-url> <output-json>",
  );
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const runs = [];
for (const [width, height, lang] of [
  [1440, 900, "en"],
  [390, 844, "zh-CN"],
]) {
  const p = await b.newPage({
    viewport: { width, height },
    isMobile: width === 390,
    hasTouch: width === 390,
  });
  await p.goto(new URL(lang + "/", base).href);
  await p.waitForSelector(".opening");
  await p.waitForTimeout(1850);
  const act = async (sel) => {
    const el = p.locator(sel);
    await (width === 390 ? el.tap() : el.click());
    await p.waitForTimeout(650);
  };
  await act(".language-toggle");
  await act(".opening .step-controls button:last-child");
  await act(".opening .step-controls button:first-child");
  await act(".nav-actions button:last-child");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(630);
  await p.locator(".stats").scrollIntoViewIfNeeded();
  await p.waitForTimeout(2400);
  await p.evaluate(() => scrollTo(0, 0));
  await p.waitForTimeout(450);
  const metrics = await p.evaluate(() =>
    performance
      .getEntriesByType("mark")
      .filter((m) => m.name.startsWith("audi:"))
      .map((m) => m.detail),
  );
  console.log(width, metrics);
  runs.push({ width, height, lang, browser: b.version(), metrics });
  await p.close();
}
writeFileSync(output, JSON.stringify(runs, null, 2));
await b.close();
