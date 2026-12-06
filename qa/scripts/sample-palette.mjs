import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
const b64 = readFileSync(process.argv[2]).toString('base64')
const br = await chromium.launch(); const p = await br.newPage()
const res = await p.evaluate(async (b64) => {
  const img = new Image(); img.src = 'data:image/jpeg;base64,' + b64; await img.decode()
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
  const x = c.getContext('2d'); x.drawImage(img, 0, 0)
  const avg = (x0,y0,x1,y1) => { const d = x.getImageData(x0,y0,x1-x0,y1-y0).data; let r=0,g=0,b=0,n=0; for (let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];n++} const h=v=>Math.round(v/n).toString(16).padStart(2,'0'); return '#'+h(r)+h(g)+h(b) }
  return { w: img.width, h: img.height, navy: avg(160,480,300,520), gold: avg(160,650,260,690), gold2: avg(480,760,580,800), ivory: avg(160,830,260,870), ivory2: avg(480,950,580,980) }
}, b64)
console.log(res); await br.close()
