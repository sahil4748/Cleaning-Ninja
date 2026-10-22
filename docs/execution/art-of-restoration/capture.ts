import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
async function main() {
  const out = "docs/execution/art-of-restoration/screenshots";
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const report = [];
  for (const width of [390, 768, 1440]) {
    const page = await browser.newPage({
      viewport: {
        width,
        height: width === 1440 ? 1000 : width === 768 ? 1024 : 844,
      },
    });
    const errors: string[] = [];
    const failed: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("response", (r) => {
      if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
    });
    await page.goto("http://127.0.0.1:8136/services");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll(".ar-hero img")).every(
        (i) => (i as HTMLImageElement).complete,
      ),
    );
    const v = page.locator(".ar-hero video");
    await page.waitForFunction(() => {
      const v = document.querySelector(".ar-hero video") as HTMLVideoElement;
      return (
        v.readyState >= 2 &&
        v.currentTime > 1 &&
        getComputedStyle(v).opacity === "1"
      );
    });
    await page.screenshot({ path: `${out}/hero-${width}.jpg`, quality: 90 });
    for (const sel of [
      "#collection",
      "#carpet-film",
      ".ar-approach",
      "#packages",
      "#quote",
      ".ar-footer",
    ]) {
      await page.locator(sel).scrollIntoViewIfNeeded();
      await page.waitForTimeout(1100);
      await page.screenshot({
        path: `${out}/${sel.replace(/[.#]/g, "")}-${width}.jpg`,
        quality: 86,
      });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({
      path: `${out}/full-${width}.jpg`,
      fullPage: true,
      quality: 87,
    });
    report.push({
      width,
      errors,
      failed,
      overflow: await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      height: await page.evaluate(() => document.documentElement.scrollHeight),
    });
    await page.close();
  }
  await browser.close();
  await fs.writeFile(
    "docs/execution/art-of-restoration/visual-results.json",
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report));
}
void main();
