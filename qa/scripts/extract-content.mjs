#!/usr/bin/env node
// Content inventory extractor.
// Usage: node qa/scripts/extract-content.mjs <outFile> [baseUrl]
//
// For every live page, extracts all text content (textContent, so collapsed /
// hidden content is included), alt text, aria-labels, placeholders, titles,
// option texts, mailto:/tel: hrefs, document metadata and JSON-LD.
// Output: { "<path>": { _meta: {...}, _all: [...unique strings...], "<section-key>": [...] } }
//
// Section keys are derived from semantics only (landmark tag + first heading
// text, then aria-label, then id), never from class names.
// Attribute-derived strings are prefixed, e.g. "[alt] ...", "[aria-label] ...".
// After the static pass, disclosure controls (aria-expanded=false buttons,
// role=tab, comboboxes) are clicked one by one and any newly rendered strings
// are appended, so conditionally-rendered panels are captured too.

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const [, , outFile, baseArg] = process.argv;
if (!outFile) {
  console.error('usage: node qa/scripts/extract-content.mjs <outFile> [baseUrl]');
  process.exit(2);
}
const BASE = (baseArg || 'http://localhost:8136').replace(/\/$/, '');
const PAGES = ['/', '/services', '/services/carpet-cleaning', '/legal/privacy', '/legal/terms', '/this-page-does-not-exist'];

