// Render SVG strings / HTML to PNG with Playwright Chromium (no extra deps).
import { chromium } from '@playwright/test';

let browser;
export async function getBrowser() {
  if (!browser) browser = await chromium.launch();
  return browser;
}
export async function closeBrowser() {
  if (browser) await browser.close();
  browser = undefined;
}

// svg: full svg markup; w,h: output pixel size; bg: css colour or null for transparent
export async function renderSvg(svg, w, h, out, { bg = null } = {}) {
  const b = await getBrowser();
  const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const sized = svg.replace('<svg ', `<svg width="${w}" height="${h}" `);
  await page.setContent(
    `<!doctype html><html><head><style>html,body{margin:0;padding:0;background:${bg ?? 'transparent'}}svg{display:block}</style></head><body>${sized}</body></html>`
  );
  await page.screenshot({ path: out, omitBackground: !bg, clip: { x: 0, y: 0, width: w, height: h } });
  await page.close();
}

export async function renderHtml(html, w, h, out, scale = 1) {
  const b = await getBrowser();
  const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: out, fullPage: true });
  await page.close();
}
