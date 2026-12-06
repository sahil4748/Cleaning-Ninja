# Text changes — Gleamio rebrand

Content lock: all visible copy is word-for-word except the changes below. `contact@cleaningninja.co` and the origin `https://cleaningninja.co` are unchanged on purpose.

| File(s) | Before → After | Reason |
|---|---|---|
| app/**, components/**, content/**, lib/** (titles, metadata, OG/Twitter, JSON-LD, legal body, footer ©, "Business" label, hero edition line) | "Cleaning Ninja" → "Gleamio Carpet Cleaning" | (a)/(c) brand swap, full name |
| public/site.webmanifest | name "Cleaning Ninja" → "Gleamio Carpet Cleaning"; short_name → "Gleamio" | (c) brand in meta; short name where space is tight |
| Logo/aria/alt (Logo.tsx, RestorationPage.tsx, LegalPage, Header) | "Cleaning Ninja"/"Cleaning Ninja home" → "Gleamio Carpet Cleaning"/"Gleamio Carpet Cleaning home" | (b) logo/alt text |
| components/sections/NotFoundContent.tsx | "This page went ninja-vanish." → "This page has vanished." | 404 pun removed |
| app/not-found.tsx (meta description) | "This page went ninja-vanish! …" → "This page has vanished! …" | 404 pun removed |
| components/sections/NotFoundContent.tsx | "NINJA_CLEAN_ENGINE_v2.6" → "GLEAMIO_CLEAN_ENGINE_v2.6" | 404 pun / brand |
| components/sections/NotFoundContent.tsx | "STATUS: SHURIKEN" → "STATUS: READY" (other phases unchanged) | 404 ninja pun removed |
| lib/platform/email.ts (email signature) | "Your Mess. Our Mission." slogan line removed | Old Ninja slogan in brand signature |
| app/team, app/careers and other retired pages | "Ninja(s)" as a noun for staff → "cleaner(s)"; "Join the Ninjas" → "Join the team" | Brand swap where the brand name was used as a noun |
| app/pricing/page.tsx | "…call 1300 NINJAS…" sentence trimmed to "Still uncertain? Send through your enquiry…" | Placeholder vanity number tied to old brand |
| components/prototype Brand.tsx | wordmark "cleaning / ninja" → "gleamio / carpet cleaning" | Brand swap |
| scripts/check-banned-content | vanity-number pattern renamed "Placeholder vanity phone number" | Brand-neutral |
| package.json / package-lock.json | name → "gleamio" | Brand swap |
| README.md | title and brand lines → Gleamio Carpet Cleaning | Brand swap |
| public media metadata (cleaning-hero.webp.json) | usage text brand swapped; source_file trimmed to basename | Brand swap |
| tests/** | brand strings and tmp prefix (gleamio-release-) updated | Follow the brand swap |
| components/brand/MobileCtaBar.tsx (home, /services, carpet) | ADDED: mobile bar with existing quote label, mail icon `aria-label="Email us"` (mailto), and a "Call" link only when `BUSINESS_CONFIG.publicPhone` is set (currently not rendered) | (d) UI addition required by the brief |

Kept on purpose (flagged): the /services footer statement "Your mess / our mission." is the old Ninja slogan, but it's visible locked copy, so it was not changed. This needs an owner decision.
