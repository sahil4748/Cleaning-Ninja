# Gleamio — colour map (old hard-coded value → token)

Scope: live CSS only. That is `components/homepage/restore/restore.css` + `quote.css` (`/`), `components/services/restoration/restoration.css` (`/services`), `components/services/carpet/carpet.css` (`/services/carpet-cleaning`), `components/homepage/renewal/legal.css` (`/legal/*`), `components/sections/NotFoundContent.tsx` (404) and `app/globals.css`. `app/homepage.css` is **not imported anywhere**: it is legacy, so leave it or delete it, and don't migrate it.

Tokens live in `brand/system/tokens.css`. `rgb(var(--g-…-rgb) / a)` means "keep the old alpha, swap the RGB".

## 0. Rules that override a mechanical swap

1. **The teal brand colour `#06768d` has three jobs, so it maps to three tokens.** Split it by property:
   - `background` / `fill` (buttons, toggles, icon circles) → `var(--g-accent)`. **The same rule's `color: #fff`/`white`/`var(--cream)`/`var(--cp-ivory)` must become `var(--g-accent-ink)`.** White on gold is 2.62:1, which fails.
   - `color` (text: labels, numbers, hover names, chevrons, eyebrow on light) → `var(--g-text-gold)`.
   - `outline` / focus `border-color` → `var(--g-focus)` on light, `var(--g-focus-on-dark)` in dark/media zones.
   - Decorative `border` (selected package rail, status box) → `var(--g-accent)`.
