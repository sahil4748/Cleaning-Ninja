// Builds the winning concept ("Glint") into brand/final/ — SVG set, PNG/ICO set, OG image, brand sheet.
// Run: node brand/scripts/final.mjs   (Playwright Chromium, no extra deps)
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { C, f, wordSvg, sansLine, sparkle, contrast } from './lib.mjs';
import { glintG, glintWordmark, svgOpen, TRACK } from './marks.mjs';
import { renderSvg, renderHtml, closeBrowser } from './render.mjs';

const OUT = new URL('../final/', import.meta.url).pathname;
const PNG = OUT + 'png/';
mkdirSync(PNG, { recursive: true });
const write = (name, s) => writeFileSync(OUT + name, s + '\n');

// ---------------- colourways ----------------
const WAYS = {
  navy: { bg: C.navy, fg: C.ivory, spark: C.gold, rule: C.gold, tag: C.gold },
  ivory: { bg: C.ivory, fg: C.navy, spark: C.textGold, rule: C.textGold, tag: C.navy },
  goldIvory: { bg: null, fg: C.ivory, spark: C.gold, rule: C.gold, tag: C.gold },
  navyGold: { bg: null, fg: C.navy, spark: C.textGold, rule: C.textGold, tag: C.navy },
  monoNavy: { bg: null, fg: C.navy, spark: C.navy, rule: C.navy, tag: C.navy },
  monoWhite: { bg: null, fg: '#FFFFFF', spark: '#FFFFFF', rule: '#FFFFFF', tag: '#FFFFFF' },
};

const bgRect = (vb, bg) => (bg ? `<rect x="${f(vb[0])}" y="${f(vb[1])}" width="${f(vb[2])}" height="${f(vb[3])}" fill="${bg}"/>` : '');

function ruleWithLozenge(x0, x1, y, color, gapHalf = 11, lz = 4.2) {
  const m = (x0 + x1) / 2;
  return `<path fill="${color}" d="M${f(x0)} ${f(y - 0.65)}H${f(m - gapHalf)}V${f(y + 0.65)}H${f(x0)}ZM${f(m + gapHalf)} ${f(y - 0.65)}H${f(x1)}V${f(y + 0.65)}H${f(m + gapHalf)}ZM${f(m)} ${f(y - lz)}L${f(m + lz)} ${f(y)}L${f(m)} ${f(y + lz)}L${f(m - lz)} ${f(y)}Z"/>`;
}
function taglineFit(str, width, color, track = 4.2, sw = 0.9) {
  const t = sansLine(str, track, sw);
  const s = width / t.width;
  return { svg: `<g transform="scale(${f(s)})" stroke="${color}">${t.body}</g>`, h: 10 * s };
}

// ---------------- horizontal logo: glint wordmark / rule / tagline ----------------
function horizontal(way) {
  const w = glintWordmark();
  const W = w.width;
  const pad = 26;
  const vb = [-pad, -40, W + 2 * pad, 40 + 176 + pad - 6];
  const tg = taglineFit('CARPET CLEANING', W * 0.76, way.tag);
  let s = svgOpen(vb) + bgRect(vb, way.bg);
  s += `<g fill="${way.fg}">${w.fg}</g><g fill="${way.spark}">${w.accent}</g>`;
  s += ruleWithLozenge(W * 0.12, W * 0.88, 133, way.rule);
  s += `<g transform="translate(${f(W * 0.12)} 153)">${tg.svg}</g>`;
  return s + '</svg>';
}

