import { test, expect } from "@playwright/test";

const sizes = [
  [320, 640],
  [360, 800],
  [375, 812],
  [390, 844],
  [412, 915],
  [430, 932],
  [768, 1024],
  [844, 390],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
];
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
  ...["a5", "a6", "q5", "q6", "rs-gt", "concept-c"].map((id) => "models/" + id),
];

for (const language of ["en", "zh-CN"]) {
  for (const route of routes) {
    test(language + " /" + route, async ({ page, request }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("response", (response) => {
        if (response.status() >= 400) errors.push(response.url());
      });
      await page.goto("?lang=" + language + "#/" + route);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator(".not-found,[role=alert]")).toHaveCount(0);
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      if (route === "credits")
        await expect(
          page.locator(".credit-list summary").first(),
        ).toBeVisible();
      if (route === "configure")
        await expect(page.locator(".material-current")).toBeVisible();
      const verified = new Set<string>();
      for (const [width, height] of sizes) {
        await test.step(width + " × " + height, async () => {
          await page.setViewportSize({ width, height });
          const images = await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            );
            return [...document.images].map((img) => img.currentSrc || img.src);
          });
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
          ).toBe(true);
          if (!route) {
            const cover = page.locator(
              ".hero-media [data-frame=current] img, .poster-art [data-frame=current] img",
            );
            await expect
              .poll(async () => (await cover.boundingBox())?.height ?? 0)
              .toBeGreaterThan(120);
          }
          if (route.startsWith("models/") && width >= 1280) {
            expect(
              await page.locator(".model-layout").evaluate((box) => {
                const image = box.querySelector("img")!.getBoundingClientRect();
                const copy = box.querySelector("div")!.getBoundingClientRect();
                return (
                  image.width > box.clientWidth * 0.42 &&
                  image.top < copy.bottom &&
                  image.bottom > copy.top
                );
              }),
            ).toBe(true);
          }
          for (const src of images) {
            if (verified.has(src)) continue;
            expect(
              await page.evaluate(async (url) => {
                const photo = new Image();
                photo.src = url;
                await photo.decode();
                return photo.naturalWidth > 0;
              }, src),
            ).toBe(true);
            verified.add(src);
          }
        });
      }
      const links = await page
        .locator("a[href]")
        .evaluateAll((nodes) =>
          nodes.map((a) => (a as HTMLAnchorElement).href),
        );
      for (const href of new Set(links)) {
        const url = new URL(href);
        if (
          url.origin !== new URL(page.url()).origin ||
          url.hash === "#main-content"
        )
          continue;
        if (url.hash) expect(routes).toContain(url.hash.slice(2).split("?")[0]);
        else expect((await request.get(href)).ok()).toBe(true);
      }
      expect(errors).toEqual([]);
    });
  }
}
