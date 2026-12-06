# Gleamio rebrand — recon & plan

Branch `feat/gleamio-rebrand`, cut from `origin/main` @ 2db470f. No `prod` branch exists; `AGENTS.md` names `main` as live production (to be confirmed against Vercel once team access is granted).

## Baseline
- Framework: Next.js 16 App Router, React 19, Tailwind v4 (+ large hand-written CSS per section), GSAP/Lenis motion, next/font (Hanken Grotesk + Instrument Serif).
- `npm ci` OK; `npm run build` OK (prebuild runs `check:content` + `check-release`).
- Baseline screenshots: `qa/before/*-{mobile-393x852,desktop-1440x900}.png`.

## Live pages (everything else is 308-redirected to `/` by next.config.js)
| Route | Component |
|---|---|
| `/` | `components/homepage/restore/Restore.tsx` (+ RoomStage, QuotePanel, `../renewal/content`) |
| `/services` | `components/services/restoration/RestorationPage.tsx` |
| `/services/carpet-cleaning` | `components/services/carpet/CarpetPage.tsx` |
| `/legal/privacy`, `/legal/terms` | `components/homepage/renewal/LegalPage.tsx` |
| 404 | `components/sections/NotFoundContent.tsx` |

## Brand-name hit list (shipped code)
- Metadata: `app/layout.tsx`, `app/page.tsx`, `app/services/**/page.tsx`, `app/legal/*/page.tsx`, `app/not-found.tsx` (+ retired pages' metadata).
- Config/schema: `content/business-config.ts` (`businessName`), `lib/schema.ts` via BUSINESS_CONFIG, `public/site.webmanifest`.
- Components: `restore/Mark.tsx`, `restoration/Primitives`, `renewal/Homepage.tsx`, `components/brand/Logo.tsx`, `NinjaMedia.tsx`, headers/footers, quote forms (mailto subject/body), legal copy.
- Email templates: `lib/platform/email.ts`.
- Assets: `public/branding/*.svg`, `favicon.*`, `safari-pinned-tab.svg`, `og-logo-card-1200x630.png`, apple/android icons.
- CSS class names containing `ninja` (`app/homepage.css`, `homepage-*.css`): invisible, renamed where cheap.
- Scripts/tests: `scripts/check-banned-content.ts`, `scripts/validate-seo.ts`, Playwright specs.
- Docs/history (`docs/`, `.agent/`, `experiments/`, root *.md): not shipped; left as history.

## Risks / decisions
1. **Contact email and domain contain "ninja"**: `contact@cleaningninja.co`, canonical `https://cleaningninja.co`. Rule 2 says contact details stay word-for-word, and the domain is production infrastructure. **Decision: keep them unchanged** and report this as the only "ninja" left in the shipped site. Changing them needs the owner to set up a new domain and mailbox.
2. **No public phone number** (`publicPhone: null`). A `tel:` CTA would mean inventing a contact detail. **Decision: the thumb-reach mobile CTA is "Get a free quote" plus email**, and a `tel:` link appears automatically if a number is ever added to config.
3. `next.config.js` blocks production builds unless release-readiness is APPROVED. Previews are unaffected.
4. The site is `noindex` (`SITE_CONFIG.indexable=false`) by owner decision. Leave as is. The SEO score may reflect this.
5. Heavy GSAP/video pages: performance target risk on mobile Lighthouse.
6. Palette, fixed from samples of the reference image (`qa/scripts/sample-palette.mjs` → navy #111E31, gold #B78A43–#AE803A, ivory #DCC8B0 in shade):
   - Midnight Navy `#111E33` · deep navy `#0A1426`
   - Royal Gold `#C29A4B` (accent/CTA fill; never text on ivory)
   - Text gold `#7F611F` (gold text on ivory/paper; target ≥4.5:1)
   - Ivory Stone `#E6D7BD` · paper `#F7F1E6`
