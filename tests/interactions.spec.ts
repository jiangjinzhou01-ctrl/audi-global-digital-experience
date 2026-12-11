import { expect, test, type Page } from "@playwright/test";

async function swipeLeft(page: Page, selector: string) {
  const surface = page.locator(selector);
  await surface.dispatchEvent("touchstart", {
    touches: [{ identifier: 1, clientX: 240, clientY: 160 }],
  });
  await surface.dispatchEvent("touchend", {
    changedTouches: [{ identifier: 1, clientX: 90, clientY: 162 }],
  });
}

for (const mobile of [true, false]) {
  test.describe(mobile ? "handheld" : "desktop", () => {
    test.use({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      hasTouch: mobile,
    });
    test("stories, showroom, filters, bilingual search and history", async ({
      page,
    }) => {
      await page.goto("?lang=en#/");
      const rangeTop = () =>
        page
          .locator("#range")
          .evaluate((el) =>
            Math.round(el.getBoundingClientRect().top + scrollY),
          );
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const initial = await rangeTop();
      for (const [index, name] of [
        "Audi electric",
        "Future design",
        "Audi Sport",
      ].entries()) {
        const tab = page.getByRole("button", {
          name: "Show " + name + " story",
        });
        if (mobile && index === 0) await swipeLeft(page, ".poster");
        else await tab.click();
        await expect(tab).toHaveAttribute("aria-pressed", "true");
        await expect.poll(rangeTop).toBe(initial);
      }
      await page.goto("?lang=en#/models");
      if (mobile) {
        await page
          .getByRole("group", { name: "Choose a model" })
          .getByRole("button", { name: /Concept C/ })
          .click();
        await expect(page.locator(".showroom h3")).toContainText("Concept C");
        await swipeLeft(page, ".showroom");
        await expect(page.locator(".showroom h3")).toContainText("A5");
        await page.getByRole("button", { name: "Filters" }).click();
      }
      await page
        .getByLabel("Powertrain", { exact: true })
        .selectOption("Electric");
      await page.getByLabel("Series", { exact: true }).selectOption("Q");
      if (mobile)
        await page.getByRole("button", { name: /View results/ }).click();
      await expect(page.locator(".showroom h3")).toContainText("Q6");
      await page.locator(".language-toggle").click();
      await expect(page.locator(".showroom h3")).toHaveText("奥迪 Q6 e-tron");
      await page.locator(".language-toggle").click();
      if (mobile) await page.getByRole("button", { name: "Filters" }).click();
      await page.getByLabel("Series", { exact: true }).selectOption("A");
      if (mobile)
        await page.getByRole("button", { name: /View results/ }).click();
      await expect(page.getByText("No matching models")).toBeVisible();
      await page.getByRole("button", { name: "Show all models" }).click();
      await page.getByRole("button", { name: "Search", exact: true }).click();
      await page.getByRole("textbox").fill("no matching vehicle 123");
      await expect(page.getByText("0 results")).toBeVisible();
      await page.getByRole("textbox").fill("纯电");
      await page
        .getByRole("dialog")
        .getByRole("link", { name: /Audi Q6/ })
        .click();
      await expect(page.locator("h1")).toContainText("Q6");
      await page.goBack();
      await expect(page.locator("h1")).toHaveText("Explore the range.");
      const menu = page.getByRole("button", { name: "Open menu" });
      await menu.click();
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await page.locator(".language-toggle").click();
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    });

    test("all 14 material views, saved pair, share and reset", async ({
      page,
      browser,
    }) => {
      await page.goto("?lang=en#/configure");
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const frame = page.locator(".material-current");
      for (const [paint, color] of [
        ["green", "Bedford green"],
        ["silver", "Silver"],
        ["red", "Carmine red"],
      ]) {
        await button("Paint").click();
        await button(color).click();
        await button("Wheels").click();
        for (const [wheel, finish] of [
          ["graphite", "Graphite"],
          ["silver", "Bright machined"],
        ]) {
          await button(finish).click();
          for (const view of ["Front", "Rear"]) {
            await button(view).click();
            await expect(frame).toHaveAttribute(
              "src",
              new RegExp(
                view.toLowerCase() + "-" + paint + "-" + wheel + "\\.webp$",
              ),
            );
            expect(
              await frame.evaluate(async (img) => {
                await (img as HTMLImageElement).decode();
                return (img as HTMLImageElement).naturalWidth;
              }),
            ).toBeGreaterThan(0);
          }
        }
      }
      await button("Interior").click();
      for (const trim of ["Anthracite", "Cognac"]) {
        await button(trim).click();
        await expect(frame).toHaveAttribute(
          "src",
          new RegExp("interior-" + trim.toLowerCase() + "\\.webp$"),
        );
      }
      await button("Configuration summary").click();
      await expect(page.locator(".summary-list")).toContainText("Cognac");
      await button("Save, compare & share").click();
      await button("Save current finish").first().click();
      const url = await page.getByLabel("Share current finish").inputValue();
      await button("Copy link").click();
      await expect(page.locator(".studio-status")).toHaveText(
        /Link copied|Select and copy/,
      );
      await page.keyboard.press("Escape");
      await button("Reset configuration").click();
      await button("Save, compare & share").click();
      await button("Save current finish").click();
      await expect(page.locator(".study-pair .different")).toHaveCount(6);
      await button("Apply study").first().click();
      await page.reload();
      await expect(button("Carmine red")).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await button("Save, compare & share").click();
      await expect(button("Apply study")).toHaveCount(2);
      await button("Remove").first().click();
      await expect(button("Apply study")).toHaveCount(1);
      const fresh = await browser.newPage();
      try {
        await fresh.goto(url);
        await expect(
          fresh.getByRole("button", { name: "Carmine red", exact: true }),
        ).toHaveAttribute("aria-pressed", "true");
        await fresh
          .getByRole("button", { name: "Configuration summary" })
          .click();
        await expect(fresh.locator(".summary-list")).toContainText("Cognac");
      } finally {
        await fresh.close();
      }
    });

    test("editorial lightbox, credits and unknown route", async ({ page }) => {
      await page.goto("?lang=en#/technology");
      const trigger = page.locator(".gallery-grid button").first();
      await trigger.click();
      const viewer = page.getByRole("dialog");
      await expect(viewer).toContainText("1 / 2");
      await page.keyboard.press("ArrowRight");
      await expect(viewer).toContainText("2 / 2");
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await page.goto("?lang=en#/credits");
      await page.locator(".credit-list summary").first().click();
      await expect(
        page
          .locator("details[open]")
          .getByRole("link", { name: "Original photograph", exact: true }),
      ).toBeVisible();
      await page.goto("?lang=en#/missing");
      await expect(page.locator("h1")).toHaveText("Page not found.");
      await page.getByRole("link", { name: "Return to Audi" }).click();
      await expect(page.locator(".hero,.poster")).toBeVisible();
    });
  });
}

