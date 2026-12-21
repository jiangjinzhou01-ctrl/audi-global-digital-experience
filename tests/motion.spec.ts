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
    await expect(page.locator(".poster h1")).toHaveText("Beyond form.");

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

test("the two saved finishes align under a keyboard and pointer controlled divider", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "audi-material-studies-v3",
      JSON.stringify({
        A: { paint: "green", wheel: "graphite", trim: "anthracite" },
        B: { paint: "red", wheel: "silver", trim: "cognac" },
      }),
    );
  });
  await page.goto("?lang=en#/configure");
  await page.locator(".studio-tools button").click();
  const dialog = page.getByRole("dialog");
  const split = dialog.getByRole("slider", { name: "Compare studies A and B" });
  const photos = dialog.locator('[data-frame="current"] img');
  await expect(photos).toHaveCount(2);
  await expect(photos.first()).toHaveAttribute("src", /front-green-graphite/);
  await expect(photos.last()).toHaveAttribute("src", /front-red-silver/);
  await split.press("ArrowRight");
  await expect(split).toHaveValue("51");
  await expect(photos.last()).toHaveCSS("clip-path", /51%/);
  const box = await split.boundingBox();
  if (!box) throw Error("Missing comparison control");
  await page.mouse.move(box.x + box.width * 0.51, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height / 2, {
    steps: 8,
  });
  await page.mouse.up();
  const value = Number(await split.inputValue());
  expect(value).toBeGreaterThan(15);
  expect(value).toBeLessThan(35);
  await dialog.getByRole("button", { name: "Rear", exact: true }).click();
  await expect(photos.last()).toHaveAttribute("src", /rear-red-silver/);
  await dialog.getByRole("button", { name: "Detail", exact: true }).click();
  await expect(photos.first()).toHaveAttribute("src", /interior-anthracite/);
  await expect(photos.last()).toHaveAttribute("src", /interior-cognac/);
  await expect(split).toHaveValue(String(value));
});

test("a failed showroom image never labels the previous car as the requested model", async ({
  page,
}) => {
  await page.goto("?lang=en#/models");
  const stage = page.locator(".showroom-photo");
  await page.route("**/a6-cut*", (route) => route.abort());
  await page.getByRole("button", { name: "Next model" }).click();
  const retry = stage.getByRole("button", { name: "Retry" });
  await expect(retry).toBeVisible();
  await expect(stage.locator('[data-frame="current"] img')).toBeHidden();
  await page.unroute("**/a6-cut*");
  await retry.click();
  await expect(stage.locator('[data-frame="current"] img')).toHaveAttribute(
    "src",
    /a6-cut/,
  );
  await expect(stage.locator(".photo-frame")).toHaveCount(1);
  await expect(retry).toHaveCount(0);
});

test("cancelled or vertical gestures reset the preview without changing story", async ({
  page,
}) => {
  await page.goto("?lang=en#/");
  const poster = page.locator(".poster");
  const touch = (x: number, y: number) => [
    { identifier: 1, clientX: x, clientY: y },
  ];
  await poster.dispatchEvent("touchstart", { touches: touch(230, 200) });
  await poster.dispatchEvent("touchmove", { touches: touch(120, 201) });
  await expect(poster).toHaveAttribute("data-dragging", "");
  await poster.dispatchEvent("touchcancel");
  await expect(poster).not.toHaveAttribute("data-dragging", "");
  await poster.dispatchEvent("touchstart", { touches: touch(230, 200) });
  await poster.dispatchEvent("touchmove", { touches: touch(220, 150) });
  await poster.dispatchEvent("touchend", { changedTouches: touch(120, 140) });
  await expect(poster.locator(".poster-pager button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await poster.dispatchEvent("touchstart", { touches: touch(230, 200) });
  await poster.dispatchEvent("touchmove", { touches: touch(120, 201) });
  await expect(poster).not.toHaveAttribute("data-dragging", "");
  await poster.dispatchEvent("touchend", { changedTouches: touch(120, 201) });
  await expect(poster.locator("h1")).toHaveText("Electric by design.");
});

test("all covers keep the four facts inside the viewport and the next section stationary", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("?lang=en#/");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [430, 932],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    for (const language of ["en", "zh-CN"]) {
      if ((await page.locator("html").getAttribute("lang")) !== language) {
        await page.locator(".language-toggle").click();
        await expect(page.locator("html")).toHaveAttribute("lang", language);
      }
      const rangeY = () =>
        page
          .locator("#range")
          .evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));
      const y = await rangeY();
      for (const n of [1, 2, 0]) {
        await page.locator(".poster-pager button").nth(n).click();
        await expect(
          page.locator(".poster-art [data-frame=current]"),
        ).toHaveAttribute("data-photo", String(n));
        expect(await rangeY()).toBe(y);
        const stats = await page.locator(".stat-value").evaluateAll((values) =>
          values.map((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.left >= 0 &&
              r.right <= innerWidth &&
              el.scrollWidth <= el.clientWidth + 1
            );
          }),
        );
        expect(stats).toEqual([true, true, true, true]);
      }
    }
  }
});

test("engineering detail viewer remembers its chapter and returns focus", async ({
  page,
}) => {
  await page.goto("?lang=en#/technology");
  const open = page.locator(".tech-expand").nth(3);
  await open.click();
  const viewer = page.getByRole("dialog");
  await expect(viewer).toContainText("4 / 6");
  await page.keyboard.press("ArrowRight");
  await expect(viewer).toContainText("5 / 6");
  await expect(viewer.locator('[data-frame="current"] img')).toHaveAttribute(
    "src",
    /cockpit/,
  );
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 900 });
  const desktopOpen = page.locator(".tech-expand");
  await expect(desktopOpen).toHaveCount(1);
  await desktopOpen.click();
  await expect(viewer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
});

test("the saved studies dialog keeps both columns and actions within a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript(() => {
    localStorage.setItem(
      "audi-material-studies-v3",
      JSON.stringify({
        A: { paint: "green", wheel: "graphite", trim: "anthracite" },
        B: { paint: "red", wheel: "silver", trim: "cognac" },
      }),
    );
  });
  await page.goto("?lang=en#/configure");
  await page.locator(".studio-tools button").click();
  const modal = page.getByRole("dialog");
  await expect(modal).toBeVisible();
  const layout = await modal.evaluate((d) => {
    const r = d.getBoundingClientRect();
    const apply = [...d.querySelectorAll(".study-pair .studio-action")].map(
      (b) => b.getBoundingClientRect().top,
    );
    return {
      fits:
        r.left > 0 &&
        r.right < innerWidth &&
        d.scrollWidth <= d.clientWidth + 1,
      aligned: Math.abs(apply[0] - apply[1]) < 1,
      rounded: parseFloat(getComputedStyle(d).borderTopLeftRadius) > 0,
    };
  });
  expect(layout).toEqual({ fits: true, aligned: true, rounded: true });
  await modal.getByRole("button", { name: "Remove" }).last().click();
  await expect(modal.getByRole("slider")).toHaveCount(0);
  await expect(modal.getByRole("button", { name: "Apply study" })).toHaveCount(
    1,
  );
  await page.keyboard.press("Escape");
  await expect(page.locator(".studio-tools button")).toBeFocused();
});
