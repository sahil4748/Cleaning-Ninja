import { wordSvg, C, f } from './lib.mjs';
import { glintWordmark } from './marks.mjs';
import { renderSvg, closeBrowser } from './render.mjs';
const w = glintWordmark();
const W = w.width + 40;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -25 ${f(W)} 135"><rect x="-20" y="-25" width="100%" height="100%" fill="${C.navy}"/><g fill="${C.ivory}">${w.fg}</g><g fill="${C.gold}">${w.accent}</g></svg>`;
await renderSvg(svg, 2000, Math.round(2000*135/W), process.argv[2]);
await closeBrowser();
