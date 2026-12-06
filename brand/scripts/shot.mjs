// Screenshot a local HTML file (review helper): node shot.mjs in.html out.png width
import { chromium } from '@playwright/test';
const [,, inp, out, w = 900] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 200 } });
await p.goto('file://' + inp); await p.screenshot({ path: out, fullPage: true }); await b.close();
