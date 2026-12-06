#!/usr/bin/env node
/**
 * Gleamio contrast checker (WCAG 2.x relative luminance).
 *   node brand/system/contrast.mjs            -> prints table
 *   node brand/system/contrast.mjs --write    -> also writes qa/contrast.md
 *
 * Reads colour values straight from brand/system/tokens.css so the table can
 * never drift from the tokens. Alpha colours (rgb(var(--x-rgb) / a)) are
 * composited over the stated base before measuring.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const css = readFileSync(resolve(here, "tokens.css"), "utf8");

// ---- token parsing --------------------------------------------------------
const rootBlock = css.slice(css.indexOf(":root {"), css.indexOf("@media (prefers-reduced-motion"));
const raw = {};
for (const m of rootBlock.matchAll(/(--g-[a-z0-9-]+)\s*:\s*([^;]+);/g)) raw[m[1]] = m[2].trim();

function resolveToken(v, depth = 0) {
  if (depth > 10) throw new Error("var loop " + v);
  v = v.trim();
  const only = v.match(/^var\((--g-[a-z0-9-]+)\)$/);
  if (only) return resolveToken(raw[only[1]], depth + 1);
  return v.replace(/var\((--g-[a-z0-9-]+)\)/g, (_, n) => resolveToken(raw[n], depth + 1));
}

/** parse "#rrggbb" | "r g b" | "rgb(r g b / a)" -> {r,g,b,a} */
function parseColour(v) {
  v = resolveToken(v);
  let m;
  if ((m = v.match(/^#([0-9a-f]{6})$/i))) {
    const n = m[1];
    return { r: parseInt(n.slice(0, 2), 16), g: parseInt(n.slice(2, 4), 16), b: parseInt(n.slice(4, 6), 16), a: 1 };
  }
  if ((m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[\/,]\s*([\d.]+))?\s*\)$/))) {
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  }
  throw new Error("Cannot parse colour: " + v);
}
const col = (x) => (x.startsWith("--") ? parseColour(`var(${x})`) : parseColour(x));
const over = (fg, bg) => ({
  r: fg.r * fg.a + bg.r * (1 - fg.a),
  g: fg.g * fg.a + bg.g * (1 - fg.a),
  b: fg.b * fg.a + bg.b * (1 - fg.a),
  a: 1,
});
const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();

