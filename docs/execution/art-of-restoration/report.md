# Cleaning Ninja — The Art of Restoration

Completed local feature preview, 22 October 2026. Built with GPT-6 Astra implementation and an independent browser/media review.

Preview: http://127.0.0.1:8136/services

Branch: `codex/art-of-restoration`. Based on freshly fetched production `origin/main`, `d7a9beb255b39d7b8193aa7271ee64b0a9c14e03`. The older local `main` was not used as the comparison baseline. No push, merge or deployment was performed. The original dirty `rebuild-2026` checkout is preserved.

## Delivered experience

One route contains eleven complete, individually illustrated service disclosures: carpet, upholstery and curtains, rugs, mattresses, leather, commercial, end of lease, stain and odour, tile and grout, pest control, and car seats. The repository's renewal content module supplies their names, descriptions and inclusions. Five existing packages retain their scope and personalised quote model. No dollar prices, discount claims, reviews or guarantees were added.

The composition moves from a charcoal architectural opening to an ivory service index, a full-width carpet extraction film, service-planning steps, package exploration, quote form, and the original “Your mess our mission” tagline. Original logo, brand teal, locally served Hanken Grotesk and Instrument Serif establish the identity. Mobile has dedicated film framing, scale, navigation and a persistent quote action.

Native scrolling, responsive GSAP reveals, restrained desktop image movement and accessible disclosures keep services available without waiting for an animation. Films pause outside view, provide explicit controls, and retain posters for reduced motion, Save Data, slow connections, blocked autoplay and media failures. Accordion changes refresh downstream motion measurements.

## Scope and integration

New components, styles and media live under `components/services/restoration` and `public/media/restoration`. The route imports these directly. Exactly two compatibility corrections were necessary: remove the exact `/services` redirect (while preserving retired child-route behavior), and exempt `/services` from the legacy shell. The existing carpet route continues to return 200; other retired service routes retain their redirect.

`app/page.tsx`, homepage components, the existing carpet components, API routes, lead client/schema, database implementation, shared brand assets, release settings and noindex guards have no changes against the base commit. No package dependency was added.

The form uses the existing `submitLead` and `LeadSchema`, with `/services` attribution, durable-acceptance semantics and idempotent retries. Service/package actions prefill the form and focus its heading; generic actions clear stale selection. Where the public eleven-service taxonomy differs from the existing backend catalogue, the precise human-readable service is preserved in the description instead of adding an invalid structured ID. The backend contract remains unchanged.

## Visual critique and corrections

The five most consequential weaknesses found in rendered review were corrected:

1. The dark logo variant disappeared into the opening. Used the existing light wordmark asset and verified the footer as well.
2. Desktop opening proportions delayed the film. Tightened header/title spacing and frame height, while retaining the independently composed portrait opening.
3. Mobile supporting copy and fine print lacked readable hierarchy. Increased supporting sizes, made service relevance explicit, and strengthened package/quote text.
4. The original carpet image looked colder than the architectural sequence. Replaced it with the accepted new extraction poster and checked the complete service-artwork set for cohesion.
5. Disclosure changes could leave later reveals hidden, and desktop image optimisation could leave an opened panel blank. Added layout-driven ScrollTrigger refresh and shipped explicit 640px/1280px WebP derivatives, loading the selected image immediately.

Additional corrections: reset video frames when changing aspect ratio or reduced-motion preference, hide the skip link until focus, and wait for film fades to settle before screenshots. Repeated full-page and section captures after corrections show no horizontal overflow, failed responses or browser runtime errors at 390, 768 and 1440px.

## Media production

The owner approved exactly 35 credits: four silent 5-second Kling 3.0 pro jobs at 8.75 credits each. Cinema Studio 4.0 was documented publicly but absent from the connected model catalogue. No extra generations or retries were submitted.

Opening landscape, opening portrait and extraction landscape passed review. The generated extraction portrait was rejected because the tool left the frame. A carefully inspected portrait crop of the accepted landscape shot supplies mobile extraction without another generation. Four H.264 fast-start web variants and their WebP posters are integrated. Total films are approximately 3.64 MB across all four variants; each device requests its matching variants. Nonessential service imagery loads on selection. AI media is illustrative, not customer-job evidence. No generation dependency remains pending.

Exact prompts, framing, constraints, cost preflight, model choice and generation IDs: [production.md](production.md). Research and reference decisions: [research.md](research.md).

## Verification actually performed

| Check | Result |
|---|---|
| Production build, including content and release prechecks | Passed |
| Typecheck | Passed |
| Repository lint | Passed; 0 errors, 62 pre-existing warnings |
| Existing unit suite | 23/23 passed |
| Focused Playwright, Chromium / Firefox / WebKit | 24/24 passed, no retries |
| All eleven service images/disclosures at 320, 390, 768, 1440px | Passed in all three engines |
| All service and package CTA payloads | Passed existing schema with correct source and selection context |
| Validation, malformed acceptance, retry key, durable mock acceptance, second enquiry | Passed |
| Keyboard, reduced motion, Save Data, film pause/source change | Passed |
| Dynamic disclosure/reveal geometry | Passed |
| Actual local quote API without provider credentials | Expected 503; input retained and no false success |
| Protected source diff and `git diff --check` | Clean |

The content scanner reports 0 critical, 0 high and 16 medium findings: 14 inherited findings and two CSS `color` false positives in the new stylesheet. No new public-copy violation was reported. The browser report is [browser-results.json](browser-results.json); screenshot runtime/overflow observations are [visual-results.json](visual-results.json).

All submissions used synthetic data. The local server intentionally has provider credentials disabled. Mocked durable acceptance proves the UI contract, not production database persistence or email delivery. No real lead or message was sent. Public hosting and live delivery validation are outside this completed local preview.

## Visual evidence

- [Desktop opening](screenshots/hero-1440.jpg) · [Full desktop](screenshots/full-1440.jpg)
- [Tablet opening](screenshots/hero-768.jpg) · [Full tablet](screenshots/full-768.jpg)
- [Mobile opening](screenshots/hero-390.jpg) · [Full mobile](screenshots/full-390.jpg)
- [Carpet film on mobile](screenshots/carpet-film-390.jpg)
- [All eleven service visuals](screenshots/service-artwork-review.jpg)

The screenshot directory also contains collection, process, packages, quote and final-frame captures at all three required sizes. The preview requires this local server to stay running; it is not a public Vercel deployment.

To reproduce: run `npm ci`, `npm run build`, start `next start` on isolated port 8136 with provider credentials disabled, then `npx playwright test --config docs/execution/art-of-restoration/playwright.config.ts`. Capture evidence with `npx tsx docs/execution/art-of-restoration/capture.ts`.

## Owner-requested release follow-up — 22 October 2026

The owner subsequently authorised merging to main and production deployment for feedback. This supersedes the original preview-only restriction above. The page remains at `/services`; the homepage desktop header and mobile menu Services links now open that route. No other homepage content was changed.

Removed visible Play/Pause film text while preserving accessible icon controls and 44px touch targets. Removed the preferred-date/Brisbane-time paragraph and its obsolete accessible-description reference. Date processing and the quote API contract remain unchanged.

The release candidate passed the production build, typecheck, lint (0 errors, 62 inherited warnings), 23 unit tests, and 27 Playwright cases across Chromium, Firefox and WebKit. The expanded suite verifies header navigation, all eleven services, image loading, quote flows, media behavior and overflow at 320, 390, 768 and 1440px. Updated full-page and section screenshots record the revised UI. Live verification is performed after deployment; no real lead is submitted.
