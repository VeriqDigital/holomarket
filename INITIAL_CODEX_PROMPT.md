# Project Decisions Log — Holo Market

Keep current approved state in PROJECT, BRAND, CONTENT and SEO. Add newer entries first, including source, status, impact, superseded directions and follow-up. Never store secrets or unnecessary private information.

## Current Priority

Initialize a new Next.js application and build its design system plus polished homepage with typed mock merchandise. Design is the current priority, not Shopify.
Waiting on: exact flyer font/license, actual products/photos, opening year/deadline confirmation, client design approval.
Do not work on yet: live Shopify/IMS, authentication, checkout, payment, data collection, seller offer automation, QR implementation, deployment.

## Decision Log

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