// ---------------------------------------------------------------- in-page code
function extractInPage() {
  const norm = (s) => (s || '').replace(/[  -​  　]/g, ' ').replace(/\s+/g, ' ').trim();
  const INLINE = new Set(['SPAN', 'B', 'STRONG', 'EM', 'I', 'SMALL', 'SUP', 'SUB', 'MARK', 'CODE', 'ABBR', 'TIME', 'U', 'S', 'Q', 'CITE', 'DFN', 'KBD', 'VAR', 'BDI', 'BDO', 'DATA', 'FONT', 'WBR', 'BR', 'INS', 'DEL']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'IFRAME']);
  const SECTION_SEL = 'header, footer, section, aside, dialog, [role="dialog"], [role="alertdialog"], [role="banner"], [role="contentinfo"], [role="region"]';
  const BREAKING_DISPLAY = /^(block|flex|grid|list-item|table|table-row|table-cell|flow-root)$/;

  // Text of a block element: text nodes whose nearest non-inline ancestor is the block.
  // A space is inserted at <br> and at inline elements rendered as blocks (word boundaries only).
  function blockText(el) {
    let out = '';
    const walk = (node) => {
      for (const c of node.childNodes) {
        if (c.nodeType === 3) out += c.nodeValue;
        else if (c.nodeType === 1) {
          if (SKIP.has(c.tagName)) continue;
          if (c.tagName === 'BR') { out += ' '; continue; }
          if (!INLINE.has(c.tagName)) { out += ' '; continue; } // nested block handled separately
          const brk = BREAKING_DISPLAY.test(getComputedStyle(c).display);
          if (brk) out += ' ';
          walk(c);
          if (brk) out += ' ';
        }
      }
    };
    walk(el);
    return norm(out);
  }

  // Outermost section-like ancestor (articles/cards stay grouped under their section).
  function sectionOf(el) {
    let found = null;
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      if (n.matches && n.matches(SECTION_SEL)) found = n;
    }
    // Content in <main> but outside any section (e.g. legal pages) -> "main: <first heading>".
    return found || el.closest('main, [role="main"]');
  }
  const keyCache = new Map();
  const usedKeys = new Map();
  function headingText(sec) {
    const h = sec.querySelector('h1, h2, h3, h4, h5, h6, [role="heading"]');
    return h ? norm(fullText(h)) : '';
  }
  function fullText(el) {
    // textContent with spaces at block/br boundaries
    let out = '';
    const walk = (node) => {
      for (const c of node.childNodes) {
        if (c.nodeType === 3) out += c.nodeValue;
        else if (c.nodeType === 1 && !SKIP.has(c.tagName)) {
          if (c.tagName === 'BR') { out += ' '; continue; }
          const brk = !INLINE.has(c.tagName) || BREAKING_DISPLAY.test(getComputedStyle(c).display);
          if (brk) out += ' ';
          walk(c);
          if (brk) out += ' ';
        }
      }
    };
    walk(el);
    return norm(out);
  }
  function sectionKey(sec) {
    if (!sec) {
      return 'body';
    }
    if (keyCache.has(sec)) return keyCache.get(sec);
    const tag = sec.tagName.toLowerCase();
    const role = sec.getAttribute('role');
    let base;
    if (tag === 'header' || role === 'banner') base = 'header';
    else if (tag === 'footer' || role === 'contentinfo') base = 'footer';
    else {
      const kind = tag === 'section' ? 'section' : tag === 'main' ? 'main' : (role || tag);
      let label = headingText(sec);
      if (!label) {
        const lb = sec.getAttribute('aria-labelledby');
        if (lb) label = norm(lb.split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' '));
      }
      if (!label) label = norm(sec.getAttribute('aria-label'));
      if (!label && sec.id) label = '#' + sec.id;
      if (!label) label = '(untitled)';
      base = `${kind}: ${label.slice(0, 80)}`;
    }
    const n = (usedKeys.get(base) || 0) + 1;
    usedKeys.set(base, n);
    const key = n === 1 ? base : `${base} (${n})`;
    keyCache.set(sec, key);
    return key;
  }

  const sections = {}; // key -> strings
  const order = [];
  const push = (el, s) => {
    s = norm(s);
    if (!s) return;
    const key = sectionKey(sectionOf(el));
    if (!sections[key]) { sections[key] = []; order.push(key); }
    const arr = sections[key];
    if (arr[arr.length - 1] !== s) arr.push(s);
  };

  const ATTRS = [
    ['alt', (e) => e.tagName === 'IMG' || e.tagName === 'AREA' || (e.tagName === 'INPUT' && e.type === 'image')],
    ['aria-label', () => true],
    ['aria-description', () => true],
    ['aria-placeholder', () => true],
    ['aria-roledescription', () => true],
    ['aria-valuetext', () => true],
    ['placeholder', () => true],
    ['title', (e) => e.tagName !== 'LINK' && e.tagName !== 'STYLE'],
  ];

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (SKIP.has(n.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const visit = (el) => {
    for (const [attr, ok] of ATTRS) {
      if (el.hasAttribute(attr) && ok(el)) push(el, el.getAttribute(attr) && `[${attr}] ${el.getAttribute(attr)}`);
    }
    if (el.tagName === 'INPUT' && /^(submit|button|reset)$/i.test(el.type) && el.value) push(el, `[value] ${el.value}`);
    if (el.tagName === 'A' || el.tagName === 'AREA') {
      const href = el.getAttribute('href') || '';
      if (/^(mailto|tel|sms):/i.test(href)) push(el, `[href] ${decodeURIComponent(href)}`);
    }
    if (el.tagName === 'SVG' || el.namespaceURI === 'http://www.w3.org/2000/svg') {
      if (el.tagName.toLowerCase() === 'svg') return; // svg <title>/<text> are handled below as blocks
    }
    // Block text (not inline elements; inline ones are merged into their block)
    if (!INLINE.has(el.tagName)) {
      const t = blockText(el);
      if (t) push(el, t);
    }
  };
  visit(document.body);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) visit(n);

  // ---- metadata
  const metaContent = (sel) => norm(document.querySelector(sel)?.getAttribute('content'));
  const jsonld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
    try { return JSON.parse(s.textContent); } catch { return { _unparsed: s.textContent }; }
  });
  const meta = {
    title: norm(document.title),
    description: metaContent('meta[name="description"]'),
    ogTitle: metaContent('meta[property="og:title"]'),
    ogDescription: metaContent('meta[property="og:description"]'),
    ogSiteName: metaContent('meta[property="og:site_name"]'),
    ogImageAlt: metaContent('meta[property="og:image:alt"]'),
    twitterTitle: metaContent('meta[name="twitter:title"]'),
    twitterDescription: metaContent('meta[name="twitter:description"]'),
    applicationName: metaContent('meta[name="application-name"]'),
    appleWebAppTitle: metaContent('meta[name="apple-mobile-web-app-title"]'),
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
    lang: document.documentElement.lang,
    jsonld,
  };
  return { meta, sections, order };
}

