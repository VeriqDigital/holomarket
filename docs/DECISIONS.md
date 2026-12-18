# Project Decisions Log — Holo Market

Keep current approved state in PROJECT, BRAND, CONTENT and SEO. Add newer entries first, including source, status, impact, superseded directions and follow-up. Never store secrets or unnecessary private information.

## Current Priority

Review and refine the existing homepage design. Preserve its Next.js architecture, component boundaries, local mock catalog and working interactions. This is a focused refinement/hygiene pass, not a new feature milestone. Design remains the current priority.
Waiting on: exact flyer font/license, actual products/photos, opening year/deadline confirmation, client design approval.
Do not work on yet: live Shopify/IMS, authentication, checkout, payment, data collection, seller offer automation, QR implementation, deployment.

Milestone 1 is now implemented for review. See MILESTONE_1_REVIEW.md. Further routes/integrations remain paused until storefront feedback.

## Decision Log

### 2026-12-18 — Focused homepage refinement and verified starter cleanup
**Source:** User requested a review of PR #1, supplied the original starter ZIP and authorized design refinement plus repository hygiene.
**Status:** Implemented for review; client visual approval and product photographs pending.

Design: keep the original logo, two licensed provisional fonts and established palette/hierarchy. Use uppercase flyer-style cover type, stronger editorial rules, explicit Pokémon/binder language and recognizable generic booster box/pack/card/slab placeholders. Replace fictional “study” product names with plain sample merchandise labels. No approved real product photographs exist in the ZIP or repository; originals say “Photo pending,” and no Pokémon character/card artwork or competitor photography was introduced. All prices/conditions/grades/availability remain fictional. Existing IDs/handles, model, filters, navigation, mobile dialog, seller disclosure and event/location behavior are preserved. Seller/visit/footer sections were not redesigned.

Hygiene: restore the **complete 16,012-byte AGENTS.md** directly from the original ZIP. Verify all six starter documents, all three reference assets and the official logo before removing nine redundant/misnamed files. Preserve the intentional implementation additions in canonical docs. STARTER_PACK_AUDIT.md records exact-byte checks and the reviewed document differences. This supersedes the earlier decision to retain corrupt/misnamed root files; their canonical content is preserved.

Cause verified: Next.js 16.5.3 automatically appends managed agent-rule and upgrade-reminder blocks during development startup. Disable only those file writers with `agentRules: false` and `experimental.agentUpgrade: false` to keep the restored client instructions exact. The earlier “external edit” explanation was incomplete. Installed framework/dependency versions remain unchanged.

Validation: lint, strict TypeScript, three catalog unit tests, production build and all seven Chrome browser QA checks passed during this pass. Actual full desktop/mobile screenshots reviewed; 320–1440px layout and A/AA automated checks retained. DESIGN_REFINEMENT_REVIEW.md records results and limitations. No new dependencies, pages, integrations, backend, deployment, merge or client messaging.

Follow-up: approve headline treatment and collector direction with real Pokémon product photos; confirm exact licensed flyer font, taxonomy, opening year and deadline. Remaining mock routes and integrations stay deferred.

### 2026-12-18 — Homepage implementation milestone
**Source:** User authorized the initial implementation task and requested a stop after milestone 1.  
**Status:** Implemented; design choices provisional, client approval pending.

Decision: Next.js 16.5.3 App Router / React 19.3.1 / strict TypeScript 5.9.3 / Tailwind 4.3.5 with npm lockfile. Node 22.18+ supports native TypeScript catalog tests. Server rendering by default; client islands only for catalog and mobile dialog. ESLint, Playwright and axe are development tooling. No Shopify/UI framework/motion/database dependencies.

Design: self-hosted OFL Lilita One and Barlow Semi Condensed via Fontsource, mint/green/charcoal/paper palette, editorial rules, asymmetric original geometric card art, outlined/offset headline treatment. Font/palette/copy remain replaceable proposals, not an exact flyer-font match. Six clearly fictional fixtures cover sealed, singles and graded categories; all interactions are local. Seller section is information only. Event visibility is a shared config flag, without an inferred year or regular hours. Noindex is applied in metadata and response headers.

