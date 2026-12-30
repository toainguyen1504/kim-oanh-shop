import { createServer } from "vite";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const server = await createServer({
    server: { host: "127.0.0.1", port: 5189, strictPort: true },
  });
  await server.listen();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:5189/muse.html");
    await page.locator("#original canvas").waitFor();
    await page.locator("#candidate canvas").waitFor();
    assert(
      !(await page.locator("#original canvas").screenshot()).equals(
        await page.locator("#candidate canvas").screenshot(),
      ),
    );
    const input = page.locator("input");
    await input.setInputFiles({
      name: "invalid.glb",
      mimeType: "model/gltf-binary",
      buffer: Buffer.from("bad"),
    });
    await page.getByText(/Không đọc được/).waitFor();
    // Exercise the local file path with a known fixture, not a production avatar.
    await input.setInputFiles("public/assets/velvet.glb");
    await page.locator("#candidate canvas").waitFor();
    await page.getByText("Nhân vật thử", { exact: true }).waitFor();
    for (const width of [1366, 360]) {
      await page.setViewportSize({ width, height: 800 });
      await page.getByText("Trước", { exact: true }).click();
      const before = await page.locator("#candidate canvas").screenshot();
      await page.getByText("Nghiêng", { exact: true }).click();
      assert(
        !before.equals(await page.locator("#candidate canvas").screenshot()),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await page.locator("#use").click();
    await page.waitForURL("**/#/p/2");
    await page.reload();
    await page.getByRole("button", { name: "Xoay 360°", exact: true }).click();
    await page.locator('#turntable canvas[aria-label^="Nhân vật"]').waitFor();
    await page.getByText("Đổi hoặc xóa mẫu").click();
    await page.locator("#clear").click();
    await page.waitForFunction(() => document.querySelector("#clear")?.hidden);
    await page.getByText("Mở trang đầm nhung đỏ").click();
    await page.getByRole("button", { name: "Xoay 360°", exact: true }).click();
    await page.locator('#turntable canvas[aria-label^="Ma-nơ-canh"]').waitFor();
    assert.deepEqual(errors, []);
    console.log("KO Muse OK");
  } finally {
    await server.close();
  }
} finally {
  await browser.close();
}