// Flatten JSON-LD into "[jsonld] path: value" strings.
function flattenJsonLd(v, p = '', out = []) {
  if (v === null || v === undefined) return out;
  if (Array.isArray(v)) v.forEach((x, i) => flattenJsonLd(x, `${p}[${i}]`, out));
  else if (typeof v === 'object') for (const [k, x] of Object.entries(v)) flattenJsonLd(x, p ? `${p}.${k}` : k, out);
  else out.push(`[jsonld] ${p}: ${String(v).replace(/\s+/g, ' ').trim()}`);
  return out;
}

function mergeInto(target, order, snap) {
  for (const key of snap.order) {
    if (!target[key]) { target[key] = []; order.push(key); }
    const have = new Set(target[key]);
    for (const s of snap.sections[key]) {
      if (!have.has(s)) { target[key].push(s); have.add(s); }
    }
  }
}

// ---------------------------------------------------------------- main
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const result = {};
const notes = {};

for (const route of PAGES) {
  const page = await context.newPage();
  const resp = await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(500);
  // Scroll through the page to trigger lazy / in-view rendering.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(300);

  const first = await page.evaluate(extractInPage);
  const sections = {};
  const order = [];
  mergeInto(sections, order, first);

  // Interaction pass: open each disclosure control once and harvest new text.
  const controls = await page.$$('button[aria-expanded="false"], [role="tab"][aria-selected="false"], [role="combobox"], summary');
  let clicked = 0, failed = 0;
  for (const c of controls) {
    try {
      const ok = await c.evaluate((e) => !e.closest('form') || e.getAttribute('type') !== 'submit');
      if (!ok) continue;
      await c.scrollIntoViewIfNeeded({ timeout: 1500 });
      await c.click({ timeout: 1500, force: true, noWaitAfter: true });
      await page.waitForTimeout(200);
      if (new URL(page.url()).pathname !== new URL(BASE + route).pathname) { await page.goBack(); failed++; continue; }
      mergeInto(sections, order, await page.evaluate(extractInPage));
      clicked++;
      await page.keyboard.press('Escape').catch(() => {});
    } catch { failed++; }
  }
  notes[route] = { controls: controls.length, clicked, failed };

  const m = first.meta;
  const metaStrings = [
    m.title && `[title] ${m.title}`,
    m.description && `[meta:description] ${m.description}`,
    m.ogTitle && `[og:title] ${m.ogTitle}`,
    m.ogDescription && `[og:description] ${m.ogDescription}`,
    m.ogSiteName && `[og:site_name] ${m.ogSiteName}`,
    m.ogImageAlt && `[og:image:alt] ${m.ogImageAlt}`,
    m.twitterTitle && `[twitter:title] ${m.twitterTitle}`,
    m.twitterDescription && `[twitter:description] ${m.twitterDescription}`,
    m.applicationName && `[application-name] ${m.applicationName}`,
    m.appleWebAppTitle && `[apple-mobile-web-app-title] ${m.appleWebAppTitle}`,
    ...m.jsonld.flatMap((j) => flattenJsonLd(j)),
  ].filter(Boolean);

  const pageOut = { _meta: { url: BASE + route, status: resp ? resp.status() : null, ...m, interaction: notes[route] } };
  pageOut._head = metaStrings;
  for (const k of order) pageOut[k] = sections[k];
  const all = [];
  const seen = new Set();
  for (const s of [...metaStrings, ...order.flatMap((k) => sections[k])]) if (!seen.has(s)) { seen.add(s); all.push(s); }
  pageOut._all = all;
  result[route] = pageOut;
  console.log(`${route}  status=${pageOut._meta.status}  sections=${order.length}  strings=${all.length}  controls clicked=${clicked}/${controls.length}`);
  await page.close();
}

await browser.close();
fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(result, null, 2) + '\n');
console.log(`wrote ${outFile}`);
