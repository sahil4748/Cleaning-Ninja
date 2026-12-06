// Mark + lockup builders shared by concepts and finals.
import { C, f, H, glyphs, defaults, wordSvg, sansLine, sparkle, rect, ring } from './lib.mjs';

export const TRACK = 15; // wordmark tracking (units at cap height 100)

// ---- Concept 1: "Glint" — Roman serif G whose top terminal throws a four-point gleam ----
// returns {fg, accent, vb} : fg = letter paths, accent = sparkle path; viewBox for icon
export function glintG(o = {}) {
  const opts = defaults({ noBeak: true, gTop: 300, ...o });
  const g = glyphs.G(opts);
  const [tx, ty] = g.terminal;
  const sr = o.sparkR ?? 15;
  const sx = tx + (o.sparkDx ?? 16), sy = ty + (o.sparkDy ?? -1.5);
  return { fg: g.d.join(''), accent: sparkle(sx, sy, sr, 0.7, o.waist ?? 0.1), w: g.w, spark: [sx, sy, sr] };
}

export function glintWordmark(o = {}) {
  const w = wordSvg('GLEAMIO', o, o.tracking ?? TRACK);
  // swap first letter for the glint G
  const G = glintG(o);
  const rest = w.parts.slice(1).map((p) => `<g transform="translate(${f(p.x)} 0)"><path d="${p.d.join('')}"/></g>`).join('');
  const gx = w.parts[0].x;
  return {
    width: w.width,
    fg: `<g transform="translate(${f(gx)} 0)"><path d="${G.fg}"/></g>${rest}`,
    accent: `<path transform="translate(${f(gx)} 0)" d="${G.accent}"/>`,
    sparkTop: G.spark[1] - G.spark[2],
  };
}

// ---- Concept 2: "Heritage Arch" crest ----
export function archCrest(o = {}) {
  const sw = o.sw ?? 2.2;
  const W = 64, Hh = 92, r = W / 2;
  const outer = `M0 ${Hh}V${r}A${r} ${r} 0 0 1 ${W} ${r}V${Hh}`;
  const ins = 5.5;
  const inner = `M${ins} ${Hh - ins}V${r}A${r - ins} ${r - ins} 0 0 1 ${W - ins} ${r}V${Hh - ins}Z`;
  // carpet pile: tufts of alternating height rising from the floor of the arch
  let pile = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x = ins + 4 + (i * (W - 2 * ins - 8)) / (n - 1);
    const h = i % 2 ? 14 : 20;
    pile += `M${f(x)} ${Hh - ins}V${f(Hh - ins - h)}`;
  }
  // fringe under the base
  let fringe = '';
  for (let i = 0; i < 11; i++) {
    const x = 3 + (i * (W - 6)) / 10;
    fringe += `M${f(x)} ${Hh + 3}V${Hh + 9}`;
  }
  const spark = sparkle(W / 2, r + 4, 14, 0.66, 0.1);
  return {
    vb: [-8, -6, W + 16, Hh + 21],
    stroke: `<path d="${outer}" stroke-width="${sw}" fill="none"/><path d="${inner}" stroke-width="${sw * 0.45}" fill="none"/><path d="${pile}" stroke-width="${sw * 0.9}" fill="none"/><path d="M-4 ${Hh}H${W + 4}" stroke-width="${sw}" fill="none"/><path d="${fringe}" stroke-width="${sw * 0.6}" fill="none"/>`,
    spark: `<path d="${spark}"/>`,
  };
}

// ---- Concept 3: "Loop Pile G" — monoline G drawn as a looped carpet-pile line ----
export function loopG(o = {}) {
  const cx = 50, cy = 50, R = 38, r = o.r ?? 5.5, loops = o.loops ?? 17;
  const a1 = (300 * Math.PI) / 180, a0 = (12 * Math.PI) / 180;
  const pts = [];
  const N = 900;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const th = a1 - u * (a1 - a0); // top-right, ccw through top, left, bottom
    const k = -loops * u * 2 * Math.PI;
    const x = cx + R * Math.cos(th) + r * Math.cos(th + k);
    const y = cy + R * Math.sin(th) + r * Math.sin(th + k);
    pts.push([x, y]);
  }
  const d = 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L');
  const end = pts[pts.length - 1];
  const bar = `M${f(end[0])} ${f(cy + 7)}H${f(cx + 12)}`;
  const sp = sparkle(cx + R * Math.cos(a1) + 10, cy + R * Math.sin(a1) - 2, 13, 0.68, 0.1);
  return { line: `<path d="${d}${bar}" fill="none" stroke-width="${o.sw ?? 2.6}" stroke-linejoin="round" stroke-linecap="round"/>`, spark: `<path d="${sp}"/>`, vb: [0, 0, 100, 100], end };
}

export const svgOpen = (vb, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(' ')}" role="img" aria-labelledby="t"${extra}><title id="t">Gleamio Carpet Cleaning</title>`;
