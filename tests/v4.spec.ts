import { test, expect } from "@playwright/test";

test("localized static routes, switching language, history and the old build URL", async ({
  page,
  request,
}) => {
  const map = await (await request.get("sitemap.xml")).text();
  expect(map.match(/<loc>/g)).toHaveLength(32);
  const html = await (await request.get("zh-CN/models/q6/")).text();
  expect(html).toContain("application/ld+json");
  expect(html).toContain('hreflang="en"');
  expect(html).toContain("奥迪 Q6 e-tron");
  await page.goto("zh-CN/models/q6/");
  await expect(page.locator(".model-layout h1")).toContainText("奥迪");
  await page.locator(".language-toggle").click();
  await expect(page).toHaveURL(/\/en\/models\/q6\/$/);
  await page.reload();
  await page.locator(".crumb").click();
  await expect(page).toHaveURL(/\/en\/models\/$/);
  await expect(page.locator(".showroom h3")).toHaveText("Audi A5");
  await page.goBack();
  await expect(page.locator(".model-layout h1")).toHaveText("Audi Q6 e-tron");
  await page.goto("?lang=en#/configure?paint=red&wheel=silver&trim=cognac");
  await expect(page.locator(".finish-name")).toHaveText("Carmine red");
});

test("favourites, comparison limit, invalid IDs, launch data and sharing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("?lang=en#/models");
  const collect = page.locator(".collect");
  await collect.locator("button").first().click();
  await collect.locator("button").last().click();
  await page.reload();
  await page.locator(".fav-only").click();
  await expect(page.locator(".model-rail button")).toHaveCount(1);
  await collect.locator("button").first().click();
  await expect(page.locator(".empty-range")).toBeVisible();
  await page.getByRole("button", { name: "Show all models" }).click();
  await collect.locator("a").click();
  await expect(page.locator(".compare-cars a")).toHaveCount(1);
  const choices = page.locator(".choose-cars");
  await choices.getByText("Q6 e-tron").click();
  await choices.getByText("RS e-tron GT").click();
  await expect(choices.getByText("Q5")).toBeDisabled();
  await expect(page.locator(".dimensions table")).toContainText("680");
  await page.getByRole("button", { name: "Share comparison" }).click();
  await expect(page.locator(".copy-cars [role=status]")).toHaveText(
    /Link copied|Select and copy/,
  );
  await page.reload();
  await expect(page.locator(".envelopes figure")).toHaveCount(3);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBeTruthy();
  }
  await page.goto("?lang=en#/compare?cars=q6,invalid,q6,concept-c");
  await expect(page.locator(".compare-cars a")).toHaveCount(2);
  await expect(page.locator(".dimensions td").nth(1)).toHaveText("—");
});

test("six engineering controls change the drawing or readout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("?lang=en#/technology");
  const labs = page.locator(".lab");
  await expect(labs).toHaveCount(6);
  for (const i of [0, 2, 5]) {
    const el = labs.nth(i);
    const svg = el.locator("svg");
    const before = await svg.innerHTML();
    await el.locator("input").press("ArrowRight");
    await expect.poll(() => svg.innerHTML()).not.toBe(before);
  }
  await labs.nth(1).getByText("DC charge").click();
  await expect(labs.nth(1).locator("svg")).toContainText("DC");
  await labs.nth(3).getByText("Blades").click();
  await expect(labs.nth(3).locator(".diode").first()).toHaveAttribute(
    "stroke-width",
    "5",
  );
  await labs.nth(4).getByText("Climate").click();
  await labs.nth(4).getByRole("button", { name: "Warmer" }).click();
  await expect(labs.nth(4).locator(".lab-readout")).toContainText("22");
});

test("the sequence respects reduced motion, skips and keeps model navigation", async ({
  page,
}) => {
  await page.goto("?lang=en#/");
  await page.locator(".scene-index button").nth(2).click();
  await expect(page.locator(".scene-copy h2")).toHaveText("A line of light.");
  await expect(page.locator(".shot-2")).toHaveCSS("transform", "none");
  await page.locator(".scene-copy a").click();
  await expect(page.locator(".model-layout h1")).toContainText("e-tron GT");
  await page.goBack();
  await expect(page.locator(".scene-copy h2")).toHaveText("A line of light.");
});

test("renderer is opt-in and disabled WebGL returns to the original finish", async ({
  page,
}) => {
  const assets: string[] = [];
  page.on("request", (r) => assets.push(r.url()));
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...args: unknown[]
    ) {
      return kind === "webgl2"
        ? null
        : Reflect.apply(get, this, [kind, ...args]);
    } as typeof get;
  });
  await page.goto("?lang=en#/configure");
  await page.locator(".swatch").last().click();
  await expect(page.locator(".finish-name")).toHaveText("Carmine red");
  expect(
    assets.some((url) => /stage-.*js|\.hdr$|\.glb$/.test(url)),
  ).toBeFalsy();
  await page.locator(".open-light").click();
  await page.locator(".room-fail button").click();
  await expect(page.locator(".finish-name")).toHaveText("Carmine red");
  await expect(page.locator(".open-light")).toBeFocused();
});

test("shared model transition resolves after navigation with motion enabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("?lang=en#/models");
  await page.locator(".showroom-copy a").click();
  await expect(page.locator(".model-layout h1")).toHaveText("Audi A5");
  await expect(page.locator("html")).not.toHaveAttribute("data-transfer", /.+/);
  await page.goBack();
  await expect(page.locator(".showroom h3")).toHaveText("Audi A5");
});

test("slow photography credits cannot move a lighting row under the pointer", async ({
  page,
}) => {
  let resume = () => {};
  const ready = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route("**/media/credits.json", async (route) => {
    await ready;
    await route.continue();
  });
  await page.goto("?lang=en#/credits");
  try {
    await expect(page.locator(".info-page [role=status]")).toBeVisible();
    await expect(page.locator(".credit-list summary")).toHaveCount(0);
  } finally {
    resume();
  }
  await page.locator(".credit-list summary").first().click();
  await expect(
    page.getByRole("link", { name: "Original photograph", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Studio Small 08", { exact: false }).first(),
  ).toBeVisible();
});