// ---------------- mark: glint G ----------------
const MARK_VB = [-4, -16, 112, 122]; // tight box around G + sparkle
function markInner(way, o = {}) {
  const g = glintG(o);
  return `<path fill="${way.fg}" d="${g.fg}"/><path fill="${way.spark}" d="${g.accent}"/>`;
}
function fitInto(inner, vb, box) {
  // box: [x,y,w,h]; centre vb inside
  const sc = Math.min(box[2] / vb[2], box[3] / vb[3]);
  const tx = box[0] + (box[2] - vb[2] * sc) / 2 - vb[0] * sc;
  const ty = box[1] + (box[3] - vb[3] * sc) / 2 - vb[1] * sc;
  return `<g transform="translate(${f(tx)} ${f(ty)}) scale(${f(sc)})">${inner}</g>`;
}
function markSvg(way, { square = !!way.bg, rx = 0, padPct = 0.16, o = {}, vb = MARK_VB } = {}) {
  if (!square) return svgOpen(vb) + markInner(way, o) + '</svg>';
  const S = 512, p = S * padPct;
  let s = svgOpen([0, 0, S, S]);
  s += `<rect width="${S}" height="${S}"${rx ? ` rx="${rx}"` : ''} fill="${way.bg}"/>`;
  s += fitInto(markInner(way, o), vb, [p, p, S - 2 * p, S - 2 * p]);
  return s + '</svg>';
}

// ---------------- stacked: mark above plain wordmark, rule, tagline ----------------
function stacked(way) {
  const w = wordSvg('GLEAMIO', {}, TRACK);
  const W = w.width;
  const markH = 150;
  const sc = markH / MARK_VB[3];
  const mw = MARK_VB[2] * sc;
  const pad = 40;
  const top = 0, wordY = markH + 44;
  const tg = taglineFit('CARPET CLEANING', W * 0.76, way.tag);
  const vb = [-pad, -pad, W + 2 * pad, wordY + 153 + tg.h + 2 * pad];
  let s = svgOpen(vb) + bgRect(vb, way.bg);
  s += fitInto(markInner(way), MARK_VB, [(W - mw) / 2, top, mw, markH]);
  s += `<g transform="translate(0 ${wordY})"><g fill="${way.fg}">${w.body}</g>`;
  s += ruleWithLozenge(W * 0.12, W * 0.88, 133, way.rule);
  s += `<g transform="translate(${f(W * 0.12)} 153)">${tg.svg}</g></g>`;
  return s + '</svg>';
}

// ---------------- favicon: heavier, lower-contrast G for 16px ----------------
const FAV_O = { T: 19, t: 8.5, b: 0, s: 0, sparkR: 22, waist: 0.16, sparkDx: 17, sparkDy: 1 };
const FAV_VB = [-3, -20, 118, 126];
function faviconSvg({ rx = 96, padPct = 0.12, bg = C.navy } = {}) {
  const S = 512, p = S * padPct;
  let s = svgOpen([0, 0, S, S]);
  if (bg) s += `<rect width="${S}" height="${S}"${rx ? ` rx="${rx}"` : ''} fill="${bg}"/>`;
  s += fitInto(markInner({ fg: C.ivory, spark: C.gold }, FAV_O), FAV_VB, [p, p, S - 2 * p, S - 2 * p]);
  return s + '</svg>';
}
function pinnedTab() {
  const g = glintG(FAV_O);
  return svgOpen(FAV_VB) + `<path fill="#000000" d="${g.fg}${g.accent}"/></svg>`;
}

