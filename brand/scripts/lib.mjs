// Gleamio brand geometry: hand-constructed letterforms (no fonts, no <text>).
// Coordinates: cap height H = 100, baseline y = 100, y grows downward.

export const C = {
  navy: '#111E33',
  navyDeep: '#0A1426',
  gold: '#C29A4B',
  goldHi: '#D9B970',
  goldLo: '#9C7632',
  textGold: '#725619',
  ivory: '#E6D7BD',
  paper: '#F7F1E6',
};

export const f = (n) => {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? '0' : String(v);
};
const P = (x, y) => `${f(x)} ${f(y)}`;

export const H = 100;

// ---------- primitives ----------
export const rect = (x, y, w, h) => `M${P(x, y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`;
export const poly = (pts) => 'M' + pts.map(([x, y]) => P(x, y)).join('L') + 'Z';

// concave bracket (fillet) at corner c, running b along serif direction (sx,sy) and along stem direction (tx,ty)
export function bracket([cx, cy], [sx, sy], [tx, ty], b) {
  const a = [cx + sx * b, cy + sy * b];
  const e = [cx + tx * b, cy + ty * b];
  return `M${P(cx, cy)}L${P(a[0], a[1])}Q${P(cx, cy)} ${P(e[0], e[1])}Z`;
}

const pt = (cx, cy, rx, ry, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
};

// ring sector between outer ellipse (Rx,Ry) and inner (rx,ry), from angle a1 clockwise to a2 (degrees, SVG space)
export function ringSector(cx, cy, Rx, Ry, rx, ry, a1, a2, icx = cx, icy = cy) {
  const span = a2 - a1;
  const large = span > 180 ? 1 : 0;
  const o1 = pt(cx, cy, Rx, Ry, a1), o2 = pt(cx, cy, Rx, Ry, a2);
  const i1 = pt(icx, icy, rx, ry, a1), i2 = pt(icx, icy, rx, ry, a2);
  return `M${P(...o1)}A${f(Rx)} ${f(Ry)} 0 ${large} 1 ${P(...o2)}L${P(...i2)}A${f(rx)} ${f(ry)} 0 ${large} 0 ${P(...i1)}Z`;
}

export function ellipsePath(cx, cy, rx, ry, ccw = false) {
  const s = ccw ? 0 : 1;
  return `M${P(cx - rx, cy)}A${f(rx)} ${f(ry)} 0 1 ${s} ${P(cx + rx, cy)}A${f(rx)} ${f(ry)} 0 1 ${s} ${P(cx - rx, cy)}Z`;
}

export function ringSectorV(cx, cy, Rx, Ry, rx, ry, a1, a2, a2i) {
  const o1 = pt(cx, cy, Rx, Ry, a1), o2 = pt(cx, cy, Rx, Ry, a2);
  const i1 = pt(cx, cy, rx, ry, a1), i2 = pt(cx, cy, rx, ry, a2i);
  return `M${P(...o1)}A${f(Rx)} ${f(Ry)} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${P(...o2)}L${P(...i2)}A${f(rx)} ${f(ry)} 0 ${a2i - a1 > 180 ? 1 : 0} 0 ${P(...i1)}Z`;
}

// full ring, nonzero-safe (outer CW, inner CCW)
export const ring = (cx, cy, Rx, Ry, rx, ry, icx = cx, icy = cy) =>
  ellipsePath(cx, cy, Rx, Ry) + ellipsePath(icx, icy, rx, ry, true);

// four-point sparkle; r = vertical radius, wr = horizontal ratio, k = waist (0..0.3)
export function sparkle(cx, cy, r, wr = 0.72, k = 0.11) {
  const rx = r * wr, a = r * k;
  return (
    `M${P(cx, cy - r)}Q${P(cx + a, cy - a)} ${P(cx + rx, cy)}` +
    `Q${P(cx + a, cy + a)} ${P(cx, cy + r)}` +
    `Q${P(cx - a, cy + a)} ${P(cx - rx, cy)}` +
    `Q${P(cx - a, cy - a)} ${P(cx, cy - r)}Z`
  );
}

// ---------- Roman capitals (high contrast) ----------
// opts: T thick stem, t thin stroke/hairline, s serif overhang, b bracket size
export function defaults(o = {}) {
  return { T: 12.5, t: 3.1, s: 8, b: 3.4, ...o };
}

