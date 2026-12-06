// Builds brand/concepts/concept-{1,2,3}.svg and renders icon legibility PNGs (16/32/64).
import { writeFileSync, mkdirSync } from 'node:fs';
import { C, f, wordSvg, sansLine, sparkle } from './lib.mjs';
import { glintG, glintWordmark, archCrest, loopG, svgOpen, TRACK } from './marks.mjs';
import { renderSvg, closeBrowser } from './render.mjs';

const OUT = new URL('../concepts/', import.meta.url).pathname;
mkdirSync(OUT + 'png', { recursive: true });

const tagline = (width, color) => {
  const t = sansLine('CARPET CLEANING', 4.2, 0.9);
  const s = width / t.width;
  return { svg: `<g transform="scale(${f(s)})" stroke="${color}">${t.body}</g>`, h: 10 * s };
};
const rule = (x0, x1, y, color) => {
  const m = (x0 + x1) / 2;
  return `<g fill="${color}"><rect x="${f(x0)}" y="${f(y - 0.6)}" width="${f(m - 10 - x0)}" height="1.2"/><rect x="${f(m + 10)}" y="${f(y - 0.6)}" width="${f(x1 - m - 10)}" height="1.2"/><path d="M${f(m)} ${f(y - 4)}L${f(m + 4)} ${f(y)}L${f(m)} ${f(y + 4)}L${f(m - 4)} ${f(y)}Z"/></g>`;
};

// ---------- icon tiles (mark on navy rounded square, 128 units) ----------
function iconTile(inner, vb, pad = 0.14) {
  const S = 128, box = S * (1 - 2 * pad);
  const sc = box / Math.max(vb[2], vb[3]);
  const tx = (S - vb[2] * sc) / 2 - vb[0] * sc, ty = (S - vb[3] * sc) / 2 - vb[1] * sc;
  return `${svgOpen([0, 0, S, S])}<rect width="128" height="128" rx="24" fill="${C.navy}"/><g transform="translate(${f(tx)} ${f(ty)}) scale(${f(sc)})">${inner}</g></svg>`;
}

const icons = {};
{
  const g = glintG();
  icons[1] = { inner: `<path fill="${C.ivory}" d="${g.fg}"/><path fill="${C.gold}" d="${g.accent}"/>`, vb: [-2, -14, 108, 118] };
  const a = archCrest();
  icons[2] = { inner: `<g stroke="${C.gold}">${a.stroke}</g><g fill="${C.gold}">${a.spark}</g>`, vb: a.vb };
  const l = loopG();
  icons[3] = { inner: `<g stroke="${C.gold}">${l.line}</g><g fill="${C.ivory}">${l.spark}</g>`, vb: [2, -6, 104, 106] };
}

// ---------- lockups ----------
function concept1() {
  const w = glintWordmark();
  const W = w.width;
  const tg = tagline(W * 0.78, C.gold);
  const vb = [-90, -90, W + 180, 300];
  let s = svgOpen(vb) + `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${C.navy}"/>`;
  s += `<g fill="${C.ivory}">${w.fg}</g><g fill="${C.gold}">${w.accent}</g>`;
  s += rule(W * 0.11, W * 0.89, 132, C.gold);
  s += `<g transform="translate(${f(W * 0.11)} 152)">${tg.svg}</g>`;
  return s + '</svg>';
}
function sideLockup(markInner, markVb, markH, plainG = true) {
  const w = wordSvg('GLEAMIO', {}, TRACK);
  const W = w.width;
  const sc = markH / markVb[3];
  const mw = markVb[2] * sc;
  const gap = 60;
  const tg = tagline(W * 0.8, C.gold);
  const total = mw + gap + W;
  const vb = [-90, -100, total + 180, 320];
  let s = svgOpen(vb) + `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${C.navy}"/>`;
  s += `<g transform="translate(${f(-markVb[0] * sc)} ${f(-25 - markVb[1] * sc)}) scale(${f(sc)})">${markInner}</g>`;
  s += `<g transform="translate(${f(mw + gap)} 0)"><g fill="${C.ivory}">${w.body}</g><g transform="translate(0 130)">${tg.svg}</g></g>`;
  return s + '</svg>';
}

const files = {
  1: concept1(),
  2: sideLockup(icons[2].inner, icons[2].vb, 190),
  3: sideLockup(icons[3].inner, icons[3].vb, 175),
};

for (const n of [1, 2, 3]) {
  writeFileSync(`${OUT}concept-${n}.svg`, files[n]);
  const tile = iconTile(icons[n].inner, icons[n].vb);
  writeFileSync(`${OUT}png/concept-${n}-icon.svg`, tile);
  for (const px of [16, 32, 64]) await renderSvg(tile, px, px, `${OUT}png/concept-${n}-icon-${px}.png`);
  await renderSvg(files[n], 1200, 400, `${OUT}png/concept-${n}-lockup.png`);
}

// review sheet: icons upscaled (pixelated) beside actual size
let html = `<html><body style="margin:0;background:#222;color:#ccc;font:12px sans-serif">`;
for (const n of [1, 2, 3]) {
  html += `<div style="display:flex;gap:16px;align-items:center;padding:10px">#${n}`;
  for (const px of [16, 32, 64]) html += `<img src="concept-${n}-icon-${px}.png" style="width:${px}px">`;
  for (const px of [16, 32, 64]) html += `<img src="concept-${n}-icon-${px}.png" style="width:128px;image-rendering:pixelated">`;
  html += `</div>`;
}
writeFileSync(`${OUT}png/review.html`, html + '</body></html>');
await closeBrowser();
console.log('concepts done');