// ---------------- OG image ----------------
function ogSvg() {
  const Wd = 1200, Ht = 630;
  const w = glintWordmark();
  const sc = 760 / w.width;
  const wx = (Wd - 760) / 2, wy = 205;
  const tg = taglineFit('CARPET & UPHOLSTERY CLEANING', 560, C.gold, 4.4, 0.85);
  const g = C.gold;
  // fine double frame with corner lozenges
  const frame = (i, sw) => `<rect x="${i}" y="${i}" width="${Wd - 2 * i}" height="${Ht - 2 * i}" fill="none" stroke="${g}" stroke-width="${sw}"/>`;
  const corners = [[40, 40], [Wd - 40, 40], [40, Ht - 40], [Wd - 40, Ht - 40]]
    .map(([x, y]) => `<path fill="${g}" d="M${x} ${y - 7}L${x + 7} ${y}L${x} ${y + 7}L${x - 7} ${y}Z"/>`).join('');
  // faint pile lines along the bottom edge (carpet weave detail)
  let pile = '';
  for (let x = 70; x <= Wd - 70; x += 10) pile += `M${x} ${Ht - 62}V${Ht - 62 - (x % 20 ? 6 : 10)}`;
  let s = svgOpen([0, 0, Wd, Ht]);
  s += `<defs><radialGradient id="glow" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="#16274A"/><stop offset="1" stop-color="${C.navyDeep}"/></radialGradient></defs>`;
  s += `<rect width="${Wd}" height="${Ht}" fill="url(#glow)"/>`;
  s += frame(28, 1.2) + frame(40, 0.6) + corners;
  s += `<path d="${pile}" stroke="${g}" stroke-width="1" opacity="0.45" fill="none"/>`;
  s += `<g transform="translate(${f(wx)} ${f(wy)}) scale(${f(sc)})"><g fill="${C.ivory}">${w.fg}</g><g fill="${g}">${w.accent}</g></g>`;
  s += ruleWithLozenge(wx + 90, wx + 670, wy + 100 * sc + 50, g, 12, 4.6);
  s += `<g transform="translate(${f((Wd - 560) / 2)} ${f(wy + 100 * sc + 80)})">${tg.svg}</g>`;
  return s + '</svg>';
}

// ---------------- write SVGs ----------------
const svgs = {
  'logo-horizontal-on-navy.svg': horizontal(WAYS.navy),
  'logo-horizontal-on-ivory.svg': horizontal(WAYS.ivory),
  'logo-horizontal-gold-ivory.svg': horizontal(WAYS.goldIvory),
  'logo-horizontal-navy-gold.svg': horizontal(WAYS.navyGold),
  'logo-stacked-on-navy.svg': stacked(WAYS.navy),
  'logo-stacked-on-ivory.svg': stacked(WAYS.ivory),
  'logo-mono-navy.svg': horizontal(WAYS.monoNavy),
  'logo-mono-white.svg': horizontal(WAYS.monoWhite),
  'mark-on-navy.svg': markSvg(WAYS.navy),
  'mark-on-ivory.svg': markSvg(WAYS.ivory),
  'mark-gold.svg': markSvg({ bg: null, fg: C.gold, spark: C.ivory }),
  'mark-navy.svg': markSvg({ bg: null, fg: C.navy, spark: C.textGold }),
  'favicon.svg': faviconSvg(),
  'safari-pinned-tab.svg': pinnedTab(),
  'og-image.svg': ogSvg(),
};
for (const [k, v] of Object.entries(svgs)) write(k, v);

// ---------------- rasters ----------------
const fav = svgs['favicon.svg'];
for (const px of [16, 32, 48]) await renderSvg(fav, px, px, `${PNG}favicon-${px}x${px}.png`);
await renderSvg(faviconSvg({ rx: 0, padPct: 0.17 }), 180, 180, `${PNG}apple-touch-icon.png`, { bg: C.navy });
await renderSvg(markSvg(WAYS.navy, { rx: 96, padPct: 0.15 }), 192, 192, `${PNG}android-chrome-192x192.png`);
await renderSvg(markSvg(WAYS.navy, { rx: 96, padPct: 0.15 }), 512, 512, `${PNG}android-chrome-512x512.png`);
// maskable: full-bleed navy; mark inside central ~62% (well within the 80% safe zone)
await renderSvg(markSvg(WAYS.navy, { rx: 0, padPct: 0.19 }), 512, 512, `${PNG}maskable-icon-512x512.png`, { bg: C.navy });
await renderSvg(svgs['og-image.svg'], 1200, 630, `${PNG}og-image-1200x630.png`, { bg: C.navyDeep });

