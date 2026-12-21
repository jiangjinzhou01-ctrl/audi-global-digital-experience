import { expect, test } from "@playwright/test";
import { routes } from "./paths";
import { production, pathFor } from "../src/routes";

test.describe("static reader", () => {
  test.use({ javaScriptEnabled: false });
  for (const lang of ["en", "zh-CN"])
    test(
      lang + " | complete HTML, alternates and fallback content",
      async ({ page }) => {
        for (const route of routes) {
          const path = pathFor(lang, route);
          expect((await page.goto(path))?.status()).toBe(200);
          await expect(page.locator("html")).toHaveAttribute("lang", lang);
          await expect(page.locator(".reader h1")).toBeVisible();
          await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
            "href",
            production + path,
          );
          await expect(page.locator("link[hreflang]")).toHaveCount(3);
          await expect(page.locator('meta[name="description"]')).toHaveCount(1);
          await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
            "content",
            production + path,
          );
          expect(
            JSON.parse(
              (await page
                .locator('script[type="application/ld+json"]')
                .textContent())!,
            ),
          ).toBeTruthy();
          await expect(page.locator(".reader nav a")).toHaveCount(
            routes.length,
          );
          if (!route)
            await expect(page.locator(".reader li")).toHaveText([
              /680 kW/,
              /2\.5 s/,
              /800 V/,
              /4 /,
            ]);
        }
      },
    );
});
test("direct indexes, collection and language survive history navigation", async ({
  page,
}) => {
  await page.goto("zh-CN/models/q6/index.html");
  await expect(page.locator(".model-layout h1")).toContainText("Q6");
  await page.locator(".crumb").click();
  await page.locator(".model-rail button").nth(2).click();
  const name = await page.locator(".showroom h3").innerText();
  await page.locator(".showroom-copy a").click();
  await expect(page.locator(".model-layout h1")).toHaveText(name);
  await page.locator(".language-toggle").click();
  await expect(page).toHaveURL(/\/en\/models\//);
  await page.goBack();
  await expect(page.locator(".showroom h3")).toHaveText(name);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await page.goForward();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".model-layout h1")).toBeVisible();
});
test("jump beyond the instrument and return", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("en/");
  await expect(page.locator(".stats")).toHaveAttribute("data-phase", "waiting");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(page.locator(".stats")).toHaveAttribute(
    "data-phase",
    "complete",
  );
  await page.locator(".stats").scrollIntoViewIfNeeded();
  await expect(page.locator(".stats [data-count]")).toHaveText([
    "680",
    "2.5",
    "800",
    "4",
  ]);
});
test("directory redirects and missing documents on the deployment base", async ({
  page,
  request,
}) => {
  const redirects = await request.get("en/models/q6?lang=en", {
    maxRedirects: 0,
  });
  expect(redirects.headers().location).toBe(
    "/audi-global-digital-experience/en/models/q6/?lang=en",
  );
  expect((await page.goto("zh-CN/models/unknown/"))?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex",
  );
  await page.locator("nav a").first().click();
  await expect(page.locator(".opening")).toBeVisible();
});

test.describe("touch showroom", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("swipe the photograph, open the new car, and restore the exhibition", async ({
    page,
  }) => {
    await page.goto("en/models/");
    const photo = page.locator(".showroom-photo [data-frame=current] img");
    await photo.scrollIntoViewIfNeeded();
    await photo.dispatchEvent("touchstart", {
      touches: [{ identifier: 1, clientX: 270, clientY: 220 }],
    });
    await photo.dispatchEvent("touchend", {
      changedTouches: [{ identifier: 1, clientX: 90, clientY: 224 }],
    });
    await expect(page.locator(".showroom h3")).toHaveText("Audi A6");
    await expect(photo).toHaveAttribute("src", /a6-cut/);
    await expect(page).toHaveURL(/\/en\/models\/$/);
    const y = await page.evaluate(() => scrollY);
    await photo.tap();
    await expect(page.locator(".model-layout h1")).toHaveText("Audi A6");
    await page.goBack();
    await expect(page.locator(".showroom h3")).toHaveText("Audi A6");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
  });
});
