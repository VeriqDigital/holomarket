# Project Decisions Log — Holo Market

## Milestone 7 — Homepage content

The user authorized a read-only Storefront API lookup for `homepage_content` with handle `homepage`. This supersedes the first-sealed-product hero selection. Use Option C's existing contained photo layout, local illustration fallbacks, fixed category navigation and a validated internal CTA. Keep `frontpage` for featured merchandise. See [Milestone 7 review](MILESTONE_7_REVIEW.md) for the manual Shopify setup and activation limits.

## Milestone 6 — Seller intake

The user authorized email-based manual review of CSV and individual card submissions. Preserve Option C and local-only preview when unavailable. Use the existing Vercel project, a verified Resend sender, standalone Turnstile, provider idempotency and a conditional Upstash Redis Free limiter. The 3 MiB CSV ceiling fits the default Vercel request limit. Photo fields were removed to minimize data collection. Zero additional recurring costs and no automatic usage billing are required. Delivery remains disabled pending confirmation of hard spending limits and commercial eligibility. Public activation, DNS, live delivery and privacy policy changes require separate approval. See [Milestone 6 review](MILESTONE_6_REVIEW.md).

## PR #8 review — Sort labels, combobox selection and hero photography

Source: user review request on the existing `feature/full-catalog-integration` branch. Keep Shopify sorting semantics and legacy URL values; explicitly label default browsing Catalog order and keyword results Relevance. Distinguish combobox drafts from selected catalog values, accept keyboard/Tab confirmation, cancel with Escape and clearly announce unmatched/discarded drafts. Contain live hero photos above an in-flow caption without cropping, rotation or image processing. Preserve Option C, actual FEATURED order and first-sealed-product hero selection; independent merchant-managed homepage content is deferred to a later milestone. No commerce, Shopify settings/data/publication/authentication, merge or deployment changes. Follow-up evidence is recorded in MILESTONE_5_REVIEW.md.

## 2026-12-29 — Full catalog filters and storefront refinement (latest)

Source: user's Milestone 5 brief and read-only discovery of 766 published products. Status: implemented for PR review on `feature/full-catalog-integration` against main. Preserve Option C, mock/seller/cart boundaries and launch protection; no Shopify writes or checkout activation.

Use native Shopify keyword relevance and verified native `unplugged.set_name` candidates, intersected with a bounded, single-flight 60-second public-merchandising cache. Filter game, category and actual purchasable condition/price/availability on the same variant before sorting/pagination. Product-level possible-condition lists are insufficient. Native set facets expose 100 choices; full inventory has 172, so derive dropdowns from complete mapped data. Unified Singles/Sealed routes use verified product types. Exact counts describe the matching loaded snapshot; opaque cursors bind filter state and result order without claiming numbered pages. Cursor hashes detect changed selections and do not provide authorization.

No new database, service, dependency or webhook. Cache expiry invalidates additions/removals/prices/stock without redeployment; fail visibly on incomplete reads or exceeded bounds. FEATURED now has 14 real merchant-selected products and retains its actual `frontpage` handle/order, with no arbitrary fallback. Grade remains unsupported until actual graded inventory/mapping is verified. Refine filter accessibility, mobile disclosure, active removal and complete-title retail card alignment while preserving brand. BLSTR Headless enablement is user-reported; automatic publication awaits the merchant's next real card. See [MILESTONE_5_REVIEW.md](MILESTONE_5_REVIEW.md) for limits, performance, evidence and manual steps. This supersedes the Milestone 4 current-page filter limitation and two-product/empty-FEATURED observation, not its commerce/security safeguards.

## 2026-12-28 — Cart loading and physical-stock controls (latest)

Source: user manual review of PR #7. Status: implemented for review on the existing branch. Distinguish unresolved cart retrieval from confirmed empty and error states; show a static responsive skeleton initially, retain successful snapshots during subsequent refreshes/mutations, and provide separate retryable errors. Remove Request more and all override state/props/styles. Physical inventory caps additions and updates, with existing cart copies deducted when adding; zero/negative stock and known out-of-stock/backorder variants cannot be added. Unknown counts remain explicitly unknown and Shopify validates requests. This supersedes the earlier same-day overselling path below. Preserve layout, thumbnails, stock display, mock mode and security boundaries; checkout remains disabled and no Shopify data/settings changes are authorized. Updated unit/browser regression evidence, including delayed retrieval with no empty-state flash, is in MILESTONE_4_REVIEW.md.