// ICO with embedded PNGs (16/32/48)
{
  const imgs = [16, 32, 48].map((px) => ({ px, buf: readFileSync(`${PNG}favicon-${px}x${px}.png`) }));
  const head = Buffer.alloc(6 + 16 * imgs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
  let off = head.length;
  imgs.forEach(({ px, buf }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(px, e); head.writeUInt8(px, e + 1); head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(buf.length, e + 8); head.writeUInt32LE(off, e + 12);
    off += buf.length;
  });
  writeFileSync(`${PNG}favicon.ico`, Buffer.concat([head, ...imgs.map((i) => i.buf)]));
}

// ---------------- brand sheet ----------------
const pairs = [
  ['Ivory Stone on Midnight Navy', C.ivory, C.navy],
  ['Paper on Midnight Navy', C.paper, C.navy],
  ['Royal Gold on Midnight Navy', C.gold, C.navy],
  ['Gold highlight on Midnight Navy', C.goldHi, C.navy],
  ['Text Gold on Ivory Stone', C.textGold, C.ivory],
  ['Text Gold on Paper', C.textGold, C.paper],
  ['Gold shadow on Ivory Stone', C.goldLo, C.ivory],
  ['Midnight Navy on Ivory Stone', C.navy, C.ivory],
  ['Midnight Navy on Paper', C.navy, C.paper],
  ['Midnight Navy on Royal Gold', C.navy, C.gold],
];
const grade = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large / UI' : 'Decorative only');
const rows = pairs.map(([n, fg, bg]) => {
  const r = contrast(fg, bg);
  return `<tr><td><span class="pair" style="color:${fg};background:${bg}">Aa</span></td><td>${n}</td><td><code>${fg}</code> / <code>${bg}</code></td><td class="num">${r.toFixed(2)}:1</td><td>${grade(r)}</td></tr>`;
}).join('');
const sw = [
  ['Midnight Navy', C.navy, 'Primary ground'], ['Deep Navy', C.navyDeep, 'Depth / footer'],
  ['Royal Gold', C.gold, 'Accent on navy'], ['Gold Highlight', C.goldHi, 'Gradient highlight only'],
  ['Gold Shadow', C.goldLo, 'Gradient shadow; gold marks on ivory'], ['Text Gold', C.textGold, 'Gold text on ivory/paper'],
  ['Ivory Stone', C.ivory, 'Light ground / text on navy'], ['Paper', C.paper, 'Page ground'],
].map(([n, h, u]) => `<figure class="sw"><div style="background:${h}"></div><figcaption><b>${n}</b><code>${h}</code><span>${u}</span></figcaption></figure>`).join('');
const inline = (name) => readFileSync(OUT + name, 'utf8').replace(/<title id="t">/, `<title id="t-${name}">`).replace('aria-labelledby="t"', `aria-labelledby="t-${name}"`);
const tile = (name, bg, label) => `<figure class="v" style="background:${bg}"><div class="art">${inline(name)}</div><figcaption>${label}<br><code>${name}</code></figcaption></figure>`;
const CHK = 'repeating-conic-gradient(#d9d9d9 0 25%, #f4f4f4 0 50%) 0 0/16px 16px';
const DCHK = 'repeating-conic-gradient(#1c2a44 0 25%, #24344f 0 50%) 0 0/16px 16px';
const sheet = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gleamio Carpet Cleaning — Brand Sheet</title>
<link rel="icon" href="final/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Manrope:wght@400;500;700&display=swap" rel="stylesheet">
<style>
:root{--navy:${C.navy};--deep:${C.navyDeep};--gold:${C.gold};--tgold:${C.textGold};--ivory:${C.ivory};--paper:${C.paper}}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--navy);font:15px/1.6 Manrope,system-ui,sans-serif}
header{background:var(--navy);color:var(--ivory);padding:64px 6vw 56px;text-align:center}
header .art{max-width:620px;margin:0 auto}
h1,h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:500;letter-spacing:.02em}
h2{font-size:34px;margin:0 0 6px}.kicker{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--tgold);margin:0 0 24px}
section{padding:56px 6vw;border-bottom:1px solid #e3d6bf}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px}
.v{margin:0;border-radius:10px;padding:28px 24px 14px;display:flex;flex-direction:column;justify-content:space-between;min-height:230px;border:1px solid #e3d6bf}
.v .art{flex:1;display:flex;align-items:center;justify-content:center}.v svg{max-width:100%;max-height:150px;width:auto;height:auto}
.v figcaption{font-size:12px;color:#6b6252;margin-top:14px}.v[style*="#111E33"] figcaption,.v.dark figcaption{color:#b9ad97}
code{font:12px ui-monospace,Menlo,monospace}
.sws{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:16px}
.sw{margin:0;border:1px solid #e3d6bf;border-radius:10px;overflow:hidden;background:#fff}.sw div{height:96px}
.sw figcaption{padding:10px 12px;display:flex;flex-direction:column;font-size:13px}.sw span{color:#6b6252;font-size:12px}
table{border-collapse:collapse;width:100%;max-width:980px}td,th{padding:10px 12px;border-bottom:1px solid #e3d6bf;text-align:left;font-size:14px}
th{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#6b6252}.num{font-variant-numeric:tabular-nums;font-weight:700}
.pair{display:inline-block;width:56px;text-align:center;padding:6px 0;border-radius:6px;font:600 20px "Cormorant Garamond",serif}
.spec{display:grid;grid-template-columns:1fr 1fr;gap:32px}@media(max-width:800px){.spec{grid-template-columns:1fr}}
.serif{font-family:"Cormorant Garamond",Georgia,serif}.sans{font-family:Manrope,system-ui,sans-serif}
.big{font-size:64px;line-height:1.05;margin:8px 0}.track{letter-spacing:.24em;text-transform:uppercase;font-size:13px;color:var(--tgold);font-weight:500}
.icons{display:flex;gap:28px;align-items:flex-end;flex-wrap:wrap}.icons figure{margin:0;text-align:center;font-size:12px;color:#6b6252}
.icons img{display:block;margin:0 auto 6px;image-rendering:auto}
footer{padding:32px 6vw;font-size:12px;color:#6b6252}
</style></head><body>
<header><div class="art">${inline('logo-horizontal-on-navy.svg').replace(/<rect[^>]*fill="#111E33"\/>/, '')}</div></header>
<section><p class="kicker">01 — Logo system</p><h2>Primary lockups</h2><p>Concept “Glint”: hand-drawn Roman capitals with a four-point gleam thrown from the terminal of the G. Lettering is outlined geometry, so every file renders identically without fonts.</p>
<div class="grid">
${tile('logo-horizontal-on-navy.svg', C.navy, 'Horizontal — on navy')}
${tile('logo-horizontal-on-ivory.svg', C.ivory, 'Horizontal — on ivory')}
${tile('logo-stacked-on-navy.svg', C.navy, 'Stacked — on navy')}
${tile('logo-stacked-on-ivory.svg', C.ivory, 'Stacked — on ivory')}
${tile('logo-horizontal-gold-ivory.svg', DCHK, 'Transparent — for dark grounds')}
${tile('logo-horizontal-navy-gold.svg', CHK, 'Transparent — for light grounds')}
${tile('logo-mono-navy.svg', CHK, 'Single colour — navy')}
${tile('logo-mono-white.svg', DCHK, 'Single colour — white')}
</div></section>
<section><p class="kicker">02 — Mark &amp; icons</p><h2>The Glint G</h2>
<div class="grid">
${tile('mark-on-navy.svg', C.paper, 'Mark — on navy')}
${tile('mark-on-ivory.svg', C.paper, 'Mark — on ivory')}
${tile('mark-gold.svg', DCHK, 'Mark — gold, transparent')}
${tile('mark-navy.svg', CHK, 'Mark — navy, transparent')}
${tile('favicon.svg', C.paper, 'Favicon — heavier strokes for 16 px')}
${tile('safari-pinned-tab.svg', CHK, 'Pinned tab — single colour')}
</div>
<h3 class="serif" style="font-size:24px;font-weight:500;margin:36px 0 12px">Raster set (actual size)</h3>
<div class="icons">
<figure><img src="final/png/favicon-16x16.png" width="16" height="16" alt="">16</figure>
<figure><img src="final/png/favicon-32x32.png" width="32" height="32" alt="">32</figure>
<figure><img src="final/png/favicon-48x48.png" width="48" height="48" alt="">48</figure>
<figure><img src="final/png/apple-touch-icon.png" width="90" height="90" alt="">apple-touch 180</figure>
<figure><img src="final/png/android-chrome-192x192.png" width="96" height="96" alt="">android 192</figure>
<figure><img src="final/png/maskable-icon-512x512.png" width="128" height="128" alt="" style="border-radius:50%">maskable (circle crop)</figure>
</div>
<p style="margin-top:28px"><img src="final/png/og-image-1200x630.png" alt="Open Graph image" style="width:100%;max-width:720px;border-radius:8px"></p>
</section>
<section><p class="kicker">03 — Colour</p><h2>Regal Heritage palette</h2><div class="sws">${sw}</div>
<h3 class="serif" style="font-size:24px;font-weight:500;margin:36px 0 12px">WCAG 2.x contrast (relative luminance)</h3>
<table><thead><tr><th>Sample</th><th>Pair</th><th>Hex</th><th>Ratio</th><th>Rating</th></tr></thead><tbody>${rows}</tbody></table>
<p style="font-size:13px;color:#6b6252;max-width:820px">Royal Gold is reserved for navy grounds. On ivory, logo lettering (including the “CARPET CLEANING” line) is navy and the gleam and rule use Text Gold ${C.textGold} (${contrast(C.textGold, C.ivory).toFixed(2)}:1 on Ivory Stone, ${contrast(C.textGold, C.paper).toFixed(2)}:1 on Paper — AA for text on both). Gold Shadow ${C.goldLo} is too light on ivory for marks (${contrast(C.goldLo, C.ivory).toFixed(2)}:1). Highlight/shadow golds are for subtle gradients only.</p></section>
<section><p class="kicker">04 — Typography</p><h2>Type specimen</h2><div class="spec">
<div><p class="track">Display — Cormorant Garamond</p><p class="serif big">Gleamio</p><p class="serif" style="font-size:30px;line-height:1.2;margin:0">Carpet &amp; Upholstery Cleaning</p><p class="serif" style="font-size:20px"><i>Italic 400</i> · Regular 400 · Medium 500 · Semibold 600</p><p class="serif" style="font-size:22px">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz 0123456789</p></div>
<div><p class="track">Text &amp; UI — Manrope</p><p class="sans" style="font-size:40px;font-weight:700;margin:8px 0;line-height:1.1">Book a clean</p><p class="sans" style="font-size:16px">Body copy is set in Manrope 400 at 16–18 px with generous leading. Labels and small caps use 500–700 with 0.2em tracking, as in the logo’s “CARPET CLEANING” line.</p><p class="sans track">Tracked label · 0.24em</p><p class="sans" style="font-size:18px">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz 0123456789</p></div>
</div></section>
<footer>Generated by <code>brand/scripts/final.mjs</code>. Contrast ratios computed with the WCAG relative-luminance formula.</footer>
</body></html>`;
writeFileSync(new URL('../brand-sheet.html', import.meta.url).pathname, sheet);

// contrast table to stdout for the report
for (const [n, fg, bg] of pairs) console.log(`${n.padEnd(34)} ${contrast(fg, bg).toFixed(2)}`);
await closeBrowser();