// horizontal beak serif on the end of an arm: vertical edge at x, arm at y (top edge), height h; dir -1 = arm runs left from x
function beak(x, armY, armT, h, up) {
  // slim vertical serif at the end of a horizontal arm; up=false hangs from a top arm, up=true rises from a bottom arm
  const w = 2.3, fl = 6;
  if (!up) {
    const yb = armY + h;
    return `M${P(x, armY)}L${P(x, yb)}L${P(x - w, yb - 2.2)}Q${P(x - w, armY + armT + 1)} ${P(x - w - fl, armY + armT)}L${P(x - w - fl, armY)}Z`;
  }
  const yb = armY + armT - h;
  return `M${P(x, armY + armT)}L${P(x, yb)}L${P(x - w, yb + 2.2)}Q${P(x - w, armY - 1)} ${P(x - w - fl, armY)}L${P(x - w - fl, armY + armT)}Z`;
}

function stemWithSerifs(x, o, { top = 'both', bottom = 'both' } = {}) {
  const { T, t, s, b } = o;
  const d = [rect(x, 0, T, H)];
  const sh = t;
  if (top) {
    const l = top === 'both' || top === 'left' ? s : 0;
    const r = top === 'both' || top === 'right' ? s : 0;
    d.push(rect(x - l, 0, T + l + r, sh));
    if (l) d.push(bracket([x, sh], [-1, 0], [0, 1], b));
    if (r) d.push(bracket([x + T, sh], [1, 0], [0, 1], b));
  }
  if (bottom) {
    const l = bottom === 'both' || bottom === 'left' ? s : 0;
    const r = bottom === 'both' || bottom === 'right' ? s : 0;
    d.push(rect(x - l, H - sh, T + l + r, sh));
    if (l) d.push(bracket([x, H - sh], [-1, 0], [0, -1], b));
    if (r) d.push(bracket([x + T, H - sh], [1, 0], [0, -1], b));
  }
  return d;
}