2. **The light-teal accent (`#8ccfdc`, `#9dd1d5`, `#c5edf4`) is only used on dark/media**, so it maps to `var(--g-text-gold-on-dark)` (#DCC08A) for text and `var(--g-focus-on-dark)` for outlines.
3. **Every media scrim/overlay switches to navy-950** (`--g-overlay-rgb` = `10 20 38`) and keeps its alpha, with the minimums from qa/contrast.md (≥ .62 where body text sits).
4. **Opacity-dimmed text** (`opacity: .6–.72` on text in light zones) → solid `var(--g-ink-muted)`. At 60% opacity, ink measures 4.38:1, which fails.
5. **`#fff` as a surface** (cards, fields, dropdowns, hover fills) → `var(--g-surface)` (#FCF9F3). Pure white looks clinical against paper. `#fff` as **text on dark** → `var(--g-ink-on-dark)`.

## 1. `components/homepage/restore/restore.css` (homepage)

Local variables in `.rs { … }` (lines 2–11): re-point them and most rules follow automatically.

| Old var / value | Role today | New |
|---|---|---|
| `--ivory: #f7f9f9` | page background | `var(--g-bg)` |
| `--linen: #e8f0f2` | alt band | `var(--g-surface-alt)` |
| `--sage: #8ccfdc` | italic accent on dark (`.rs-deals-head h2 span`) | `var(--g-text-gold-on-dark)` |
| `--olive: #06768d` | **text** on light (`.rs-group h3`, `.rs-num`, `.rs-step-n`) | `var(--g-text-gold)` |
| `--olive-d: #06768d` | **fill** (`.rs-btn--ink`, solid-nav CTA, mobile sticky CTA) | `var(--g-accent)`. Pair text `var(--cream)` → `var(--g-accent-ink)` |
| `--char: #0b1d23` | darkest ink / text on cream button | `var(--g-bg-deep)` (as bg), `var(--g-accent-ink)` (as button text) |
| `--ink: #14262b` | body ink | `var(--g-ink)` |
| `--cream: #fbfdfd` | text on dark; `.rs-btn` default fill | text → `var(--g-ink-on-dark)`; `.rs-btn` fill → `var(--g-accent)` with `color: var(--g-accent-ink)` (primary CTA becomes gold) |
| `--brand: #06768d` | fill: `.rs-mail-icon`, calm-beat btn, bright-nav CTA, deal CTA | `var(--g-accent)`. Every paired `color: #fff` → `var(--g-accent-ink)` |
| `--brand-d: #055a6b` | fill hover | `var(--g-accent-hover)`. Paired `color: #fff` (l.70) → `var(--g-accent-ink)` |

Hard-coded values:

| Old | Where (line) | Role | New |
|---|---|---|---|
| `#fff` | 66 `.rs-btn:hover` bg | button hover fill | `var(--g-accent-hover)` |
| `#fff` | 70, 240, 244, 248, 281 text on brand fill | label on CTA | `var(--g-accent-ink)` |
| `#fff` | 148 `.rs-includes--light svg`, 272 arrows, 283 badge | icon/text on dark media | `var(--g-ink-on-dark)` |
| `#fff` | 282 `.rs-deal-cta .rs-btn:hover` bg (text `--char`) | inverted hover | `var(--g-paper)` bg, `var(--g-accent-ink)` text |
| `rgba(20,18,13,.5)` | 42 nav top gradient | **overlay** | `rgb(var(--g-overlay-rgb) / .5)` |
| `rgba(255,255,255,.9)` | 43 solid nav bg | glass surface | `var(--g-nav-solid)` |
| `rgba(20,38,43,.1)` | 43 nav shadow line | hairline | `var(--g-shadow-xs)` / `var(--g-line)` |
| `#16181a` | 76 `.rs-scene` bg | media stage fallback | `var(--g-bg-deep)` |
| `rgba(14,15,16,.5 / 0)` | 83, 195 `.rs-scrim` | **overlay** (hero) | `rgb(var(--g-overlay-rgb) / .66 / 0)`. Raised .5→.66 where hero copy sits (see `--g-scrim-hero`) |
| `rgba(14,15,16,.62 / 0)` | 84, 230 `.rs-scrim` | **overlay** | `rgb(var(--g-overlay-rgb) / .70 / 0)` |
| `rgba(14,15,16,.78)` | 195, 267 scrim / deal shade | **overlay** | `rgb(var(--g-overlay-rgb) / .78)` |
| `rgba(14,15,16,.1)` | 230 | **overlay** tail | `rgb(var(--g-overlay-rgb) / .1)` |
| `rgba(14,15,16,.6)` | 230 | **overlay** | `rgb(var(--g-overlay-rgb) / .62)` |
| `rgba(14,15,16,.55)` | 267 deal shade (left) | **overlay** | `rgb(var(--g-overlay-rgb) / .62)` (text sits there) |
| `rgba(14,15,16,.35)` | 213 mobile CTA shadow | shadow | `var(--g-shadow-md)` |
| `rgba(14,15,16,.25)` | 272 arrow glass | glass on media | `var(--g-overlay-glass)` |
| `rgba(14,15,16,.22)` | 279 chip glass | glass on media w/ 13px text | `rgb(var(--g-overlay-rgb) / .7)` (see contrast.md) |
| `rgba(20,38,43,.25)` | 130, 161, 162 group/FAQ rules | divider | `var(--g-line-strong)` |
| `rgba(20,38,43,.14)` | 131 list rows | divider | `var(--g-line)` |
| `rgba(20,38,43,.35)` | 154 step top rule | decorative rule | `var(--g-line-gold)` (gold rule = brand signature) |
| `rgba(251,253,253,.2)` | 178 footer rule | divider on dark | `var(--g-line-on-dark)` |
| `rgba(251,253,253,.5)` | 272 arrow border | UI border on media | `var(--g-line-on-dark-strong)` |
| `rgba(251,253,253,.45)` | 279 chip border | border on media | `var(--g-line-on-dark-strong)` |
| `#0a1519` | 260 `.rs-deal-stage` bg | media fallback | `var(--g-bg-deep)` |
| `#f7f9f9 #e8f0f2 #8ccfdc #055a6b #fbfdfd #14262b #0b1d23` | 2–11 | var defs | see table above |

Opacity text in light zones: `.rs-head > p` (.8), `.rs-panel p` (.85), `.rs-steps p` (.82), `.rs-faq-list details p` (.85). These pass at ≥ .8, but the clean move is `color: var(--g-ink-muted); opacity: 1`. `.rs-footer-bottom` (.7, on dark) → `color: var(--g-ink-on-dark-muted)`.

## 2. `components/homepage/restore/quote.css` (homepage quote)

| Old | Where | Role | New |
|---|---|---|---|
| `var(--ivory, #f7f9f9)` | `.rq` bg | page bg | `var(--g-bg)` |
| `var(--ink, #14262b)`, `#14262b` | ink everywhere | text | `var(--g-ink)` |
| `#0b1d23` | `.rq-visual` bg | media fallback | `var(--g-bg-deep)` |
| `#fff` | `.rq-visual`, `h2`, `.rq-mail` color | text on media | `var(--g-ink-on-dark)` |
| `#fff` | `.rq-card`, `.rq-control`, `.rq-list` bg | surface | `var(--g-surface)` |
| `#fff` | `.rq-submit` color | label on CTA | `var(--g-accent-ink)` |
| `rgba(8,18,22,.86/.05/.35/0)` | `.rq-visual-shade` | **overlay** | `rgb(var(--g-overlay-rgb) / same α)`, or use `var(--g-scrim-bottom)` for the first layer |
| `rgba(8,18,22,.28)` | `.rq-mail` glass | glass on media | `rgb(var(--g-overlay-rgb) / .62)` (16px text) |
| `#8ccfdc` | `.rq-visual h2 em` | gold accent on media | `var(--g-text-gold-on-dark)` (scrim ≥ .63 behind it) |
| `rgba(255,255,255,.35/.6)` | `.rq-mail` border / hover border | border on media | `var(--g-line-on-dark-strong)` / `rgb(var(--g-gold-500-rgb) / .8)` |
| `rgba(6,118,141,.55)` | `.rq-mail:hover` bg | hover glass | `rgb(var(--g-gold-500-rgb) / .35)` (text stays paper over navy-scrim) |
| `#06768d` | `.rq-mail-icon` bg | icon fill | `var(--g-accent)`, icon colour `var(--g-accent-ink)` |
| `rgba(20,38,43,.08)` | `.rq-card` border | hairline | `var(--g-line)` |
| `rgba(6,118,141,.35)` | `.rq-card` shadow | shadow | `var(--g-shadow-lg)` |
| `rgba(20,38,43,.18)` | `.rq-control` border | **field border (UI)**. Today it is ~1.4:1, which fails 1.4.11 | `var(--g-field-border)` |
| `rgba(20,38,43,.4)` | `::placeholder` | placeholder | `var(--g-placeholder)` |
| `rgba(20,38,43,.45)` | `.rq-select-btn` empty | placeholder | `var(--g-placeholder)` |
| `rgba(6,118,141,.55)` | `.rq-control:hover` border | hover border | `var(--g-ink-muted)` |
| `#06768d` | focus border-color | focus | `var(--g-focus)` |
| `rgba(6,118,141,.16)` | focus ring | halo | `var(--g-focus-ring)` |
| `#b3412d` | invalid border | error | `var(--g-error)` |
| `rgba(179,65,45,.1)` | invalid ring | error halo | `var(--g-error-ring)` |
| `#a13a28` | `.rq-error` | error text | `var(--g-error)` |
| `#06768d` | `.rq-chevron`, `.rq-group > span`, `.rq-option.is-selected` | **text/icon on light** | `var(--g-text-gold)` |
| `rgba(20,38,43,.1)` | `.rq-list` border | hairline | `var(--g-line)` |
| `rgba(11,29,35,.4)` | `.rq-list` shadow | shadow | `var(--g-shadow-pop)` |
| `rgba(6,118,141,.09)` | `.rq-option.is-active`, `.rq-state` bg | tint | `var(--g-accent-tint)` |
| `rgba(6,118,141,.07)` / `.28` | `.rq-package` bg / border | tint / border | `var(--g-accent-tint)` / `var(--g-line-gold)` |
| `#055a6b` | `.rq-package`, `.rq-state` text | text on tint | `var(--g-text-gold)` (5.83:1 on tint) |
| `rgba(6,118,141,.14)` | `.rq-package button:hover` | tint hover | `var(--g-accent-tint-strong)` |
| `#06768d` | `.rq-submit` bg | CTA fill | `var(--g-accent)` |
| `#055a6b` | `.rq-submit:hover` bg | CTA hover | `var(--g-accent-hover)` |
| `rgba(6,118,141,.7)` | `.rq-submit:hover` shadow | CTA glow | `var(--g-shadow-cta)` |
| `#06768d` | `.rq-submit:focus-visible` outline | focus | `var(--g-focus)` |
| `rgba(20,38,43,.12)` | `.rq-details` rules | divider | `var(--g-line)` |
| `#f7f9f9` (1×) | | fallback | `var(--g-bg)` |

Opacity text: `.rq-sub` (.7, 5.5:1, OK), `.rq-fine` (.66), `.rq-details dt` (.6, **fails**). Use `color: var(--g-ink-muted)` and drop the opacity.

## 3. `components/services/restoration/restoration.css` (/services)

Local variables in `.ar-page` (lines 2–9):

| Old var | Role | New |
|---|---|---|
| `--ar-ink: #182322` | ink | `var(--g-ink)` |
| `--ar-dark: #141c1d` | header/hero/footer/mobile bar bg | `var(--g-bg-deep)` |
| `--ar-ivory: #f3f1eb` | page bg | `var(--g-bg)` |
| `--ar-paper: #faf9f5` | raised panel (l.530) | `var(--g-surface)` |
| `--ar-muted: #646b66` | muted text (10 uses, light) | `var(--g-ink-muted)` |
| `--ar-line: #cccfc7` | dividers (6 uses) | `var(--g-line-strong)` (solid-looking rule on paper). Use `var(--g-field-border)` at l.584 if that border outlines a control |
| `--ar-brand: #06768d` | **mixed** | **Split into two vars:** `--ar-brand: var(--g-accent)` (fills/borders: l.104, 349–350, 592, 731, 747, 1168) and new `--ar-brand-text: var(--g-text-gold)`. Replace `var(--ar-brand)` with it at l.132, 321, 354, 515, 635. Focus l.45 → `var(--g-focus)` |
| `--ar-accent: #9dd1d5` | accent on dark (eyebrow, nav hover, em, focus on dark) | `var(--g-text-gold-on-dark)`. At l.49 (outline) and l.174 (border) use `var(--g-focus-on-dark)` |

`white` keyword paired with brand fills: l.105 (`.ar-button`), l.351 (`.is-open .ar-service-toggle`), l.591 (`.ar-package > button:hover`) and the mobile quote button (l.1155 colour context) → `var(--g-accent-ink)`. Other `white` uses: l.76 `.ar-skip` bg → `var(--g-surface)`. l.121 `.ar-button-light:hover` bg → `var(--g-paper)` with `var(--g-accent-ink)` text. l.245, 405, 1250 (text on media/dark) → `var(--g-ink-on-dark)`.

| Old | Line | Role | New |
|---|---|---|---|
| `#055c6e` | 113 `.ar-button:hover` | CTA hover | `var(--g-accent-hover)` |
| `#697271` | 169 `.ar-header-quote` border (dark header) | UI border on dark | `var(--g-line-on-dark-strong)` |
| `#bbc3be` | 192 `.ar-hero-edition` | muted on dark | `var(--g-ink-on-dark-muted)` |
| `#111b1a75` | 232 hero frame gradient | **overlay** | `rgb(var(--g-overlay-rgb) / .46)` |
| `#c2c8c3` | 264 `.ar-hero-foot p` | muted on dark | `var(--g-ink-on-dark-muted)` |
| `#6d7572` | 278 `.ar-explore > span` border | border on dark | `var(--g-line-on-dark-strong)` |
| `#c3c9c2` | 346 `.ar-service-toggle` border | **UI toggle** on light (today 1.6:1, fails) | `var(--g-field-border)` |
| `#2c3431` | 404 `.ar-carpet` bg | media fallback | `var(--g-navy-800)` |
| `#101b1e65` | 435 `.ar-carpet::after` | **overlay** top | `rgb(var(--g-overlay-rgb) / .40)` |
| `#0b171c25` | 437 | **overlay** mid | `rgb(var(--g-overlay-rgb) / .15)` |
| `#0b171cce` | 438 | **overlay** bottom (text zone) | `rgb(var(--g-overlay-rgb) / .81)` |
| `#b2b6ad` | 486 film control border | border on media | `var(--g-line-on-dark-strong)` |
| `#e5e7df` | 490 `.ar-approach` bg | band | `var(--g-surface-alt)` (Ivory Stone) |
| `#bdc4ba` | 503 approach step rules | divider on stone | `var(--g-line-strong)` |
| `#4b564f` | 524 approach p | muted on stone | `var(--g-ink-muted)` (4.74:1) |
| `#faf9f680` | 675 field bg | field surface | `var(--g-surface)` (solid; stops the stone tinting through) |
| `#bfc4bb` | 676 field border | **field border** (today 1.6:1, fails) | `var(--g-field-border)` |
| `#777e74` | 690 placeholder | placeholder (today 3.8:1) | `var(--g-placeholder)` |
| `#a02f23` | 694, 702 | error | `var(--g-error)` |
| `#596459` | 707 `.ar-form-note` | muted | `var(--g-ink-muted)` |
| `#dce9e5` | 730 `.ar-selected-package` bg | tint | `var(--g-accent-tint-strong)` |
| `#53605b` | 782 footer rule | divider on dark | `var(--g-line-on-dark)` |
| `#bbc4bd` | 795 footer small text | muted on dark | `var(--g-ink-on-dark-muted)` |
| `#ffffff30` | 1156 mobile bar top line | divider on dark | `var(--g-line-on-dark)` |
| `#14232280` | 1251 film control bg | glass on media w/ text | `rgb(var(--g-overlay-rgb) / .7)` |

Font sizes: 9px (1), 10px (9) and 11px (15) labels → 12px minimum (see fonts.md).

## 4. `components/services/carpet/carpet.css` (/services/carpet-cleaning)

Local variables in `.cp-page` (lines 2–5):

| Old var | Role | New |
|---|---|---|
| `--cp-paper: #f7f9f9` | page/hero bg | `var(--g-bg)` |
| `--cp-linen: #e8f0f2` | offers band | `var(--g-surface-alt)` |
| `--cp-ink: #14262b` | ink | `var(--g-ink)` |
| `--cp-teal: #06768d` | `.cp-care` band bg (white text), caret | `.cp-care` → `var(--g-bg-dark)` (navy band, paper text). `caret-color` → `var(--g-text-gold)` |
| `--cp-dark: #0b1d23` | footer, hover glass | `var(--g-bg-deep)` |
| `--cp-copper: #a64c35` | primary CTA fill | `var(--g-accent)` |
| `--cp-copper-hover: #8d3b2b` | CTA hover | `var(--g-accent-hover)` |
| `--cp-ivory: #fff8ec` | **label on CTA** | `var(--g-accent-ink)` (paper on gold fails, 2.33:1) |
| `--cp-champagne: #f3d9b8` | arrow chip on CTA | `var(--g-navy-900)` chip, icon `var(--g-accent)` |
| `--cp-line: #c5d3d6` | dividers | `var(--g-line-strong)` |
| `--cp-muted: #415b63` | muted text | `var(--g-ink-muted)` |

| Old | Line | Role | New |
|---|---|---|---|
| `rgba(255,248,236,.23)` | 34, 150 CTA inset highlight | sheen on gold | `var(--g-shadow-gold-inset)` |
| `rgba(76,29,16,.12)` | 34 CTA drop shadow | shadow | `var(--g-shadow-sm)` |
| `#743b2b` | 38 arrow icon colour | icon on chip | `var(--g-accent)` (gold on navy chip, 6.38:1) |
| `#fbfdfd` | 44, 65, 68 text on hero/media | text on dark | `var(--g-ink-on-dark)` |
| `rgba(11,29,35,.08 → .6)` | 45 hero exit gradient | **overlay** | `rgb(var(--g-overlay-rgb) / .08 → .6)` |
| `#8ccfdc` | 52 hero focus outline | focus on media | `var(--g-focus-on-dark)` |
| `#8ccfdc` | 61 `.cp-hero h1 em` | gold accent on media | `var(--g-text-gold-on-dark)` |
| `rgba(5,90,107,.94/.86/.88/.92/.84/.22)` | 53, 181, 206 `.cp-hero-shade` | **teal overlay** behind hero copy | `rgb(var(--g-navy-900-rgb) / same α)`. The navy "brand wash" replaces the teal wash. Keep the alphas (≥ .84 where copy sits, so it passes easily) |
| `rgba(11,29,35,.28/.5/.18/.22/.38)` | 53, 181, 206 | **overlay** | `rgb(var(--g-overlay-rgb) / same α)` |
| `#ecf1f1` | 54, 58 breadcrumb, eyebrow | text on media | `var(--g-ink-on-dark)` |
| `rgba(236,241,241,.35)` | 65, 68 glass border | border on media | `var(--g-line-on-dark-strong)` |
| `rgba(11,29,35,.75)` | 65, 68 glass bg | glass w/ text | `rgb(var(--g-overlay-rgb) / .75)` |
| `#c4d6db` | 66, 69 hover border | border on media | `rgb(var(--g-gold-500-rgb) / .8)` |
| `#c4d6db` | 71, 161 small text on dark | muted on dark | `var(--g-ink-on-dark-muted)` |
| `rgba(140,207,220,.13)` | 72 arrow circle bg | tint on dark | `rgb(var(--g-gold-500-rgb) / .16)` |
| `#c5edf4` | 72, 121, 124 icon/em on teal | accent on dark | `var(--g-text-gold-on-dark)` |
| `rgba(11,29,35,.1)` | 75 offers top shadow | shadow | `0 -20px 56px rgb(var(--g-navy-950-rgb) / .10)` |
| `#f7fbfc` | 82 `.cp-offer-carpet` bg | highlighted card | `var(--g-surface)` |
| `#fff` | 91, 270 offer hover/focus bg | surface hover | `var(--g-ivory-50)` → consider `var(--g-paper)` on stone band |
| `rgba(11,29,35,.6)` | 106 method image fade | **overlay** under caption (38px italic) | `rgb(var(--g-overlay-rgb) / .66)` (gold/paper large text) |
| `#fff` | 107 figcaption, 120 `.cp-care` text | text on dark | `var(--g-ink-on-dark)` |
| `#78b2bf` | 122, 123 care list rules | divider on dark | `var(--g-line-on-dark-strong)` |
| `#8ca5ac` | 142 field border | **field border** (2.4:1 today) | `var(--g-field-border)` |
| `#fff` | 142 field bg | field surface | `var(--g-surface)` |
| `#49656c` | 143 placeholder | placeholder | `var(--g-placeholder)` |
| `#a13128`, `#942d25` | 145, 147 | error border / text | `var(--g-error)` |
| `#d5e1e4` / `#415b63` | 152 disabled submit | disabled | `var(--g-disabled-bg)` / `var(--g-disabled-ink)` |
| `#faeae6` / `#7f3026` | 155 alert status | error box | `var(--g-error-bg)` / `var(--g-error)` |
| `#f7f9f9` | 157 footer text | text on dark | `var(--g-ink-on-dark)` |
| `#36515a` | 161 footer rule | divider on dark | `var(--g-line-on-dark)` |
| `rgba(11,29,35,.22)` | 257 sticky CTA shadow | shadow | `var(--g-shadow-md)` |
| `#e8f0f2`, `#14262b`, `#0b1d23`, `#06768d` (1× each) | 2–3 | var defs | above |

## 5. `components/homepage/renewal/legal.css` (/legal/privacy, /legal/terms)

| Old | Line | Role | New |
|---|---|---|---|
| `#f7f9f9` | 2 page bg | bg | `var(--g-bg)` |
| `#14262b` | 3, 148, 250 | ink | `var(--g-ink)` |
| `#14262b` / `#f7f9f9` | 13–14, 33–34 skip link / dark bar | navy bg, paper text | `var(--g-bg-dark)` / `var(--g-ink-on-dark)` |
| `#06768d` | 21 outline | focus | `var(--g-focus)` |
| `#d3e1e4` | 45, 109, 157 | dividers | `var(--g-line-strong)` |
| `#06768d` | 94, 96 button border + bg | CTA | `var(--g-accent)` |
| `#f7f9f9` | 97 button text | label on CTA | `var(--g-accent-ink)` |
| `#055a6b` | 100 hover bg | CTA hover | `var(--g-accent-hover)` |
| `#3f565d` | 140 muted | muted | `var(--g-ink-muted)` |
| `#e8f0f2` | 180 aside bg | band | `var(--g-surface-alt)` |

Fonts: `--renewal-*` are aliased in tokens, so no edit is needed. Sizes are fine. 13px (l.81) → 14px.

## 6. `components/sections/NotFoundContent.tsx` (404): Tailwind classes

The page uses the legacy `@theme` names. Replace the classes (a sed-able list), because remapping `olive` globally would turn `bg-olive text-cream` into a failing gold+paper pair.

| Old class | New class |
|---|---|
| `bg-cream` | `bg-paper` |
| `fill-cream` | `fill-paper` |
| `text-cream` (on olive-deep btn) | `text-on-dark` on `bg-navy` (button below) |
| `text-charcoal`, `border-charcoal`, `bg-charcoal` | `text-ink`, `border-ink`, `bg-navy` |
| `text-charcoal/75`, `/80` | `text-ink-muted` |
| `text-charcoal/50`, `/30` (9–10px mono decor) | `text-ink-muted` and raise to 12px |
| `bg-charcoal/15`, `border-charcoal/5`, `/10` | `bg-navy/15`, `border-line` |
| `text-charcoal-soft` | `text-navy-700` |
| `fill-charcoal-deep` | `fill-navy-deep` |
| `text-olive` (accent text/icons on cream) | `text-gold-ink` |
| `hover:text-olive` | `hover:text-gold-ink` |
| `text-olive/20` (giant 404 numeral, decorative) | `text-gold/40` (decorative, exempt) |
| `text-olive-deep` (badge text) | `text-gold-ink` |
| `bg-olive/10`, `bg-olive/5`, `border-olive/10` | `bg-gold/15`, `bg-gold/10`, `border-gold/30` |
| `bg-olive` (ping dot), `bg-olive-soft` | `bg-gold` |
| `text-olive-soft/40` | `text-gold/50` |
| `bg-olive-deep` (bar) | `bg-navy` |
| Primary button `bg-olive-deep border-olive-deep text-cream hover:bg-olive hover:border-olive` | `bg-gold border-gold text-navy hover:bg-gold-light hover:border-gold-light` |
| Secondary `border-charcoal text-charcoal hover:bg-charcoal hover:text-cream` | `border-navy text-ink hover:bg-navy hover:text-on-dark` |
| `border-olive`, `hover:border-olive` | `border-gold-ink`, `hover:border-gold-ink` |
| `ring-olive` (focus) | `ring-focus` |
| `bg-surface-muted` | `bg-ivory` |
| `border-border`, `/50`, `/80`, `bg-border` | `border-line-strong`, `border-line`, `bg-line-strong` |
| `bg-[#8B7355]` (l.232, decorative handle) | `bg-gold` |

Copy: "ninja-vanish" in l.90 is a brand-name hit for the copy agent, not this map.

## 7. `app/globals.css`

- Add the tokens `:root`, the reduced-motion block and `@theme inline` from `brand/system/tokens.css`.
- In the existing `@theme`, delete or replace the colliding names (`--color-ivory`, `--color-ink`, `--color-line`, `--color-line-dark`, `--color-surface`, `--font-display`, `--font-body`). The tokens `@theme inline` defines them. Legacy aliases (`--color-cream`, `--color-olive*`, `--color-charcoal*`, `--color-champagne*`, `--color-beige-*`) can stay temporarily for retired components. Once the 404 is migrated, no live page uses them.
- `body`: `background-color: var(--g-bg); color: var(--g-ink);`. Headings: `font-family: var(--g-serif); font-weight: 500; letter-spacing: var(--g-tracking-display); color: var(--g-ink);`. Drop `font-weight: 700` (Cormorant has no 700 loaded).
- `::selection` → `var(--g-selection-bg)` / `var(--g-selection-ink)`.
- `:focus-visible` → `outline: 2px solid var(--g-focus); outline-offset: 3px;`.
- Scrollbar track `var(--g-bg)`, thumb `var(--g-ivory-500)`, hover `var(--g-sand-300)`.
- `.section-*` helpers: cream → `var(--g-bg)`, cream-warm → `var(--g-surface-alt)`, charcoal → `var(--g-bg-dark)`, charcoal-deep → `var(--g-bg-deep)`, with `color: var(--g-ink-on-dark)`.
- `.cn-logo*` classes: rename is the copy/brand agent's call. Colour is untouched.

## 8. Media overlays: summary of every scrim to re-tint

| File | Selector | Old base | New base | Min α where text sits |
|---|---|---|---|---|
| restore.css | `.rs-nav::before` | rgb(20,18,13) | navy-950 | .50 (nav links 14px over hero; already sit on scrim + text-shadow free) |
| restore.css | `.rs-scrim` (3 breakpoints) | rgb(14,15,16) | navy-950 | .62 body / .50 h1 / .63 gold em |
| restore.css | `.rs-deal-shade` | rgb(14,15,16) | navy-950 | .62 |
| restore.css | `.rs-deal-arrows button`, `.rs-deal-chips li` | rgb(14,15,16) | navy-950 | .70 (glass with text) |
| quote.css | `.rq-visual-shade`, `.rq-mail` | rgb(8,18,22) | navy-950 | .62 |
| restoration.css | `.ar-hero-frame::after` | #111b1a | navy-950 | .46 (image label only, large) |
| restoration.css | `.ar-carpet::after` | #101b1e / #0b171c | navy-950 | .81 bottom (copy zone) |
| restoration.css | `.ar-media .ar-film-control` | #142322 | navy-950 | .70 |
| carpet.css | `.cp-hero-shade` | rgb(5,90,107) **teal wash** | **navy-900** wash | ≥ .84 (as-is) |
| carpet.css | `.cp-hero::after`, `.cp-method-image::after`, glass controls | rgb(11,29,35) | navy-950 | .60 / .66 / .75 |
