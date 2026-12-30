import { test, expect } from "@playwright/test";
test.use({ reducedMotion: "reduce" });
for (const width of [360, 1440]) {
  test("Collection to demo checkout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    const errors = [],
      requests = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (r.method() !== "GET") requests.push(r.url());
    });
    await page.goto("/#/bo-suu-tap");
    await expect(page.locator(".collection")).toHaveCount(3);
    await page.locator(".collection").last().click();
    await page.locator(".tile a").click();
    await page.locator("[data-fit=M]").click();
    await page.locator("#addProduct").click();
    await page.locator("#goBag").click();
    await page.locator("[data-more]").click();
    await expect(page.locator("#page aside")).toContainText("790.000");
    await page.locator('#page a[href="#/dat-hang"]').click();
    await expect(page.locator("#total")).toHaveText("820.000 ₫");
    await page.locator("#buyer").fill("Khách thử");
    await page.locator("#phone").fill("0900000000");
    await page.locator("#checkout button[type=submit]").click();
    await expect(page.locator("#address")).toBeFocused();
    await page.locator("#delivery").selectOption("pickup");
    await expect(page.locator("#total")).toHaveText("790.000 ₫");
    await expect(page.locator("#address")).toBeHidden();
    await page.locator("#checkout button[type=submit]").click();
    await expect(page.locator("#page h1")).toContainText("Hoàn tất");
    await expect(page.locator("#count")).toHaveText("0");
    expect(
      await page.evaluate(() => JSON.stringify(localStorage)),
    ).not.toContain("0900000000");
    expect(requests).toEqual([]);
    expect(errors).toEqual([]);
  });
}
test("Favorites, size changes and merging identical lines", async ({
  page,
}) => {
  await page.goto("/#/lookbook");
  await page.locator(".editorial a").first().click();
  await page.locator(".save-look").click();
  await page.locator('footer a[href="#/yeu-thich"]').click();
  await expect(page.locator(".tile")).toHaveCount(1);
  await page.locator(".tile a").click();
  for (const s of ["S", "M"]) {
    await page.locator("[data-fit=" + s + "]").click();
    await page.locator("#addProduct").click();
  }
  await page.locator("#goBag").click();
  await page.locator("[data-resize]").first().selectOption("M");
  await expect(page.locator(".item")).toHaveCount(1);
  await expect(page.locator("#page aside")).toContainText("500.000");
  await page.reload();
  await expect(page.locator("#count")).toHaveText("2");
  await page.locator("[data-delete]").click();
  await expect(page.locator(".empty")).toBeVisible();
});
test("Info pages, empty checkout and bad links fit at 360px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const route of [
    "gioi-thieu",
    "cua-hang",
    "chinh-sach",
    "dat-hang",
    "yeu-thich",
    "p/100",
    "bo-suu-tap/invalid",
    "lookbook",
  ]) {
    await page.goto("/#/" + route);
    await expect(page.locator("#page h1")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(360);
  }
});