## 2026-12-28 — PR #7 inventory and cart UX follow-up

Source: user-reported successful manual live Shopify test and focused follow-up request. Status: implemented for review on the existing `feature/shopify-integration` branch; its overselling path is superseded by the latest decision above. Display actual variant stock, handle unknown/backorder stock, default quantity controls to known inventory, restore cart thumbnails/content hierarchy, hide redundant single-variant selectors and reconcile Shopify warnings with returned quantities. An initial Request more path addressed Storefront's missing inventory policy; the user subsequently requested its removal. Checkout remains disabled. No Shopify products, stock or settings changed. Preserve Option C, mock mode, seller workflows and credential/cookie boundaries. Full-catalog filtering and automatic HM1 publication are deferred to the next milestone. See MILESTONE_4_REVIEW.md for current behavior, user-reported live-cart evidence and regression results.

## 2026-12-27 — Milestone 4 Storefront integration and verified BLSTR fields

Source: current user milestone brief and follow-up Shopify publication/metafield inspection. Implement explicit mock/Shopify modes, canonical live /products/[handle], server-only private Storefront transport, cursor catalog, authoritative Shopify cart and a disabled-by-default checkout handoff. Preserve Option C and seller privacy. No Admin/BLSTR API or settings/publication changes by the agent.

The user manually enabled HM1 for Crimson Invasion; read-only probes subsequently show sealed and Yanmega single records. FEATURED's real handle is frontpage and it is currently empty. Confirmed unplugged fields: set_name, card_game, card_number, language, sealed_product_type are public; references resolve to verified name fields. Product-level condition/finish lists are not purchasable availability; selectedOptions wins. Never query extended_data pending review. No inferred grade/language/card number for missing fields. Metadata filters are explicitly current-page scoped pending verified whole-catalog filtering support. See SHOPIFY_DISCOVERY and MILESTONE_4_REVIEW for evidence and remaining gates. This supersedes earlier integration deferral only; deployment, checkout activation and merchant administration remain separate decisions.

## 2026-12-21 — Milestone 3.5 client requirements alignment

Source: user-supplied milestone brief reporting December 20 client confirmation. Current priority supersedes the earlier Milestone 3 priority below; historical decisions are preserved.

Retain Option C and existing stack. Centralize confirmed business details and founder story. Record Matcha Home but defer font changes until assets/rights arrive. Introduce open game identifiers and catalog-derived game/set/grade options; retain original product IDs and /collections/graded, display Slabs. Add three explicitly fictional DBZ samples; future games stay unadvertised as stock.

Make DeckTradr/Collectr CSV selection primary; isolate manual card entry at /sell/manual pending confirmation. One CSV/10 MB is a provisional UI limit only; no parsing, upload, storage, delivery or pricing. Reuse contact fields and validation, allow cash/store credit/no preference, and show local review/completion. Preserve noindex and demo labels.

Client-reported architecture is BLSTR → Shopify → Next.js, including Shopify POS/shared inventory. No direct BLSTR API assumed. Shopify handles commerce and fulfillment. Local pickup confirmed; international shipping and final-sale intent require configuration/policy review. Unknown mappings, QR routing, publication and seller delivery are discovery work. No dependencies, credentials, live integrations, merge or deployment added.


Keep current approved state in PROJECT, BRAND, CONTENT and SEO. Add newer entries first, including source, status, impact, superseded directions and follow-up. Never store secrets or unnecessary private information.

## Current Priority

Complete Milestone 3 seller frontend on feature/seller-portal from main after PR #4 (77f44d2). Preserve the merged mock storefront and Option C. Seller policies and integration workflows remain proposed and unconfirmed.
Waiting on: approved photography/font, real catalog, business/contact/event facts, seller requirements, policies and later Shopify/IMS discovery.
Deferred: seller transmission/storage, actual offers, certification checks, Shopify/IMS, authentication, payments, QR, merge and deployment.

## Decision Log

### 2026-12-20 - Milestone 3 frontend-only seller portal
**Source:** User-supplied Milestone 3 seller frontend brief; base main after PR #4.
**Status:** Frontend implementation for review. Proposed workflow and fields do not establish approved buying policies.

