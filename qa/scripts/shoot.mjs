// Usage: node qa/scripts/shoot.mjs <outDir> [baseUrl]
// Full-page screenshots of every live page at mobile (393x852) and desktop (1440x900).
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const out = process.argv[2] || 'qa/before'
const base = process.argv[3] || 'http://localhost:8136'
export const PAGES = { home: '/', services: '/services', carpet: '/services/carpet-cleaning', privacy: '/legal/privacy', terms: '/legal/terms', '404': '/this-page-does-not-exist' }
const VIEWPORTS = { 'mobile-393x852': { width: 393, height: 852, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, 'desktop-1440x900': { width: 1440, height: 900 } }

mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
  const { width, height, ...rest } = vp
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', ...rest })
  const page = await ctx.newPage()
  for (const [name, path] of Object.entries(PAGES)) {
    await page.goto(base + path, { waitUntil: 'networkidle' }).catch(() => {})
    // Scroll through to trigger lazy content, then back to top.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)) } window.scrollTo(0, 0) })
    await page.waitForTimeout(400)
    const file = `${out}/${name}-${vpName}.png`
    await page.screenshot({ path: file, fullPage: true })
    console.log(file)
  }
  await ctx.close()
}
await browser.close()
