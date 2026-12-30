import { test, expect } from "@playwright/test";
for (const width of [360, 768, 1440]) {
  test("Browse, filter and manage bag at " + width, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const click = (s) => page.locator(s).first().click();
    await expect(page.locator("article")).toHaveCount(6);
    await click('[data-slide="1"]');
    await expect(page.locator("#current")).toHaveText("02");
    await click("[data-action=search]:visible");
    await page.locator("input").fill("dam nhung");
    await expect(page.locator("#results .line")).toHaveCount(1);
    await click("#results button");
    await expect(page.locator("[data-size=L]")).toBeDisabled();
    await expect(page.locator("#add")).toBeDisabled();
    await click('[data-pic="1"]');
    await click("[data-size=M]");
    await click("#add");
    await expect(page.locator("#count")).toHaveText("1");
    await page.reload();
    await click("[data-action=bag]");
    await click("[data-inc]");
    await expect(page.locator("#content")).toContainText("790.000");
    await click("[data-remove]");
    await page.keyboard.press("Escape");
    await click('[data-like="0"]');
    await click("[data-action=likes]");
    await expect(page.locator(".line")).toHaveCount(1);
    await click(".line [data-like]");
    await page.keyboard.press("Escape");
    await click('[data-tab="2"]');
    await click("[data-action=filter]");
    await page.locator("[name=size]").selectOption("L");
    await click("form .cta");
    await expect(page.locator("article")).toHaveCount(0);
    await click("#summary button");
    await click('[data-rack="1"]');
    await expect(page.locator("#piece")).toContainText("tweed");
    await expect(page.locator("#fallback")).toBeVisible();
    await click('[data-look="1"]');
    await expect(page.locator("#lookCta")).toHaveText("Xem đầm");
    await click("[data-action=lookDetail]");
    await expect(page.locator("#title")).toContainText("Đầm");
    await page.keyboard.press("Escape");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    expect(errors).toEqual([]);
  });
}
test("WebGL rail and bag animation", async ({ page }) => {
  await page.goto("/");
  await page.locator("#closet").scrollIntoViewIfNeeded();
  await expect(page.locator("canvas")).toBeVisible({ timeout: 10000 });
  await page.locator('[data-rack="-1"]').click();
  await page.locator("#piece").click();
  await expect(page.locator("#title")).toContainText("biker");
  await page.locator("[data-size=S]").click();
  await page.locator("#add").click();
  await expect(page.locator("#count")).toHaveText("1");
  await expect(page.locator(".fly")).toHaveCount(0);
});

test("Menu, color + price, quick size and drawer", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-action=shopMenu]").click();
  await page.locator('#mega [data-category="1"]').click();
  await expect(page.locator("article")).toHaveCount(4);
  await page.locator("[data-action=filter]").click();
  await page.locator("select[name=color]").selectOption("Nâu camel");
  await page.locator("select[name=price]").selectOption("2");
  await page.locator("#filters .cta").click();
  await expect(page.locator("article")).toHaveCount(1);
  await page.locator('[data-quick="0"]').click();
  await page.locator("[data-variant=M]").click();
  await expect(page.locator("#count")).toHaveText("1");
  await page.locator("[data-action=bag]").click();
  await expect(page.locator(".bagDrawer")).toContainText("Cỡ M");
});
test("360 viewer returns to selected size", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.locator('.product[data-id="2"]').click();
  await page.locator("[data-size=M]").click();
  await page.locator("#rotateDress").click();
  await expect(page.locator("#turntable canvas")).toBeVisible();
  await page.locator(".turn button").last().click();
  await page.locator("#dressDetail").click();
  await expect(page.locator("[data-size=M]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("#add")).toBeEnabled();
});
test("Drag, zoom and switch to model", async ({ page }) => {
  await page.goto("/");
  await page
    .locator("#closet")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  const canvas = page.locator("#stage canvas");
  await expect(canvas).toBeVisible();
  const { x, y, width, height } = await canvas.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 - 125, y + height / 2, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator("#piece")).toContainText("tweed");
  await expect(page.locator("dialog")).not.toBeVisible();
  await page.locator("#zoom").click();
  await page.locator("#wear").click();
  await expect(page.locator(".worn")).toHaveAttribute("src", /look-1.webp/);
  await expect(page.locator("#zoom")).toHaveAttribute("aria-pressed", "true");
});
test("Fallback when WebGL is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind.startsWith("webgl") ? null : get.call(this, kind, ...args);
    };
  });
  await page.goto("/");
  await page.locator(".studio-tools [data-action=model]").click();
  await expect(page.locator("#turntable img")).toBeVisible();
  await page.locator("#dressDetail").click();
  await expect(page.locator("#title")).toContainText("Đầm");
});

test("Desktop menu closes when pointer leaves the header", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-action=shopMenu]").click();
  await expect(page.locator("#mega")).toBeVisible();
  await page.locator("#mega a").first().hover();
  await expect(page.locator("#mega")).toBeVisible();
  await page.mouse.move(50, 680);
  await expect(page.locator("#mega")).toBeHidden();
});