// ---- WCAG -------------------------------------------------------------------
function lum({ r, g, b }) {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const NEED = { text: 4.5, large: 3, ui: 3 };

// ---- pairs ------------------------------------------------------------------
// [group, description, fg, bg, kind, bgBase?, fix?]
// bgBase: if bg has alpha, what it sits on. fg alpha is composited over bg.
const P = (group, desc, fg, bg, kind, extra = {}) => ({ group, desc, fg, bg, kind, ...extra });
const pairs = [
  P("Body", "Body text — ink on paper", "--g-ink", "--g-bg", "text"),
  P("Body", "Body text — ink on Ivory Stone band", "--g-ink", "--g-surface-alt", "text"),
  P("Body", "Body text — ink on soft ivory band", "--g-ink", "--g-surface-soft", "text"),
  P("Body", "Body text — ink on card/field surface", "--g-ink", "--g-surface", "text"),
  P("Body", "Body text — on-dark ink on navy", "--g-ink-on-dark", "--g-bg-dark", "text"),
  P("Body", "Body text — on-dark ink on deep navy (footer)", "--g-ink-on-dark", "--g-bg-deep", "text"),
  P("Body", "Body text — on-dark ink on raised navy", "--g-ink-on-dark", "--g-surface-dark-raised", "text"),

  P("Muted", "Muted copy on paper", "--g-ink-muted", "--g-bg", "text"),
  P("Muted", "Muted copy on Ivory Stone", "--g-ink-muted", "--g-surface-alt", "text"),
  P("Muted", "Muted copy on soft ivory", "--g-ink-muted", "--g-surface-soft", "text"),
  P("Muted", "Muted copy on card", "--g-ink-muted", "--g-surface", "text"),
  P("Muted", "Muted on-dark copy on navy", "--g-ink-on-dark-muted", "--g-bg-dark", "text"),
  P("Muted", "Muted on-dark copy on deep navy", "--g-ink-on-dark-muted", "--g-bg-deep", "text"),
  P("Muted", "Muted on-dark copy on raised navy", "--g-ink-on-dark-muted", "--g-surface-dark-raised", "text"),
  P("Muted", "Legacy pattern: ink at 70% opacity on paper (.rq-sub opacity:.7)", "rgb(17 30 51 / 0.7)", "--g-bg", "text"),
  P("Muted", "Legacy pattern: ink at 60% opacity on card (.rq-details dt opacity:.6)", "rgb(17 30 51 / 0.6)", "--g-surface", "text",
    { fix: "Use --g-ink-muted (solid) instead of opacity <0.7" }),
  P("Muted", "Legacy pattern: on-dark ink at 62% opacity on navy (.rs-deal-terms)", "rgb(247 241 230 / 0.62)", "--g-bg-deep", "text"),

  P("Labels", "Gold label/eyebrow text on paper (--g-text-gold)", "--g-text-gold", "--g-bg", "text"),
  P("Labels", "Gold label text on Ivory Stone", "--g-text-gold", "--g-surface-alt", "text"),
  P("Labels", "Gold label text on soft ivory", "--g-text-gold", "--g-surface-soft", "text"),
  P("Labels", "Gold label text on card", "--g-text-gold", "--g-surface", "text"),
  P("Labels", "Gold label text on accent tint pill (over card)", "--g-text-gold", "--g-accent-tint", "text", { bgBase: "--g-surface" }),
  P("Labels", "Brief text gold #7F611F on paper", "#7F611F", "--g-bg", "text"),
  P("Labels", "Brief text gold #7F611F on Ivory Stone", "#7F611F", "--g-surface-alt", "text",
    { fix: "Use #725619 (--g-gold-700), 4.84:1" }),
  P("Labels", "Gold text on navy (--g-text-gold-on-dark)", "--g-text-gold-on-dark", "--g-bg-dark", "text"),
  P("Labels", "Gold text on deep navy", "--g-text-gold-on-dark", "--g-bg-deep", "text"),
  P("Labels", "Royal Gold as text on navy", "--g-accent", "--g-bg-dark", "text"),
  P("Labels", "Royal Gold as text on deep navy", "--g-accent", "--g-bg-deep", "text"),
  P("Labels", "Royal Gold as text on raised navy", "--g-accent", "--g-surface-dark-raised", "text"),
  P("Labels", "Royal Gold as text on paper (FORBIDDEN)", "--g-accent", "--g-bg", "text",
    { fix: "Use --g-text-gold" }),
  P("Labels", "Royal Gold as text on Ivory Stone (FORBIDDEN)", "--g-accent", "--g-surface-alt", "text",
    { fix: "Use --g-text-gold" }),
  P("Labels", "Royal Gold as large display text on paper (FORBIDDEN even large)", "--g-accent", "--g-bg", "large",
    { fix: "Use --g-text-gold or --g-ink with a gold rule" }),

  P("Forms", "Placeholder on card/field surface", "--g-placeholder", "--g-surface", "text"),
  P("Forms", "Placeholder on paper", "--g-placeholder", "--g-bg", "text"),
  P("Forms", "Field border vs field surface (UI)", "--g-field-border", "--g-surface", "ui"),
  P("Forms", "Field border vs paper page (UI)", "--g-field-border", "--g-bg", "ui"),
  P("Forms", "Field border vs Ivory Stone (UI)", "--g-field-border", "--g-surface-alt", "ui"),
  P("Forms", "Error text on card", "--g-error", "--g-surface", "text"),
  P("Forms", "Error text on paper", "--g-error", "--g-bg", "text"),
  P("Forms", "Error text on error bg", "--g-error", "--g-error-bg", "text"),
  P("Forms", "Error text on navy", "--g-error-on-dark", "--g-bg-dark", "text"),
  P("Forms", "Disabled button text on disabled bg (exempt, informative)", "--g-disabled-ink", "--g-disabled-bg", "text"),
  P("Forms", "Dropdown active option: ink on accent tint over card", "--g-ink", "--g-accent-tint", "text", { bgBase: "--g-surface" }),
  P("Forms", "Selected package: ink on strong accent tint over paper", "--g-ink", "--g-accent-tint-strong", "text", { bgBase: "--g-bg" }),

  P("Links", "Link default — ink (underlined) on paper", "--g-ink", "--g-bg", "text"),
  P("Links", "Link hover — text gold on paper", "--g-text-gold-hover", "--g-bg", "text"),
  P("Links", "Link hover — text gold on Ivory Stone", "--g-text-gold-hover", "--g-surface-alt", "text"),
  P("Links", "Link on dark — on-dark ink on navy", "--g-ink-on-dark", "--g-bg-dark", "text"),
  P("Links", "Link hover on dark — gold on navy", "--g-text-gold-on-dark", "--g-bg-dark", "text"),

  P("Buttons", "Primary gold button — navy label on gold", "--g-accent-ink", "--g-accent", "text"),
  P("Buttons", "Primary gold button hover — navy label on light gold", "--g-accent-ink", "--g-accent-hover", "text"),
  P("Buttons", "Gold button with WHITE label (legacy #fff/white)", "#FFFFFF", "--g-accent", "text",
    { fix: "Label must be --g-accent-ink (navy), 6.38:1" }),
  P("Buttons", "Gold button with PAPER label (legacy cp-ivory)", "--g-paper", "--g-accent", "text",
    { fix: "Label must be --g-accent-ink (navy)" }),
  P("Buttons", "Gold button edge vs navy band (UI, informative)", "--g-accent", "--g-bg-dark", "ui"),
  P("Buttons", "Gold button edge vs deep navy (UI, informative)", "--g-accent", "--g-bg-deep", "ui"),
  P("Buttons", "Gold button edge vs paper (UI, informative; text label carries meaning)", "--g-accent", "--g-bg", "ui",
    { fix: "Not required by 1.4.11 (label identifies the control). For icon-only gold controls on light, use navy fill or a --g-text-gold border" }),
  P("Buttons", "Navy button — paper label on navy", "--g-btn-navy-ink", "--g-btn-navy", "text"),
  P("Buttons", "Navy button hover — paper label on navy-800", "--g-btn-navy-ink", "--g-btn-navy-hover", "text"),
  P("Buttons", "Navy button edge vs paper (UI)", "--g-btn-navy", "--g-bg", "ui"),
  P("Buttons", "Gold button arrow chip: gold icon on navy circle", "--g-accent", "--g-navy-900", "ui"),
  P("Buttons", "Ghost button on media: on-dark label on glass over white photo", "--g-ink-on-dark", "--g-overlay-glass", "text",
    { bgBase: "#FFFFFF", fix: "Glass needs >=0.62 alpha over bright media, or sit on a scrimmed zone" }),

  P("Focus", "Focus outline (--g-focus) vs paper", "--g-focus", "--g-bg", "ui"),
  P("Focus", "Focus outline vs Ivory Stone", "--g-focus", "--g-surface-alt", "ui"),
  P("Focus", "Focus outline vs card", "--g-focus", "--g-surface", "ui"),
  P("Focus", "Focus outline vs gold button (outline-offset gap shows page bg; informative)", "--g-focus", "--g-accent", "ui",
    { fix: "Always use outline-offset >= 3px so the ring is measured against the page bg, not the fill" }),
  P("Focus", "Focus outline on dark (--g-focus-on-dark) vs navy", "--g-focus-on-dark", "--g-bg-dark", "ui"),
  P("Focus", "Focus outline on dark vs deep navy", "--g-focus-on-dark", "--g-bg-deep", "ui"),
  P("Focus", "Light focus token used on navy by mistake", "--g-focus", "--g-bg-dark", "ui",
    { fix: "Use --g-focus-on-dark inside dark bands/hero/footer" }),

  P("Lines", "Hairline --g-line on paper (decorative)", "--g-line", "--g-bg", "deco"),
  P("Lines", "Strong line on paper (toggle borders = UI)", "--g-line-strong", "--g-bg", "ui",
    { fix: "For interactive toggles use --g-field-border (4.13:1 on paper); keep --g-line-strong for dividers only" }),
  P("Lines", "Line on dark --g-line-on-dark-strong on navy (decorative)", "--g-line-on-dark-strong", "--g-bg-dark", "deco"),
];

// Hero/media overlay assumption: worst case = pure white image pixel behind text.
const overlayAlphas = [0.45, 0.55, 0.62, 0.66, 0.7, 0.78, 0.86];
const overlayBase = col("--g-navy-950");

// ---- evaluate ---------------------------------------------------------------
function evalPair(p) {
  let bg = col(p.bg);
  if (bg.a < 1) bg = over(bg, col(p.bgBase || "--g-bg"));
  let fg = col(p.fg);
  if (fg.a < 1) fg = over(fg, bg);
  const r = ratio(fg, bg);
  const need = NEED[p.kind];
  const status = p.kind === "deco" ? "n/a (decorative)" : r >= need ? "PASS" : "FAIL";
  return { ...p, fgHex: hex(fg), bgHex: hex(bg), r, need, status };
}
const rows = pairs.map(evalPair);

const overlayRows = overlayAlphas.map((a) => {
  const zone = over({ ...overlayBase, a }, { r: 255, g: 255, b: 255, a: 1 });
  const zoneMid = over({ ...overlayBase, a }, { r: 160, g: 160, b: 160, a: 1 });
  const paper = col("--g-ink-on-dark");
  const gold = col("--g-text-gold-on-dark");
  return {
    a,
    zone: hex(zone),
    body: ratio(paper, zone),
    gold: ratio(gold, zone),
    bodyMid: ratio(paper, zoneMid),
  };
});
// smallest alpha (0.01 steps) giving 4.5:1 / 3:1 for paper text over white
const minAlpha = (target, fgTok) => {
  for (let a = 0; a <= 1.0001; a += 0.01) {
    const z = over({ ...overlayBase, a }, { r: 255, g: 255, b: 255, a: 1 });
    if (ratio(col(fgTok), z) >= target) return a.toFixed(2);
  }
  return ">1";
};

// ---- output -----------------------------------------------------------------
const fmt = (n) => n.toFixed(2) + ":1";
let md = "";
md += "# Gleamio contrast audit\n\n";
md += "Generated by `node brand/system/contrast.mjs --write` from `brand/system/tokens.css` (WCAG 2.x relative luminance; ";
md += "alpha colours composited over their stated base). Thresholds: **text** 4.5:1 (AA normal), **large** 3:1 (AA large ≥24px or ≥18.66px bold), **ui** 3:1 (1.4.11 non-text).\n\n";
md += "Rows marked FAIL are **intentional negative checks** documenting combinations the Builder must not ship; each carries the passing alternative.\n\n";
md += "## Palette adjustment forced by contrast\n\n";
md += "- Brief text gold `#7F611F` passes on paper (5.14:1) but **fails on Ivory Stone (4.08:1)**. Token `--g-text-gold` is darkened to **`#725619`** (6.10:1 paper, 4.84:1 Ivory Stone, 6.86:1 white).\n";
md += "- Royal Gold `#C29A4B` is never text on light surfaces (≤2.62:1). On gold fills the label is navy `#111E33` (6.38:1); white labels fail (2.62:1).\n";
md += "- Focus on light surfaces uses `--g-focus` = `#725619` (Royal Gold would be 2.33:1 on paper); on navy it uses Royal Gold (6.38:1).\n\n";

let group = "";
for (const r of rows) {
  if (r.group !== group) {
    group = r.group;
    md += `\n## ${group}\n\n| Pairing | Foreground | Background | Ratio | Need | Result | Passing alternative |\n|---|---|---|---|---|---|---|\n`;
  }
  const fgName = r.fg.startsWith("--") ? `\`${r.fg}\` ${r.fgHex}` : `${r.fgHex}`;
  const bgName = r.bg.startsWith("--") ? `\`${r.bg}\` ${r.bgHex}` : `${r.bgHex}`;
  const need = r.kind === "deco" ? "—" : `${r.need}:1 (${r.kind})`;
  const res = r.status === "PASS" ? "PASS" : r.status === "FAIL" ? "**FAIL**" : r.status;
  md += `| ${r.desc} | ${fgName} | ${bgName} | ${fmt(r.r)} | ${need} | ${res} | ${r.status === "FAIL" || r.fix ? r.fix || "" : ""} |\n`;
}

md += "\n## Text over hero / media (overlay assumption)\n\n";
md += "Assumption: the worst case is a **pure white** pixel in the photo/video behind the text (bright carpet, window glare). ";
md += "The overlay is navy-950 (`rgb(10 20 38 / a)`) composited over it. \"Mid\" = a mid-grey (#A0A0A0) image pixel, typical of the room footage.\n\n";
md += "| Overlay alpha | Composite over white | Paper body text | Gold-300 text | Paper text, mid-grey image | Body (4.5) | Large (3.0) |\n|---|---|---|---|---|---|---|\n";
for (const o of overlayRows) {
  md += `| ${o.a.toFixed(2)} | ${o.zone} | ${fmt(o.body)} | ${fmt(o.gold)} | ${fmt(o.bodyMid)} | ${o.body >= 4.5 ? "PASS" : "**FAIL**"} | ${o.body >= 3 ? "PASS" : "**FAIL**"} |\n`;
}
md += `\nMinimum navy-950 alpha over a white pixel: **${minAlpha(4.5, "--g-ink-on-dark")}** for body text (4.5:1), **${minAlpha(3, "--g-ink-on-dark")}** for large display text (3:1); `;
md += `gold-300 text needs **${minAlpha(4.5, "--g-text-gold-on-dark")}** (4.5:1) / **${minAlpha(3, "--g-text-gold-on-dark")}** (3:1).\n\n`;
md += "Rules for the Builder:\n";
md += "- Wherever paragraph/label text sits on media, the scrim at that point must be ≥ `--g-overlay-text-zone` (0.62). The proposed `--g-scrim-hero` reaches 0.66 (left) / 0.70 (bottom) where copy sits.\n";
md += "- Large display headlines (≥ 48px Cormorant) in paper may sit on ≥ 0.50 (3:1). A gold-300 italic word inside a headline needs ≥ 0.63 at that point; gold-300 at body size needs ≥ 0.74. Keep body copy, eyebrows and chips in the ≥ 0.62 zone.\n";
md += "- Glass chips/buttons on media (`.rs-deal-chips`, `.rs-deal-arrows`, `.cp-film-control`, `.ar-film-control`) use `--g-overlay-glass` (0.55) **plus** backdrop blur; over a bright frame that is below 4.5:1 for 12–13px text, so raise to 0.70 (`rgb(var(--g-overlay-rgb) / .7)`) for chips with text.\n";
md += "- The existing gradients only darken part of the frame; re-run a visual check on the brightest frame of each video (home RoomStage end state is *bright* by design — that beat is already switched to ink text, keep it).\n";

console.log(md);
const fails = rows.filter((r) => r.status === "FAIL");
console.error(`\n${rows.length} pairs checked, ${fails.length} FAIL (all intentional negative checks: ${fails.every((f) => f.fix) ? "yes" : "NO — investigate"})`);
if (process.argv.includes("--write")) {
  writeFileSync(resolve(root, "qa/contrast.md"), md);
  console.error("wrote qa/contrast.md");
}
