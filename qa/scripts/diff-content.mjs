#!/usr/bin/env node
// Content diff for the rebrand.
// Usage: node qa/scripts/diff-content.mjs <baseline.json> <new.json> [--strict] [--strict-brand] [--json <report.json>]
//
// Compares each page's `_all` strings as multisets of normalised strings, after
// applying the allowed brand substitutions to the baseline:
//   "Cleaning Ninja" -> "Gleamio Carpet Cleaning"   (variant "full")
//   "Cleaning Ninja" -> "Gleamio"                   (variant "short")
// (per occurrence, so mixed strings like "X — Gleamio Carpet Cleaning | Gleamio" match).
// `cleaningninja.co` (contact email / domain) is protected and must stay unchanged.
//
// Classes of difference:
//   brand        allowed  baseline string matched after a brand substitution (variant reported)
//   brand-pun    allowed  baseline string with a "ninja" pun removed/rewritten (paired with its replacement when similar)
//   minor/ui     reported presentational: counters ("01", "/ 06"), no-letter strings, case/punctuation-only
//                changes, counters split from labels, text present but segmented differently (reflow)
//   content      FAIL     any other removed or added string
//   residual-brand        "ninja" still present in the new output outside cleaningninja.co
//                         (reported; fails only with --strict-brand)
// Exit code 1 if any `content` difference (or minor/ui with --strict, residual-brand with --strict-brand).

import fs from 'node:fs';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const jsonIdx = args.indexOf('--json');
const jsonOut = jsonIdx >= 0 ? args[jsonIdx + 1] : null;
const allowArgIdx = args.indexOf('--allow');
const [baseFile, newFile] = args.filter((a, i) => !a.startsWith('--') && !(jsonIdx >= 0 && i === jsonIdx + 1) && !(allowArgIdx >= 0 && i === allowArgIdx + 1));
if (!baseFile || !newFile) {
  console.error('usage: node qa/scripts/diff-content.mjs <baseline.json> <new.json> [--strict] [--strict-brand] [--json out.json]');
  process.exit(2);
}
const base = JSON.parse(fs.readFileSync(baseFile, 'utf8'));
const next = JSON.parse(fs.readFileSync(newFile, 'utf8'));

const allowIdx = args.indexOf('--allow');
const allowFile = allowIdx >= 0 ? args[allowIdx + 1] : null;
const ALLOW = allowFile ? JSON.parse(fs.readFileSync(allowFile, 'utf8')) : {};
const norm = (s) => String(s).normalize('NFC').replace(/[  -​  　]/g, ' ').replace(/\s+/g, ' ').trim();
const PROTECT = /cleaningninja\.co/gi;
const mask = (s) => s.replace(PROTECT, '\u0000CNCO\u0000');
const unmask = (s) => s.replace(/\u0000CNCO\u0000/g, 'cleaningninja.co');
const BRAND = /cleaning\s+ninja/gi;
const VARIANTS = { full: 'Gleamio Carpet Cleaning', short: 'Gleamio' };
const hasNinja = (s) => /ninja/i.test(mask(s).replace(/\u0000CNCO\u0000/g, ''));
const caseLike = (match, repl) => (match === match.toUpperCase() ? repl.toUpperCase() : repl);

// All substitution candidates for a string: each occurrence -> full|short (capped at 2^6 combos).
function brandCandidates(s) {
  const m = mask(s);
  const parts = m.split(BRAND);
  const matches = m.match(BRAND) || [];
  if (!matches.length) return [];
  const n = Math.min(matches.length, 6);
  const out = [];
  for (let combo = 0; combo < 1 << n; combo++) {
    let r = parts[0];
    const used = [];
    for (let i = 0; i < matches.length; i++) {
      const v = i < n && combo & (1 << i) ? 'short' : 'full';
      used.push(v);
      r += caseLike(matches[i], VARIANTS[v]) + parts[i + 1];
    }
    const variant = used.every((v) => v === 'full') ? 'full' : used.every((v) => v === 'short') ? 'short' : 'mixed';
    out.push({ text: unmask(r), variant });
  }
  return out;
}

