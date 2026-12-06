# QA-4 — Content integrity + fresh-eyes design critique (round 1)

(Saved by the orchestrator from QA-4's hand-back; the agent could not write files under the harness.)
Evidence: `qa/content-qa4.json`, `qa/content-diff-qa4.json`, `qa/forms-qa4.json`, `qa/after/critic/` (screenshots, crops, metrics.json).

## (a) Content integrity — PASS
- `diff-content.mjs --strict-brand --allow qa/allowed-changes.json`: all 6 routes pass; only full-name brand swaps plus 3 ninja puns on the 404; zero residual ninja.
- Allowlist: 2 entries (`[aria-label] Email us`, `STATUS: SHURIKEN → READY`), both legitimate.
- Source diff since 0098f25: 13 files / 22 lines, brand-only; the three `content.ts` files unchanged.
- Forms: labels, placeholders, options, required markers identical to baseline.
- Owner sign-off: retired `/pricing` (redirected, not reachable) lost the "1300 NINJAS" sentence and "Ninja → cleaner"; old slogan "Your mess / our mission." still shown on `/services` (locked copy).
- Pre-existing bug: `/services` service select labelled "(required)" but not enforced (unchanged from baseline).

## (b) Design critique
| Page | Premium | Hierarchy | Consistency | Whitespace | Mobile | Overall |
|---|---|---|---|---|---|---|
| Home | 8 | 8 | 6 | 8 | 7 | 7.4 |
| Services | 7 | 7 | 4 | 7 | 6 | 6.2 |
| Carpet | 8 | 8 | 7 | 8 | 8 | 7.8 |
| Privacy/Terms | 7 | 8 | 7 | 8 | 8 | 7.6 |
| 404 | 4 | 4 | 3 | 6 | 5 | 4.4 |
| **Site** | | | | | | **6.8** |

### Top 10 fixes
1. **major** — 404 on the legacy template (old nav to retired routes, 4px rectangular buttons, old mega-footer). Move into the shared brand layout, pill buttons, hide engine card < 768px.
2. **major** — Four header/CTA styles. Standardise on the carpet page's gold pill with navy arrow disc.
3. **major** — Inconsistent logo sizing (home 138×44, services raw `<img>` 220×77, carpet 176×56). Use one `<Logo>` component: 56px tall desktop, 48px mobile, wordmark-only < 360px. Remove raw `<img>` at `RestorationPage.tsx:51`.
4. **major** — Teal from the old brand in photography (home hero armchair/pouf, final-quote image, teal vacuum in accordion and carousel). Regrade to navy/gold.
5. **major** — `/services` footer shows old slogan at ~120px (`RestorationPage.tsx:205`). Owner decision.
6. **major** — `/services` fields/buttons square (`restoration.css:690` radius 0), native grey select. Fields 4px radius, buttons 999px.
7. **major** — `/services` at 393px: `.g-mbar` visible on load, covers hero caption. Delay until past hero like home/carpet.
8. **minor** — 404 H1 overlaps "404" numeral (`-mt-10`); stray `animate-ping` dot top-left.
9. **minor** — Five different footers; unify on one navy footer.
10. **minor** — CTA wording varies ("Get a free quote", "Get a Free Quote", "Get a quote", "Quote") — copy-locked, needs owner sign-off. Desktop Safari shows a navy 10px scrollbar gutter.
