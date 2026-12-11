import { expect, test } from "@playwright/test";

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  reducedMotion: "no-preference",
});

test("a slow cover keeps the current image and rapid selections settle", async ({
  page,
}) => {
  await page.goto("?lang=en#/");
  const cover = page.locator(".poster-art");
  const current = cover.locator('[data-frame="current"]');
  const q6 = page.getByRole("button", { name: "Show Audi electric story" });
  const rs = page.getByRole("button", { name: "Show Audi Sport story" });
  const concept = page.getByRole("button", {
    name: "Show Future design story",
  });
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/poster-q6*", async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await q6.click();
    await expect(q6).toHaveAttribute("aria-pressed", "true");
    await expect(cover.locator('[data-frame="pending"]')).toHaveAttribute(
      "data-photo",
      "1",
    );
    await expect(current).toHaveAttribute("data-photo", "0");
    await expect(page.locator(".poster h1")).toHaveText(
      "Progress in its purest form.",
    );

    await concept.click();
    await expect(current).toHaveAttribute("data-photo", "2");
    await expect(page.locator(".poster h1")).toHaveText(
      "The shape of tomorrow.",
    );
    await rs.click();
    await expect(current).toHaveAttribute("data-photo", "0");
    await expect(cover.locator(".photo-frame")).toHaveCount(1);
  } finally {
    release();
  }
});

test("model filters animate out and restore focus, including when motion is reduced", async ({
  page,
}) => {
  await page.goto("?lang=en#/models");
  const open = page.getByRole("button", { name: "Filters", exact: true });
  const sheet = page.getByRole("dialog", { name: "Model filters" });
  await open.click();
  await expect(sheet).toBeVisible();
  const closing = await sheet.evaluate(async (dialog) => {
    const button =
      dialog.querySelector<HTMLButtonElement>(".sheet-head button");
    button?.click();
    await new Promise(requestAnimationFrame);
    return {
      modal: dialog.matches(":modal"),
      animation: getComputedStyle(dialog).animationName,
    };
  });
  expect(closing).toEqual({ modal: true, animation: "dialog-out" });
  await expect(sheet).toHaveCount(0);
  await expect(open).toBeFocused();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await open.click();
  await expect(sheet).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(open).toBeFocused();
});

test("material transitions keep controls usable and reduce motion drops the old frame", async ({
  page,
}) => {
  await page.goto("?lang=en#/configure");
  const stage = page.locator(".material-photo");
  await expect(stage.locator(".material-current")).toHaveAttribute(
    "src",
    /front-green-graphite/,
  );
  const blend = stage.evaluate(
    (node) =>
      new Promise<boolean>((resolve) => {
        const timeout = window.setTimeout(() => resolve(false), 5000);
        node.addEventListener(
          "animationstart",
          (event) => {
            if (event.animationName !== "material-reveal") return;
            clearTimeout(timeout);
            resolve(node.querySelectorAll("img").length === 2);
          },
          { once: true },
        );
      }),
  );
  await page.getByRole("button", { name: "Carmine red", exact: true }).click();
  expect(await blend).toBe(true);
  await expect(stage.locator("img")).toHaveCount(1);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Silver", exact: true }).click();
  await expect(stage.locator(".material-current")).toHaveAttribute(
    "src",
    /front-silver-graphite/,
  );
  await expect(stage.locator("img")).toHaveCount(1);
});

test("the current page stays visible while a new route loads", async ({
  page,
}) => {
  await page.goto("?lang=en#/models");
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/assets/Stories-*.js", async (route) => {
    await gate;
    await route.continue();
  });
  try {
    const model = page.getByRole("link", {
      name: "Explore model",
      exact: true,
    });
    await Promise.all([
      page.waitForRequest("**/assets/Stories-*.js"),
      model.click(),
    ]);
    await expect(page.locator("main h1")).toHaveText("Explore the range.");
    await expect(page.locator("main .loader")).toHaveCount(0);
    release();
    await expect(page.locator("main h1")).toContainText("A5");
    await expect(page.locator("main .page-enter")).toHaveCSS(
      "animation-name",
      "page-arrive",
    );
  } finally {
    release();
  }
});
