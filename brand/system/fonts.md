# Gleamio — font setup (proposal)

Display: **Cormorant Garamond** 400/500/600 + italic 400/500. Body: **Manrope** 400/500/600/700.
Both come from `next/font/google`. It downloads and self-hosts the files at build time. No new npm deps, and the browser makes no runtime request to Google.

## Decision: one global set in `app/layout.tsx`, legacy variable names aliased in tokens

**Today.** Fonts load in five places:
- `app/layout.tsx` loads Plus Jakarta Sans + Inter (`--font-display-sans`, `--font-inter`). It is used by the 404 page and the Tailwind `font-display`/`font-body` utilities.
- `app/page.tsx` and `app/services/carpet-cleaning/page.tsx` load Hanken Grotesk + Instrument Serif as `--renewal-sans`/`--renewal-serif`, on a wrapper `<div>`.
- `app/services/page.tsx` loads the same two faces as `--restoration-sans`/`--restoration-serif`.
- `components/homepage/renewal/LegalPage.tsx` (live legal pages) loads them again. `components/homepage/prototype/LegalPage.tsx` also has a copy, but that page is retired.

**Proposal.**
1. Load the two new faces once, in `app/layout.tsx`, as `--g-font-display` / `--g-font-body` on `<html>`.
2. `brand/system/tokens.css` aliases the legacy names in `:root`:
   ```css
   --renewal-serif: var(--g-font-display);   --renewal-sans: var(--g-font-body);
   --restoration-serif: var(--g-font-display); --restoration-sans: var(--g-font-body);
   ```
   So `restore.css`, `quote.css`, `restoration.css`, `carpet.css` and `legal.css` need **zero font edits**.
3. Remove the per-page `Hanken_Grotesk`/`Instrument_Serif` imports and the `${sans.variable} ${serif.variable}` wrapper class from the four files above. If those classes stay, the wrapper `<div>` redefines `--renewal-*` and **overrides the alias**, and the old faces come back.
4. Remove Plus Jakarta Sans + Inter from `layout.tsx`. Point the Tailwind `--font-display`/`--font-body` at the new faces (done in the tokens `@theme inline` block). The 404 page then picks up the brand faces with no class changes.

**Why global and not per-page.**
- One brand, one type system. The 404 page, legal pages, nav and footer can't drift.
- It ends the duplicate faces: today the site loads four families, and this cuts it to two. That means fewer preloads per route and less CSS.
- The churn is smallest: four files lose ~15 lines each, `layout.tsx` swaps two imports, and no section CSS changes.
- Keeping the legacy variable names as aliases makes the swap reversible and lets the CSS be renamed later (`--renewal-serif` → `--g-serif`) as a separate, optional clean-up.

## Exact code for `app/layout.tsx`

```tsx
import { Cormorant_Garamond, Manrope } from 'next/font/google'

const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--g-font-display',
  display: 'swap',
  // adjustFontFallback defaults to true: Next generates a size-adjusted
  // Georgia/Times fallback, so swap causes minimal layout shift.
})

const body = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--g-font-body',
  display: 'swap',
})

// <html lang="en-AU" className={`${display.variable} ${body.variable}`}>
// <body className="bg-paper text-ink font-body antialiased">
```

Notes:
- `style: ['normal','italic']` with weights 400/500/600 also downloads italic 600. Next/font has no per-style weight list. The cost is about 25 KB woff2 for latin. If that matters, use two calls: one `Cormorant_Garamond({ weight: ['400','500','600'], style: 'normal', variable: '--g-font-display' })`, and a second italic-only call with `weight: ['400','500']` and its own variable (`--g-font-display-italic`). Then point `em`/`i` in display contexts at that variable. Recommendation: accept the single call. It's simpler, and the size is modest.
- Manrope is a variable font on Google Fonts. Passing weights still subsets correctly. You can also omit `weight` to get the full 200–800 axis as one file, which is often *smaller* than four statics. Prefer omitting `weight` if the build output shows multiple files.
- Use `body` as the variable name, not `sans`, so it doesn't collide with existing `sans` consts during the edit.