export const glyphs = {
  I(o) {
    const { T, s } = o;
    return { d: stemWithSerifs(s, o), w: T + 2 * s };
  },
  L(o) {
    const { T, t, s, b } = o;
    const W = 58;
    const d = stemWithSerifs(s, o, { top: 'both', bottom: false });
    d.push(rect(0, H - t, W, t));
    d.push(bracket([s, H - t], [-1, 0], [0, -1], b));
    d.push(bracket([s + T, H - t], [1, 0], [0, -1], b + 1));
    d.push(beak(W, H - t, t, 24, true));
    return { d, w: W };
  },
  E(o) {
    const { T, t, s, b } = o;
    const W = 56;
    const d = [rect(s, 0, T, H)];
    d.push(rect(0, 0, W - 2, t), beak(W - 2, 0, t, 22, false));
    d.push(rect(0, H - t, W, t), beak(W, H - t, t, 25, true));
    const my = 48;
    const xe = W - 15;
    d.push(rect(s + T - 1, my - t / 2, xe - s - T + 1, t));
    d.push(rect(xe - 2.3, my - 8, 2.3, 16), bracket([xe - 2.3, my - t / 2], [-1, 0], [0, -1], 3), bracket([xe - 2.3, my + t / 2], [-1, 0], [0, 1], 3));
    d.push(bracket([s, t], [-1, 0], [0, 1], b), bracket([s + T, t], [1, 0], [0, 1], b + 1));
    d.push(bracket([s, H - t], [-1, 0], [0, -1], b), bracket([s + T, H - t], [1, 0], [0, -1], b + 1));
    d.push(bracket([s + T, my - t / 2], [1, 0], [0, -1], 3.5), bracket([s + T, my + t / 2], [1, 0], [0, 1], 3.5));
    return { d, w: W };
  },
  A(o) {
    const { T, t, s, b } = o;
    const Wk = T * 1.12; // thick diagonal horizontal width
    const wt = t * 1.25; // thin diagonal horizontal width
    const xL = s; // left foot outer x
    const xR = 78 - s; // right foot outer x
    const ax = 39.5; // apex x (centre of top)
    const topL = ax - Wk * 0.62; // top left of the joined apex
    const d = [];
    // thin left diagonal
    d.push(poly([[topL, 0], [topL + wt, 0], [xL + wt, H], [xL, H]]));
    // thick right diagonal
    d.push(poly([[topL + 0.2, 0], [topL + Wk, 0], [xR, H], [xR - Wk, H]]));
    // pointed apex (overshoot)
    d.push(poly([[topL, -1.2], [topL + Wk, -1.2], [topL + Wk, 0.6], [topL, 0.6]]));
    // crossbar
    const cy = 66;
    const lerp = (x0, x1, y) => x0 + (x1 - x0) * (y / H);
    const xa = lerp(topL + wt, xL + wt, cy) - 0.5;
    const xb = lerp(topL + 0.2, xR - Wk, cy) + 0.5;
    d.push(rect(xa, cy, xb - xa, t * 0.95));
    // feet
    d.push(rect(xL - s + 1, H - t, wt + 2 * s - 2, t));
    d.push(rect(xR - Wk - s + 1, H - t, Wk + 2 * s - 1, t));
    // brackets along the diagonals
    const unit = (dx, dy) => { const l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
    const uL = unit(topL - xL, -H); // up along thin stroke
    const uR = unit(topL + Wk - xR, -H);
    return { d, w: 78 };
  },
  M(o) {
    const { T, t, s, b } = o;
    const W = 98;
    const ws = t * 1.35; // thin left stem
    const x0 = s; // left stem x
    const x3 = W - s - T; // right stem x
    const Wk = T * 1.18; // thick diagonal width (horizontal)
    const wt = t * 1.2; // thin diagonal width
    // vertex: thick and thin diagonals meet in a crisp flat cut sitting exactly on the baseline
    const vx = (x0 + x3 + T) / 2 + Wk / 2; // right edge of the vertex cut
    const d = [];
    d.push(rect(x0, 0, ws, H));
    d.push(...stemWithSerifs(x3, o, { top: 'right', bottom: 'both' }));
    d.push(poly([[x0, 0], [x0 + Wk, 0], [vx, H], [vx - Wk, H]]));
    d.push(poly([[x3 + 0.3 - wt, 0], [x3 + 0.3, 0], [vx, H], [vx - wt, H]]));
    // top-left serif (left only) + apex point
    d.push(rect(x0 - s + 1, 0, s - 1 + Wk * 0.5, t));
    d.push(bracket([x0, t], [-1, 0], [0, 1], b - 1));
    // left foot
    d.push(rect(x0 - s + 2, H - t, ws + 2 * s - 4, t));
    d.push(bracket([x0, H - t], [-1, 0], [0, -1], b - 1.5), bracket([x0 + ws, H - t], [1, 0], [0, -1], b - 1.5));
    return { d, w: W };
  },
  O(o) {
    const { T, t } = o;
    const cx = 49, cy = 50, Rx = 48.5, Ry = 51.4;
    return { d: [ring(cx, cy, Rx, Ry, Rx - T * 1.14, Ry - t * 1.15)], w: 98 };
  },
  // G with option for sparkle terminal
  G(o) {
    const { T, t } = o;
    const cx = 48, cy = 50, Rx = 47.5, Ry = 51.4;
    const rx = Rx - T * 1.12, ry = Ry - t * 1.15;
    const a2 = o.gTop ?? 304;
    const po = pt(cx, cy, Rx, Ry, a2);
    // inner end chosen so the terminal is cut vertically (Didone style)
    const ca = Math.min(1, (po[0] - cx - (o.cutLean ?? 0)) / rx);
    const a2i = 360 - (Math.acos(ca) * 180) / Math.PI;
    const pi = pt(cx, cy, rx, ry, a2i);
    const d = [ringSectorV(cx, cy, Rx, Ry, rx, ry, 12, a2, a2i)];
    if (!o.noBeak) {
      d.push(`M${P(po[0] - 0.4, po[1] - 0.3)}C${P(po[0] + 1.2, po[1] + 6)} ${P(po[0] + 1.6, po[1] + 14)} ${P(po[0] + 1.4, po[1] + 22)}C${P(po[0] - 1.5, po[1] + 15)} ${P(pi[0] - 1, pi[1] + 6)} ${P(pi[0] - 0.6, pi[1] - 0.2)}Z`);
    }
    // spur + bar
    const xs = cx + Rx - T * 1.08;
    const yTop = 58;
    const Ts = T * 1.08;
    // spur ends in a flat cut level with the point where the bowl's outer curve meets its left edge
    const yc = cy + Ry * Math.sqrt(Math.max(0, 1 - ((xs - cx) / Rx) ** 2)) - 0.8;
    d.push(poly([[xs, yTop], [xs + Ts, yTop], [xs + Ts, yc + 0.6], [xs, yc + 0.6]]));
    d.push(rect(xs - 9, yTop, Ts + 13, t));
    d.push(bracket([xs + T * 1.08, yTop + t], [1, 0], [0, 1], 3));
    return { d, w: 97, terminal: po, terminalInner: pi, cx, cy, Rx, Ry };
  },
};

// sidebearings [left, right]
const SB = { G: [2, 3], L: [3, -8], E: [3, 1], A: [-1, -1], M: [3, 3], I: [3, 3], O: [2, 2] };

export function layoutWord(word, o, tracking = 6) {
  o = defaults(o);
  let x = 0;
  const parts = [];
  let info = {};
  for (const ch of word) {
    const g = glyphs[ch](o);
    const [l, r] = SB[ch] || [2, 2];
    x += l;
    parts.push({ ch, x, d: g.d, g });
    if (ch === 'G') info.G = { ...g, x };
    x += g.w + r + tracking;
  }
  const width = x - tracking;
  return { parts, width, info };
}

export function wordSvg(word, o, tracking) {
  const L = layoutWord(word, o, tracking);
  const body = L.parts
    .map((p) => `<g transform="translate(${f(p.x)} 0)"><path d="${p.d.join('')}"/></g>`)
    .join('');
  return { ...L, body };
}

// ---------- monoline sans capitals (Manrope-like), stroked, cap height 10 ----------
const r5 = (deg) => pt(5, 5, 5, 5, deg);
export const sans = {
  C: { w: 9.6, d: (() => { const a = pt(5, 5, 5, 5.1, -42), b = pt(5, 5, 5, 5.1, 42); return `M${P(...a)}A5 5.1 0 1 0 ${P(...b)}`; })() },
  G: { w: 9.8, d: (() => { const a = pt(5, 5, 5, 5.1, -42); return `M${P(...a)}A5 5.1 0 1 0 10 5.3M10 5.3H6.2`; })() },
  O: { w: 10, d: 'M0 5A5 5.1 0 1 0 10 5A5 5.1 0 1 0 0 5Z' },
  A: { w: 9.4, d: 'M0 10L4.7 0L9.4 10M1.9 6.6H7.5' },
  R: { w: 7.6, d: 'M0.5 10V0.5H4.6A2.6 2.6 0 0 1 4.6 5.7H0.5M4.4 5.7L7.6 10' },
  P: { w: 7.2, d: 'M0.5 10V0.5H4.6A2.65 2.65 0 0 1 4.6 5.8H0.5' },
  E: { w: 6.6, d: 'M6.6 0.5H0.5V9.5H6.6M0.5 5H6' },
  T: { w: 7.8, d: 'M0 0.5H7.8M3.9 0.5V10' },
  L: { w: 6.2, d: 'M0.5 0V9.5H6.2' },
  N: { w: 8.4, d: 'M0.5 10V0.4L7.9 9.6V0' },
  I: { w: 1, d: 'M0.5 0V10' },
  U: { w: 8, d: 'M0.5 0V6.2A3.5 3.8 0 0 0 7.5 6.2V0' },
  H: { w: 8, d: 'M0.5 0V10M7.5 0V10M0.5 5H7.5' },
  S: { w: 7.4, d: 'M6.9 1.9C6.3 0.9 5.2 0.4 3.8 0.4C2 0.4 0.8 1.3 0.8 2.7C0.8 6 6.8 4.3 6.8 7.3C6.8 8.8 5.5 9.6 3.7 9.6C2.2 9.6 1 9 0.3 7.9' },
  Y: { w: 8.4, d: 'M0 0L4.2 5.2L8.4 0M4.2 5.2V10' },
  '&': { w: 8.6, d: 'M8.4 9.8L2.6 3.9C1.6 2.8 1.9 0.4 3.9 0.4C5.6 0.4 6.2 2.4 4.8 3.6L2 5.6C0.2 7 0.8 9.6 3.4 9.6C5.4 9.6 6.8 8.2 7.6 5.8' },
  ' ': { w: 4, d: '' },
};

// returns {body (stroked paths), width} at cap height 10; tracking in units
export function sansLine(str, tracking = 3.2, sw = 0.95) {
  let x = 0;
  const segs = [];
  for (const ch of str) {
    const g = sans[ch];
    if (!g) throw new Error('missing sans glyph ' + ch);
    if (g.d) segs.push(`<path transform="translate(${f(x)} 0)" d="${g.d}"/>`);
    x += g.w + tracking;
  }
  const width = x - tracking;
  return {
    width,
    body: `<g fill="none" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4">${segs.join('')}</g>`,
  };
}

// ---------- WCAG ----------
export function luminance(hex) {
  const c = hex.replace('#', '').match(/../g).map((h) => parseInt(h, 16) / 255);
  const lin = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}
export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