const stripPrefix = (s) => s.replace(/^\[[^\]]+\]\s*/, '');
const loose = (s) => stripPrefix(s).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '');
const isPresentational = (s) => {
  const t = stripPrefix(s);
  return !/\p{L}/u.test(t) || /^[\s\d\/.\-–—:|·•()+%#]*$/.test(t) || t.length <= 2;
};
const stripCounter = (s) => s.replace(/^(\[[^\]]+\]\s*)?(\d{1,2}|[ivx]+)[.)]?\s+(?=\p{L})/iu, '$1');
const tokens = (s) => new Set(stripPrefix(s).toLowerCase().replace(/ninja[-\s]?\w*/g, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2));
const jaccard = (a, b) => {
  const A = tokens(a), B = tokens(b);
  if (!A.size && !B.size) return 0;
  let i = 0;
  for (const x of A) if (B.has(x)) i++;
  return i / (A.size + B.size - i);
};

class Multiset {
  constructor(items = []) { this.m = new Map(); for (const x of items) this.add(x); }
  add(x) { this.m.set(x, (this.m.get(x) || 0) + 1); }
  has(x) { return (this.m.get(x) || 0) > 0; }
  take(x) { if (!this.has(x)) return false; this.m.set(x, this.m.get(x) - 1); return true; }
  list() { return [...this.m].flatMap(([k, n]) => Array(n).fill(k)); }
}

const report = {};
let fail = false;
const pages = [...new Set([...Object.keys(base), ...Object.keys(next)])];

for (const page of pages) {
  const r = (report[page] = { brand: [], brandPun: [], minor: [], removed: [], added: [], residualBrand: [], variants: { full: 0, short: 0, mixed: 0 } });
  if (!base[page]) { r.added.push(`(page not in baseline)`); fail = true; continue; }
  if (!next[page]) { r.removed.push(`(page missing from new output)`); fail = true; continue; }
  const bList = (base[page]._all || []).map(norm).filter(Boolean);
  const nList = (next[page]._all || []).map(norm).filter(Boolean);
  const N = new Multiset(nList);
  for (const s of nList) if (hasNinja(s)) r.residualBrand.push(s);

  // 1. exact
  let removed = [];
  for (const b of bList) if (!N.take(b)) removed.push(b);
  // 2. brand substitution
  const rem2 = [];
  for (const b of removed) {
    const hit = brandCandidates(b).find((c) => N.has(c.text));
    if (hit) { N.take(hit.text); r.brand.push({ from: b, to: hit.text, variant: hit.variant }); r.variants[hit.variant]++; }
    else rem2.push(b);
  }
  removed = rem2;
  let added = N.list();

  // 3. minor/ui: loose-equal (case/punctuation), counter split, then presentational
  const takeFrom = (arr, pred) => { const i = arr.findIndex(pred); return i >= 0 ? arr.splice(i, 1)[0] : undefined; };
  const subVariants = (b) => [b, ...brandCandidates(b).map((c) => c.text)];
  removed = removed.filter((b) => {
    const keys = subVariants(b).map(loose);
    let a = takeFrom(added, (x) => keys.includes(loose(x)));
    if (a !== undefined) { r.minor.push({ kind: 'case/punctuation', from: b, to: a }); return false; }
    const sk = subVariants(stripCounter(b)).map(loose);
    a = takeFrom(added, (x) => sk.includes(loose(stripCounter(x))));
    if (a !== undefined) { r.minor.push({ kind: 'counter', from: b, to: a }); return false; }
    return true;
  });

  // 4. brand puns: baseline strings still mentioning ninja (outside the contact domain)
  removed = removed.filter((b) => {
    if (!hasNinja(b)) return true;
    let best = -1, bestScore = 0;
    added.forEach((a, i) => {
      const samePrefix = (b.match(/^\[[^\]]+\]/) || [''])[0] === (a.match(/^\[[^\]]+\]/) || [''])[0];
      const sc = jaccard(b, a) + (samePrefix && /^\[/.test(b) ? 0.25 : 0);
      if (sc > bestScore) { bestScore = sc; best = i; }
    });
    if (best >= 0 && bestScore >= 0.35) { r.brandPun.push({ from: b, to: added.splice(best, 1)[0] }); return false; }
    // Positional pairing: the added string that sits where b sat (right after b's nearest surviving predecessor).
    const bi = bList.indexOf(b);
    for (let j = bi - 1; j >= 0; j--) {
      const ni = nList.indexOf(bList[j]);
      if (ni < 0) continue;
      const cand = nList.slice(ni + 1, ni + 3).find((x) => added.includes(x));
      if (cand !== undefined) { added.splice(added.indexOf(cand), 1); r.brandPun.push({ from: b, to: cand, paired: 'position' }); return false; }
      break;
    }
    r.brandPun.push({ from: b, to: null });
    return false;
  });

  // 5. reflow: text still present but segmented differently
  const nJoined = nList.map(loose).join('');
  const bJoined = bList.flatMap((b) => subVariants(b)).map(loose).join('|');
  removed = removed.filter((b) => {
    if (isPresentational(b)) { r.minor.push({ kind: 'presentational', removed: b }); return false; }
    const k = subVariants(b).map(loose);
    if (k[0].length >= 12 && k.some((x) => nJoined.includes(x))) { r.minor.push({ kind: 'reflow', removed: b }); return false; }
    return true;
  });
  added = added.filter((a) => {
    if (hasNinja(a)) return true;
    if (isPresentational(a)) { r.minor.push({ kind: 'presentational', added: a }); return false; }
    const k = loose(a);
    if (k.length >= 12 && bJoined.includes(k)) { r.minor.push({ kind: 'reflow', added: a }); return false; }
    return true;
  });

  // 6. explicit, reviewed allowlist (qa/allowed-changes.json): documented UI additions / brand-pun removals.
  const allow = ALLOW[page] || { added: [], removed: [] };
  const allowAll = ALLOW['*'] || { added: [], removed: [] };
  const okAdd = new Set([...(allow.added || []), ...(allowAll.added || [])].map(norm));
  const okRem = new Set([...(allow.removed || []), ...(allowAll.removed || [])].map(norm));
  r.allowlisted = [];
  removed = removed.filter((b) => (okRem.has(b) ? (r.allowlisted.push(`- ${b}`), false) : true));
  added = added.filter((a) => (okAdd.has(a) ? (r.allowlisted.push(`+ ${a}`), false) : true));

  r.removed = removed;
  r.added = added;
  if (removed.length || added.length) fail = true;
  if (flags.has('--strict') && r.minor.length) fail = true;
  if (flags.has('--strict-brand') && r.residualBrand.length) fail = true;
}

