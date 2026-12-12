import { counter } from "../src/counter";
import { test, expect } from "@playwright/test";

test.use({
  reducedMotion: "no-preference",
  viewport: { width: 390, height: 844 },
});

test("the four measurements count once with fixed columns and staggered starts", async ({
  page,
}) => {
  await page.goto("?lang=zh-CN#/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".language-toggle")).toHaveAccessibleName(/^EN /);
  await expect(page.locator(".tail-study img")).toHaveCount(0);
  const stats = page.locator(".stats");
  const digits = stats.locator("[data-count]");
  await expect(digits).toHaveText(["0", "0.0", "0", "0"]);
  await expect(stats.locator(".stat-value small")).toHaveText([
    "kW",
    "s",
    "V",
    "轮",
  ]);
  const samples = await stats.evaluate(async (el) => {
    const nodes = Array.from(el.querySelectorAll("[data-count]"));
    const units = Array.from(el.querySelectorAll("small"));
    const measure = () => ({
      values: nodes.map((v) => Number(v.textContent)),
      x: units.map((v) => v.getBoundingClientRect().x),
    });
    const result = [measure()];
    el.scrollIntoView();
    const start = performance.now();
    do {
      await new Promise(requestAnimationFrame);
      result.push(measure());
    } while (
      el.getAttribute("data-phase") !== "complete" &&
      performance.now() - start < 8000
    );
    return result;
  });
  expect(samples.at(-1)?.values).toEqual([680, 2.5, 800, 4]);
  expect(
    await stats
      .locator(".stat")
      .evaluateAll((nodes) =>
        nodes.map((e) => (e as HTMLElement).style.animationDelay),
      ),
  ).toEqual(["0ms", "140ms", "280ms", "420ms"]);
  for (const [i, end] of [680, 2.5, 800, 4].entries()) {
    expect(samples.some((s) => s.values[i] > 0 && s.values[i] < end)).toBe(
      true,
    );
    expect(
      samples.every((s, j) => !j || s.values[i] >= samples[j - 1].values[i]),
    ).toBe(true);
    const widths = samples.map((s) => s.x[i]);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await stats.evaluate((el) => el.scrollIntoView());
  await expect(stats).toHaveAttribute("data-phase", "complete");
  await expect(digits).toHaveText(["680", "2.5", "800", "4"]);
});

test("a live motion preference change settles the active counter and camera", async ({
  page,
}) => {
  await page.goto("?lang=en#/");
  const stats = page.locator(".stats");
  await stats.evaluate((el) => el.scrollIntoView());
  await expect(stats).toHaveAttribute("data-phase", "playing");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stats).toHaveAttribute("data-phase", "complete");
  await expect(stats.locator("[data-count]")).toHaveText([
    "680",
    "2.5",
    "800",
    "4",
  ]);
  await expect(stats.locator(".tail-study img")).toHaveCSS("transform", "none");
  await expect(page.locator(".poster h1")).toHaveCSS("animation-name", "none");
});

test("a held dissolve is reversible, and leaves only the next plate visible", async ({
  page,
}) => {
  await page.goto("?lang=en#/");
  const film = page.locator(".sequence");
  const go = (progress: number) =>
    film.evaluate((el, n) => {
      const pin = el.firstElementChild!;
      scrollTo(
        0,
        scrollY +
          el.getBoundingClientRect().top +
          (el.clientHeight - pin.clientHeight) * n,
      );
    }, progress);
  await go(0);
  await expect(film.locator(".shot[data-ready=true]")).toHaveCount(4);
  const image = film.locator(".shot-1");
  const visible = film.locator(".shot:visible");
  await go(1 / 6);
  await expect(visible).toHaveCount(2);
  await expect(image).toHaveCSS("mask-image", /linear-gradient/);
  const middle = await image.evaluate((el) => el.style.transform);
  await go(1 / 3);
  await expect(visible).toHaveCount(1);
  await expect(image).toBeVisible();
  await expect(film.locator("h2")).toHaveText("Beyond motion.");
  await go(1 / 6);
  await expect(visible).toHaveCount(2);
  await expect
    .poll(() => image.evaluate((el) => el.style.transform))
    .toEqual(middle);
  await go(0);
  await expect(film.locator("h2")).toHaveText("Beyond appearance.");
  await expect(visible).toHaveCount(1);
});

test("photo depth follows scroll position and clears for reduced motion", async ({
  page,
}) => {
  await page.goto("?lang=en#/discover");
  const cover = page.locator(".design-cover");
  const move = (top: number) =>
    cover.evaluate(
      (el, fraction) =>
        scrollTo(
          0,
          scrollY + el.getBoundingClientRect().top - innerHeight * fraction,
        ),
      top,
    );
  const density = () =>
    cover.evaluate((el) => Number(el.style.getPropertyValue("--density") || 1));
  await move(-0.12);
  await expect.poll(density).toBeLessThan(1);
  await move(0.27);
  await expect.poll(density).toBe(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(cover.locator("img")).toHaveCSS("filter", "none");
});

test("formatting retains measurement precision without inventing values for model codes", () => {
  expect(counter("1,275.30")?.(0)).toBe("0.00");
  expect(counter("1,275.30")?.(0.7)).toMatch(/^1,\d{3}\.\d{2}$/);
  expect(counter("65.0%")?.(0.3)).toMatch(/^\d+\.\d%$/);
  expect(counter("65.0%")?.(1)).toBe("65.0%");
  expect(counter("2025")?.(1)).toBe("2025");
  expect(counter("Q6")).toBeUndefined();
  expect(counter("PPE")).toBeUndefined();
});

test("the second source recovers a missing compact chapter photograph", async ({
  page,
}) => {
  await page.route("**/compact/detail-wheel-640.webp", (req) => req.abort());
  await page.goto("?lang=en#/");
  const film = page.locator(".sequence");
  await film.evaluate((el) => el.scrollIntoView());
  const wheel = film.locator(".shot-1");
  await expect(wheel).toHaveAttribute("data-ready", "true");
  await expect(wheel.locator("img")).not.toHaveAttribute("srcset", /.+/);
  await expect
    .poll(() =>
      wheel
        .locator("img")
        .evaluate((img) => (img as HTMLImageElement).currentSrc),
    )
    .toMatch(/\/detail-wheel\.webp$/);
});

test("the full-width showroom never widens the page during entry or exit", async ({
  page,
}) => {
  await page.goto("?lang=zh-CN#/");
  await page.evaluate(() => document.fonts.ready);
  const stage = page.locator(".showroom");
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    for (const edge of ["entry", "exit"]) {
      const offset = await stage.evaluate(async (el, edge) => {
        const box = el.getBoundingClientRect();
        const y = edge === "entry" ? innerHeight - 54 : 54 - box.height;
        window.scrollTo(0, scrollY + box.top - y);
        for (let frame = 0; frame < 5; frame++)
          await new Promise(requestAnimationFrame);
        return [
          Number((el as HTMLElement).style.getPropertyValue("--depth")),
          document.documentElement.scrollWidth - innerWidth,
        ];
      }, edge);
      expect(offset[0]).toBeGreaterThan(1);
      expect(offset[1]).toBe(0);
    }
  }
});