Implement /sell and a four-step /sell/submit flow for multiple raw/graded cards, edit/remove, optional temporary front/back photos, fictional contact information, final review and an explicit local-only completion. Discriminated seller models and pure validation remain separate from catalog/cart. Keep all draft data in page state; no storage, network transport, backend, external database or verification. Photo object URLs are released on replacement/removal/unmount. Clear uses an accessible confirmation dialog. Existing package versions and official branding are preserved.

User explicitly directs that Shopify remains the planned management interface for products, images, collections and supported editable storefront content. Exact content editing scope and backend/IMS mapping are later discovery; no custom merchant dashboard or speculative integration endpoint.

Interface limits of 50 entries, raw quantity 1-999, bounded text and 10 MB JPEG/PNG/WebP images are configurable proposals, not client policies. Accepted cards/conditions/companies, required fields/photos, offers, review timing, payments, shipping, privacy/consent and retention remain unconfirmed. No merchant receipt, offer value or tracking number is simulated. Validation/screenshots and future integration notes are in MILESTONE_3_REVIEW.md.

Supersedes the pause on seller frontend routes. Does not authorize seller backend, Shopify, IMS, live transactions, authentication, QR, production deployment or merge.


### 2026-12-20 — Option C selected; Milestone 2 storefront development
**Source:** User's Milestone 2 brief, reporting Dominick's selection on December 20, 2026.
**Status:** Canonical visual direction approved; individual details remain subject to refinement. Mock storefront implemented for review.

Decision: complete design exploration and use C throughout /shop, three collection pages, product details and /cart. Work only on feature/storefront from main at b037cd7. Preserve the homepage composition, official logo, framework/dependency versions, private reference assets and preview noindex. Historical A/B/C exploration records remain intact.

Implementation: 21 typed fictional fixtures; discriminated product attributes; shared server-rendered GET catalog filtering/search/sorting with shareable URL state; native mobile filter disclosure; reusable cards; local cart isolated behind pure operations and a small React store. Cart persists only IDs/quantities, revalidates against current mock inventory, calculates integer USD cents, handles invalid/unavailable storage and synchronizes tabs. No checkout, shipping/tax calculation, policies or fake purchase state. Header search/cart/collections work across routes; seller/store anchors stay accessible.

Supersedes: comparison-only status and pause on mock routes. Does not authorize Shopify, IMS, live transactions, authentication, seller intake, QR, merge or deployment. Exact licensed font and approved product photos remain outstanding. Validation, screenshot evidence and Shopify replacement notes: MILESTONE_2_REVIEW.md.


### 2026-12-18 — Alternative C follows the original storefront concept
**Source:** User-supplied “Holo Market — Alternative Design C” brief and storefront reference.
**Status:** Implemented as a comparison direction on InitialBuildC; not client-approved or a replacement for A/B.

Decision: make the concept primary for layout/atmosphere/merchandising, while retaining the official logo and rounded flyer-inspired type. Compose a dark forest/charcoal storefront with a wide container, featured sealed-product showcase, diagonal green graphics, three bordered category panels, four-column desktop retail grid, horizontal informational seller feature and compact store/brand footer. No fake search/cart/upload/newsletter controls, copied product artwork or unconfirmed shipping/hours.

Preserve existing catalog model and all six fixtures, server/client boundaries, native menu/filter behavior, noindex and byte-exact restored AGENTS.md. Native product sample disclosures and all-samples reset are local preview interactions. No new package, page, integration, collection of data, merge or deployment.

Supersedes: earlier light editorial composition proposals only on this branch. Does not alter approved business facts or the InitialBuild/InitialBuildB refs. Baseline B: 6c354bf03c43f68e493f1e6cf897710a5f838dc5. Full review and asset requirements: ALTERNATIVE_DESIGN_C.md.

Validation: lint, strict typecheck, 3 unit tests, production build and 8 Chrome browser tests passed. Checked six widths from 320 to 1920px, exact content widths/retail column counts, noindex, local interactions, keyboard/touch menu, reduced motion and automated A/AA checks. Actual final desktop/mobile screenshots inspected. The initial inherited Tailwind width cap was corrected after screenshot review. No new dependency or route, or change to A/B refs, official asset bytes or restored root instructions.

Follow-up: compare A/B/C with the client, supply approved real Pokémon product photography, confirm exact font/license, actual catalog and opening year. Final visual assessment remains limited by placeholders.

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
