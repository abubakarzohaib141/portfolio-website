import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1366, 390, 768, 320]) {
    const page = await b.newPage({
      viewport: { width, height: width < 500 ? 844 : 810 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(5000);
    await page.goto(process.env.TEST_URL || "http://127.0.0.1:3220", {
      waitUntil: "networkidle",
    });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "work/home" + width + ".jpg" });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    if (width < 950) await page.getByLabel("Menu").click();
    await page.locator("nav a").first().click();
    await page.getByLabel("Use dark theme").click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: "work/dark" + width + ".jpg" });

    assert.equal(await page.locator(".workCard").count(), 9);
    await page.locator(".certs button").first().click();
    await page.getByLabel("Next certificate").click();
    assert.match(await page.locator("dialog strong").innerText(), /Level 1/);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog[open]").count(), 0);
    console.log(width, "passed");
    await page.close();
  }
} finally {
  await b.close();
}
