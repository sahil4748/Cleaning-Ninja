# The Art of Restoration — media production

22 October 2026. The owner explicitly approved the 35-credit allocation in chat. Four jobs were submitted and completed; no retries or extra generations were requested. Accepted generated footage is integrated; AI imagery is illustrative brand media, not customer-job evidence.

## Production allocation

Four silent 5-second clips: opening landscape, opening portrait, extraction landscape, extraction portrait. Existing reference frames mean no new still-image allocation is needed. Connected Higgsfield catalogue search returned no Cinema Studio model. Kling 3.0 is accessible, supports start/end images, landscape and portrait. The read-only quote for `kling3_0`, pro, sound off, 5 seconds, count 1, 16:9 returned **8.75 credits**. The portrait preflight also returned **8.75 credits**. Approved total for four clips: **35 credits**, no retries or extra generations. No dollars inferred from credits.

Cinema Studio 4.0 is documented publicly but unavailable in this connector's catalogue. If used through another accessible workflow, quote that exact configuration again; the Kling allocation is not approval of a different price/model.

## Opening: calm made tangible

Narrative role: the final condition of a room worth caring for, before the service index explains how to get there. Reference: `public/homepage/renewal/hero.webp`; portrait: `hero-mobile.webp`. Keep room geometry, sofa, window, table, carpet pile and relative scale identical to references.

Camera: full-frame cinema character, 35mm rectilinear lens, natural f/5.6 depth, low architectural viewpoint. Movement: one slow 15cm forward dolly, no rotation, no cuts. Lighting: broad warm late-afternoon window light, neutral ivory highlights and soft charcoal shadows, restrained saturation. Duration 5s. Landscape 16:9 with sofa and arch retained; portrait 9:16 uses the dedicated source so the window and carpet remain legible. Native MP4 export, silent, web H.264 fast-start derivative and WebP first-frame poster. No animated text in footage. Website headline remains separate DOM text. Let the shot resolve into the ivory service index with native scrolling; never wait for a film to finish to reveal the CTA.

Prompt:
> Animate the supplied architectural interior reference as one restrained continuous five-second commercial interiors shot. Preserve the exact room geometry, sofa silhouette, table position, window divisions, fabric weave, carpet pile scale and warm natural light. A low camera makes a very slow straight forward dolly of approximately fifteen centimetres. Stable rectilinear perspective, natural depth of field, photographic highlights, warm ivory and neutral charcoal grade. All furniture stays perfectly stationary. No new objects, people, cleaning equipment, morphing, warping, drifting walls, artificial haze, zoom pulse, cuts, text or logos. The final frame must remain a beautiful architectural photograph. Silent.

## Extraction: precision in contact

Narrative role: a credible process moment, with the cleaning head, carpet and actual contact carrying the story. References: `public/media/carpet-cleaning/poster.webp` and `poster-mobile.webp`. The existing Higgsfield Seedance 2.5 clip was the initial fallback. It has been replaced on this route; the existing carpet route remains unchanged.

Camera: 50mm close documentary-commercial frame, knee-height viewpoint, f/5.6 so the wand contact remains readable. Movement: locked camera, technician draws the wand slowly back through one short continuous pass. Lighting/grade: match the opening's warm side light, true beige fibres, subdued metal reflections. Five seconds, landscape 16:9 and separately composed portrait 9:16; keep the complete cleaning head and contact point within the central 60%. No before/after claims. Export MP4, silent H.264 fast-start, with WebP first-frame poster. Native-scrolling film panel, explicit pause/play, reduced-motion and data-saving poster fallback.

Prompt:
> Using the supplied carpet extraction reference, show one authentic five-second hot-water extraction pass on the same beige carpet. A rigid metal carpet extraction wand is operated by a technician whose lower legs are grounded. The entire flat suction head remains flush against the carpet, compressing the fibres slightly, as the technician pulls it slowly toward their body in one straight pass. The hose trails naturally with believable weight and curvature. Tool parts do not change shape. Carpet weave and fibre scale remain fixed. Only subtle nap direction changes behind the wand, with no instant colour transformation. Keep the room, sofa, daylight, camera angle and furniture identical to the reference. Locked camera, natural 50mm lens character, crisp contact point, photographic commercial lighting. No floating tools, wall washing, foam, pools, splashing water, steam cloud, liquid waves, magical clean stripe, extra limbs, bent metal, warped floor, morphing furniture, text or logos. Silent.

## Acceptance gate after generation

Inspect at least first, quarter, middle, three-quarter and last frames plus real-time playback, independently for both aspect ratios. Reject loss of wand contact, carpet scale shifts, room drift, floating hoses, unnatural water, or anatomy artifacts. Do not automatically spend on retries. Verify output dimensions/duration, no audio, poster decode and mobile crop. Encode only accepted media; preserve source provenance and job IDs.

## Initial fallback, superseded

The initial opening used repository architectural stills. The initial signature scene used repository Higgsfield extraction film (original job `2965ffff-6a9e-497f-a804-e4007f648d30`, Seedance 2.5). Ten service visuals come from `public/homepage/restore/services/`; carpet now uses the accepted new extraction poster. Responsive 640px and 1280px WebP derivatives live in `public/media/restoration/services/`, avoiding a runtime image-optimisation dependency. All remain illustrative. The completed allocation below supersedes this initial fallback plan.

## Completed production and inspection

| Shot | Higgsfield job | Decision | Website export |
|---|---|---|---|
| Opening landscape | 25d5affd-890e-4584-afa0-3ce06d42db2e | Accepted | opening-desktop.mp4, 1.65 MB |
| Opening portrait | b155037c-db4e-47aa-9494-fbd92636637a | Accepted | opening-mobile.mp4, 0.62 MB |
| Extraction landscape | bc53bab5-a1a1-4159-b5e3-9f2356cdbd2d | Accepted | extraction-desktop.mp4, 0.91 MB |
| Extraction portrait | 3bed057e-a291-4d28-93a4-2a3d34704292 | Rejected: tool exits frame | Not shipped |

Mobile extraction is a deliberately inspected crop of the accepted new landscape source: 608x1080 crop at x792, resized to 720x1280, 0.46 MB. The full wand head stays in frame across 0, 1.25, 2.5, 3.75 and 4.9 seconds. No regeneration charge. Both opening shots retain stable room/furniture geometry; extraction retains carpet contact without liquid/foam effects. The source remains illustrative, not a promise of a particular stain result. All clips are approximately 5.04s and silent. H.264 CRF24 slow/fast-start exports and matched first-frame WebP posters are in public/media/restoration. All original downloads and frame inspection sheets are retained outside Git at /private/tmp/restoration-media. Three accepted original generations plus one controlled mobile derivative are integrated. No media dependency remains pending.