Validation: lint, strict typecheck, unit tests, production build, five viewport checks and browser interaction/accessibility checks. Evidence and limitations in MILESTONE_1_REVIEW.md. No production release, PR merge, deployment, integration or later routes performed. Future adapter/variant/IMS mappings remain discovery work.

### 2026-12-18 — Recovered starter paths and actual official logo
**Source:** Inspected supplied file signatures/content; user subsequently added the official image in public/brand.  
**Status:** Active source recovery.

Decision: preserve every root original, including binary AGENTS.md. Create correctly named working documents/references under docs using their actual content. Mapping is in README. The actual source logo is public/brand/HoloMarketLogo (1).webp; public/brand/HoloMarketLogo.webp is byte-identical. Reference images remain private outside public. No reference/magazine/competitor artwork appears on the page.

External references: ZardoCards, Top Cut Collectibles and Card Pop inspected for taxonomy/navigation only. Central Collectables inaccessible. No copied visual assets, claims, catalog data or exact layouts.

Follow-up: review homepage design, confirm exact font/license, real imagery/catalog/categories, opening year, store details and deadline before later mock shopping routes.

### 2026-12-18 — Starter assets and client references
**Source:** User supplied original logo, flyer, storefront concept, retro Japanese magazine image, and four URLs.  
**Status:** Active for design direction; exact implementation pending approval.

Decision: use flyer font/art style consistently across the site, prioritize the official green/white outlined logo, and interpret vintage magazine composition using an original design. External storefronts inform useful shopping patterns only.
Affected: brand, visual system, homepage. Supersedes any alternative logo shown in concept.
Follow-up: confirm exact font and rights, palette, preferred aspects of each site, public product photography. Reference assets stay private; do not treat concept copy/prices as true.

### 2026-12-18 — Storefront before integrations
**Source:** User explicitly set development order.  
**Status:** Active.

Decision: design storefront first, use mock data, approve the frontend before Shopify. First task is foundation/design system/homepage; subsequent mock shopping pages before live commerce. 
Affected: architecture, milestone order, QA. Supersedes integration-first scheduling.
Follow-up: review preview with Dominick, then scope Shopify adapter work.

### 2026-12-18 — Development authorized
**Source:** User confirmed Dominick signed contracts and sent payment.  
**Status:** Active.

Decision: move to active development; prepare repository context. No deployment/repository creation authorized by this starter pack task.
Affected: project status. Supersedes pre-contract/discovery-only state.
Follow-up: internal review and approval of first implementation.

### 2026-12-14 — Shopify-based commerce and seller workflow
**Source:** Revised user/client scope discussion.  
**Status:** Active direction, later discovery required.

Decision: custom branded online storefront, Shopify products and transactions; proposed seller submissions for card, set/year, condition and graded cert information. IMS reportedly linked to Shopify for price changes; QR codes envisioned to reach price pages. Potential automated offers depend on buy-price availability and verified workflow.
Affected: future integrations, catalog and seller features.
Supersedes: earlier spreadsheet/custom POS-first concept. Do not build a custom POS, independent inventory or automated purchase engine in this phase.
Follow-up: confirm IMS vendor/API, Shopify synchronization, card identifiers, seller review/payout rules and security.

### 2026-12-18 — Implementation proposals recorded
**Source:** Veriq starter-pack preparation.  
**Status:** Proposed, not client-approved.

Decision: Next.js App Router + TypeScript + Tailwind; temporary display/body fonts and palette in BRAND; proposed page routes and homepage sequence; typed local fixture model; noindex preview.
Follow-up: verify repo/package versions, exact font, design sign-off, hosting, launch deadline and content. Opening flyer gives January 29 and 11 AM–8 PM but not year; likely 2027, not confirmed.