// ---------------------------------------------------------------- output
const q = (s) => JSON.stringify(s);
for (const [page, r] of Object.entries(report)) {
  const status = r.removed.length || r.added.length ? 'FAIL' : 'ok';
  console.log(`\n=== ${page}  [${status}]  brand=${r.brand.length} (full ${r.variants.full}, short ${r.variants.short}, mixed ${r.variants.mixed})  pun=${r.brandPun.length}  minor/ui=${r.minor.length}  removed=${r.removed.length}  added=${r.added.length}  residual-ninja=${r.residualBrand.length}`);
  for (const b of r.brand) console.log(`  brand[${b.variant}]  ${q(b.from)}  ->  ${q(b.to)}`);
  for (const b of r.brandPun) console.log(`  brand-pun  ${q(b.from)}  ->  ${b.to === null ? '(removed)' : q(b.to)}`);
  for (const m of r.minor) console.log(`  minor/ui(${m.kind})  ${m.from !== undefined ? `${q(m.from)} -> ${q(m.to)}` : m.removed !== undefined ? `- ${q(m.removed)}` : `+ ${q(m.added)}`}`);
  for (const s of r.allowlisted || []) console.log(`  allowlisted  ${q(s)}`);
  for (const s of r.removed) console.log(`  REMOVED  ${q(s)}`);
  for (const s of r.added) console.log(`  ADDED    ${q(s)}`);
  for (const s of r.residualBrand) console.log(`  residual-ninja${flags.has('--strict-brand') ? ' (FAIL)' : ''}  ${q(s)}`);
}
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2) + '\n');
console.log(`\n${fail ? 'FAIL: non-allowed content differences found' : 'PASS: no non-allowed content differences'}`);
process.exit(fail ? 1 : 0);