test("invalid persisted data and blocked storage", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "audi-material-study",
      '{"paint":["red"],"wheel":"silver","trim":"cognac"}',
    );
    localStorage.setItem("audi-material-studies-v3", "{");
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage unavailable", "QuotaExceededError");
    };
  });
  await page.goto("?lang=en#/configure?paint=invalid");
  await expect(
    page.getByRole("button", { name: "Bedford green", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Save, compare & share" }).click();
  await expect(page.getByText("Empty slot")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Save current finish" })
    .first()
    .click();
  await expect(page.locator(".studio-status")).toContainText(
    "Device storage is unavailable",
  );
});

test("failed preview preserves the previous frame and can retry", async ({
  page,
}) => {
  await page.goto("?lang=en#/configure");
  const frame = page.locator(".material-current");
  await expect(frame).toHaveAttribute("src", /front-green-graphite/);
  await page.route("**/config/front-red-graphite.webp", (route) =>
    route.abort(),
  );
  await page.getByRole("button", { name: "Carmine red", exact: true }).click();
  const retry = page.getByRole("button", { name: "Retry" });
  await expect(retry).toBeVisible();
  await expect(frame).toHaveAttribute("src", /front-green-graphite/);
  await page.unroute("**/config/front-red-graphite.webp");
  await retry.click();
  await expect(frame).toHaveAttribute("src", /front-red-graphite/);
});

test("lazy route error and refresh", async ({ page }) => {
  await page.route("**/assets/Stories-*.js", (route) => route.abort());
  await page.goto("?lang=en#/sport");
  await expect(page.getByRole("alert")).toContainText(
    "This page could not be loaded.",
  );
  await page.unroute("**/assets/Stories-*.js");
  await page.getByRole("button", { name: "Reload page" }).click();
  await expect(page.locator("main h1")).toHaveText("Born on the track.");
});
