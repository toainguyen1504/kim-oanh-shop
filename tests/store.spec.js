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
