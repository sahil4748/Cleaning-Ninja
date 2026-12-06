// Quick viewport (not full-page) or full-page shots for iteration.
// Usage: node qa/scripts/snap.mjs <path> <outPrefix> [w=393] [h=852] [full=0] [scrollY...]
import { chromium } from '@playwright/test'
const [path, out, w = '393', h = '852', full = '0', ...ys] = process.argv.slice(2)
const browser = await chromium.launch()
const mobile = Number(w) < 768
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, reducedMotion: process.env.RM ? 'reduce' : 'no-preference' })
const page = await ctx.newPage()
await page.goto('http://localhost:8136' + path, { waitUntil: 'networkidle' }).catch(() => {})
await page.waitForTimeout(800)
const sw = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])
console.log('scrollWidth/innerWidth', sw)
if (full === '1') { await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 50)) } window.scrollTo(0, 0) }); await page.waitForTimeout(500); await page.screenshot({ path: `${out}.png`, fullPage: true }) }
else if (!ys.length) await page.screenshot({ path: `${out}.png` })
for (const y of ys) { await page.evaluate((y) => window.scrollTo(0, y === 'end' ? document.body.scrollHeight : +y), y); await page.waitForTimeout(900); await page.screenshot({ path: `${out}-${y}.png` }) }
await browser.close()
