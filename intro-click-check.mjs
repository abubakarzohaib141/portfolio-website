import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({channel:"chrome"});
try{
 const page = await browser.newPage({viewport:{width:1366,height:810}});
 await page.goto("http://localhost:3001",{waitUntil:"domcontentloaded"});
 await page.waitForTimeout(350);
 assert.equal(await page.locator(".site").getAttribute("data-opening"),"true");
 await page.mouse.click(300,300);
 await page.keyboard.press("Enter");
 await page.mouse.wheel(0,600);
 await page.waitForTimeout(450);
 assert.equal(await page.locator(".site").getAttribute("data-opening"),"true");
 assert.equal(await page.evaluate(()=>scrollY),0);
 await page.waitForTimeout(3100);
 assert.equal(await page.locator(".site").getAttribute("data-opening"),null);
 console.log("click, Enter and wheel did not skip the intro");
 await page.close();
}finally{await browser.close()}
