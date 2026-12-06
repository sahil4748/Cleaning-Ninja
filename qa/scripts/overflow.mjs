// Usage: node qa/scripts/overflow.mjs  (server on :8136) - reports horizontal overflow per page/width
import { chromium } from '@playwright/test'
const P=['/','/services','/services/carpet-cleaning','/legal/privacy','/legal/terms','/this-page-does-not-exist']
const b=await chromium.launch()
for (const w of [320,375,393,1920]) { const c=await b.newContext({viewport:{width:w,height:800},reducedMotion:'reduce'}); const p=await c.newPage()
 for (const u of P){ await p.goto('http://localhost:8136'+u,{waitUntil:'networkidle'}).catch(()=>{}); const r=await p.evaluate(()=>{const o=[];for(const e of document.querySelectorAll('body *')){const x=e.getBoundingClientRect(); if(x.right>innerWidth+1&&x.width>0&&getComputedStyle(e).position!=='fixed') o.push(e.tagName+'.'+(e.className?.baseVal??e.className).toString().slice(0,40)+':'+Math.round(x.right))} return [document.documentElement.scrollWidth, innerWidth, o.slice(0,4)]}); console.log(w,u,r[0],r[1],r[0]>r[1]?'OVERFLOW':'ok', r[2].join(' | ')) }
 await c.close() }
await b.close()