Edit in `app/page.tsx`, `app/services/page.tsx`, `app/services/carpet-cleaning/page.tsx` and `components/homepage/renewal/LegalPage.tsx`: delete the `next/font/google` import, the `sans`/`serif` consts, and the `${sans.variable} ${serif.variable}` className. Keep the wrapper element if it carries other classes, otherwise use a fragment.

## Size and metric adjustments

Cormorant Garamond has a **small x-height** (about 0.40 em, against about 0.46 for Instrument Serif). It is also wider and lighter in colour. Manrope has a **large x-height** and is wider than Hanken Grotesk.

| Context | Current (Instrument Serif / Hanken) | Gleamio rule |
|---|---|---|
| Display clamp() headlines (hero h1, `.rs-deals-head h2`, `.ar-*` h1/h2, `.cp-hero h1`, `.rq-visual h2`) | e.g. `clamp(76px, 11.4vw, 196px)` | Multiply each clamp term by **1.08–1.12** (token `--g-display-scale: 1.1`). Check that hero h1 still fits on 393px and 1440×900. Where it overflows, scale min/vw by 1.08 and leave max alone. |
| Display weight | 400 | **500** for 28–64px headings (400 Cormorant looks thin at mid sizes on navy). **400** only for ≥ 64px or italic flourishes. **600** only for small-caps/eyebrows in serif, if used. |
| Display line-height | 0.88–0.95 | **0.95–1.02** (`--g-leading-display: .98`). Cormorant's ascenders and descenders are tall, and at 0.88 accents collide. |
| Display tracking | −0.02 to −0.04em | **−0.01 to −0.015em** (`--g-tracking-display`). Cormorant is already tightly fitted, and −0.04em causes letters to touch. |
| Serif accents in small sizes (`.rs-name`, FAQ summaries, `.rs-footer-mail`, `.ar-*` 25–34px) | 24–46px | Minimum **26px** at weight 500. Below about 22px Cormorant is unsuitable. Use Manrope 600 instead. |
| Italic accent words (`h2 em`, `.rs-step-n`, `.cp-method-image figcaption`) | 400 italic | **500 italic**. Instrument's italic is heavier than Cormorant's 400 italic. |
| Body copy (Manrope) | 15–17px | Minimum **16px** for paragraphs. Manrope's large x-height means 16px reads like about 17px Hanken, so keep existing 16–17px values and don't scale up. Line-height 1.6–1.7. |
| Small copy / fine print / form notes | 12.5–14px | Minimum **14px** (`--g-text-min-small`). `.rs-deal-terms` (12.5px) and `.rq-fine` (12–13px) go up to 14px. Opacity dimming goes away: use `--g-ink-muted`. |
| Uppercase tracked labels / eyebrows / breadcrumbs | 9–12px, tracking .14–.22em | Minimum **12px**, weight **600**, tracking **.12–.16em** (`--g-tracking-label`). `restoration.css` has 9px, 10px (×9) and 11px (×15) sizes: raise all to 12px. Manrope is wide, so cut tracking from .22em to .16em to keep line lengths. |
| Buttons | 13–16px / 500 | Manrope **600**, 15–16px. Navy-on-gold needs a little more weight for crispness. |
| Numerals (`.rs-num`, prices, counts) | tabular | Manrope supports `font-variant-numeric: tabular-nums`. Keep it. Cormorant has old-style figures by default: for prices in serif add `font-variant-numeric: lining-nums`. |

Fallback stacks are already in tokens: `--g-serif` → Cormorant, Iowan Old Style, Georgia, serif. `--g-sans` → Manrope, system-ui. Section CSS that appends its own fallbacks (`var(--renewal-serif), Georgia, serif`) keeps working.
