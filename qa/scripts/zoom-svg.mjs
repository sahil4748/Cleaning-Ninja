import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
const [svgPath, out, w = '1600'] = process.argv.slice(2)
const svg = readFileSync(svgPath, 'utf8')
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 700 } })
await p.setContent(`<body style="margin:0;background:#888">${svg.replace('<svg', `<svg style="width:${w}px;height:auto;display:block"`)}</body>`)
await p.locator('svg').screenshot({ path: out }); await b.close()
