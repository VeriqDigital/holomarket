# Project Brief — Holo Market

Updated 2026-12-20. [CONFIRM] means unknown; proposed items require review, not public facts.

**Current milestone: Milestone 2 — Storefront Development, exclusively on `feature/storefront` from updated `main` (`b037cd7`).** Dominick selected Alternative Design C on December 20, 2026. Design exploration is complete; Option C is the canonical visual foundation, with individual details open to refinement. Earlier A/B/C exploration decisions below and in their review documents remain historical records.

Scope: functional mock shop, three collection routes, product detail pages and local persistent cart. Preserve the selected homepage composition. Shopify, IMS, live stock, checkout/payments, authentication, seller backend, QR features and production deployment remain deferred. Approved product photography and the exact licensed brand typography remain outstanding. See [Milestone 2 review](MILESTONE_2_REVIEW.md).

## 1. Project Identity

| Field | Value |
|---|---|
| Client/legal name | Holo Market Co DBA Holo Market (C-corporation, as reported) |
| Public name | Holo Market |
| Client contact | Dominick |
| Veriq contact | Mick Enev |
| Type | New custom e-commerce storefront with future seller intake |
| Stage | Milestone 2 mock storefront; selected Option C foundation |
| Production domain | holomarket.co (intended; DNS/hosting not confirmed) |

The site should present Holo Market's distinctive cards-and-collectibles identity, help visitors discover and eventually buy inventory online, support the physical Lisle store, and eventually accept cards for sale. Build the design independently of commerce infrastructure; approve the visual experience before implementing the integrations.

## 2. Project Goals

- Primary: make collectible shopping intuitive and visually distinctive; eventual purchase through Shopify-managed checkout.
- Secondary: drive card-selling inquiries, communicate the store location/opening event, and establish a recognizable brand.
- Historical first milestone conversion: “Shop Cards” scrolls to a functional homepage preview of the catalog/featured products. “Sell Your Cards” leads to an informative preview section, not a live submission.
- Milestone 2 conversions: browse/search/filter, open product details, add to a local demo cart; no checkout.
- Eventual production conversions: browse product details, add to cart, checkout, submit card details, view store information.
- Success: a visitor immediately understands what Holo Market offers and how to browse or sell, with coherent branding on every viewport.

## 3. Audience

Pokémon card collectors, casual shoppers, experienced buyers of raw/graded cards, sealed-product customers, and people interested in selling cards. Secondary audience: visitors to the physical shop in Lisle.
Questions: What can I browse? What condition/grade/set is a card? Is it available and what does it cost? How can I sell cards? Where is the store? What happens at checkout? Answer only with verified data or clearly identified demo states.

## 4. Market

Physical location: 5401 Patton Dr, Suite 106, Lisle, IL 60532, USA (client flyer). Wider shipping region, pickup arrangements, regular store hours and service areas: [CONFIRM]. Do not imply nationwide shipping or nearby-city storefronts.

## 5. Scope

### Information architecture (mock shopping routes implemented in Milestone 2)

| Page | Route | Purpose | Status |
|---|---|---|---|
| Home | / | Brand, featured merchandise, sell and visit entry points | Implemented; Option C selected |
| Shop | /shop | Browse, search, filter, sort | Implemented in Milestone 2 |
| Product detail | /shop/[handle] | Images, price, condition/grade, availability | Implemented in Milestone 2 |
| Collections | /collections/[handle] | Category browsing | Implemented: sealed, singles, graded; production taxonomy pending |
| Sell | /sell | Explain seller pathway | Later |
| Submit card | /sell/submit | Card details/condition/cert intake | Later, workflow pending |
| Cart | /cart | Items, quantity, subtotal | Implemented in Milestone 2 |
| About | /about | Confirmed brand story | Later |
| Contact/visit | /contact | Location, approved contact details | Later |
| Events | /events | If recurring events warrant a page | Proposed, not committed |

### Homepage section order (design proposal)

1. Compact opening announcement (date-specific, removable; see CONTENT).
2. Brand header: logo, shopping/sell navigation, responsive menu.
3. Featured-product showcase on Option C: merchandise at right, headline/copy and one dominant shopping CTA at left. A/B retain their separate editorial heroes.
4. Browse by category (sealed, singles, graded slabs as proposed categories).
5. Featured products, sample-only fixtures with readable product and condition/grade fields.
6. Sell your cards feature, clearly preview-only.
7. Grand opening and physical store details.
8. Footer with logo, confirmed location, useful working links; omit unconfirmed social/contact/policy links.

Design variations may improve order; no extra generic testimonial/statistic blocks.

### Explicitly excluded from first PR
Shopify SDK/API, credentials, authentication, database, IMS calls, real inventory/prices, checkout/payments, shipping calculations, real submissions, QR generation, deployment/DNS, analytics, full inner pages and custom POS. Do not add pretend backend endpoints.

### Later scope and conditional ideas
- Milestone 2 implements mock storefront routes and cart after Option C selection.
- Shopify catalog, inventory, pricing, cart/checkout integration after design approval.
- Seller portal/intake, with card name, set/year, condition, grading company/grade/cert number where relevant. Contact requirements, storage, admin destination, consent and upload limits [CONFIRM].
- IMS-linked buy price and QR link to customer-facing price page: verify source API, identifier mapping, Shopify sync, price freshness, QR ownership and routing before implementation.
- Automated offers are a possible enhancement, conditional on verified pricing data, approval rules, authorization, review/override, and client sign-off. Never promise automatic payouts.
- Custom POS or independent inventory system is not part of the current plan. Confirm any scope expansion in writing.

## 6. Offerings

Confirmed broad categories: Pokémon cards and collectibles; customers can eventually shop online and submit cards to sell. Proposed shop segmentation based on the concept: sealed products, singles, graded slabs. Actual catalog, additional TCGs, supplies, trade-in terms and stock [CONFIRM]. Do not advertise unsupported services or product claims.

## 7. Features and Integrations

| Feature | First PR | Later |
|---|---|---|
| Homepage and navigation | Implement accessible UI | Refine after approval |
| Featured merchandise | Typed local fixtures | Real Shopify catalog adapter |
| Search/cart | Not required; avoid dead controls | Mock flows then Shopify |
| Checkout/orders | No | Shopify-hosted checkout, verify API |
| Seller intake | Informational only; no data collected | Confirm workflow and destination |
| IMS pricing | No | Investigate existing integration and API |
| QR price pages | No | Stable IDs and read-only current price |
| Auth/admin | No | Only if explicitly needed; verify access model |
| Contact/email | No submission and no unverified details | Confirm destination and consent |
| Analytics/CMS | No | [CONFIRM] |

Form behavior: no actual data collection in first PR. No fake submission success or requests for personal data. Later validate server-side, minimize PII, document visibility/retention, anti-spam, file security and actual success/error states.

## 8. Technical Context

Greenfield; starter pack does not include an application. Proposed stack: Next.js App Router, TypeScript strict mode, Tailwind CSS, npm lockfile, minimal dependencies. Use compatible supported versions available to the environment; inspect existing files/package manager before scaffolding. Proposed hosting: Vercel [CONFIRM]. Keep secrets server-side and out of git.

Use server components by default, client islands for necessary interaction. Centralize tokens/copy and create a small typed mock-catalog module (no unnecessary abstractions): stable string IDs/handles, title, category, image/alt, integer price cents and currency, optional condition/grade, demo availability. Render price via a currency formatter; UI consumes the model, not raw external payloads. Future Shopify adapter maps actual Shopify IDs, variants, price and availability into a suitable model; checkout remains a separate integration. Do not lock in API versions or IMS database design now.

Do not change hosting, domain/DNS, production configuration, framework major version once established, or integration scope without approval.

## 9. Reuse / Legacy Project Audit

Greenfield, only Veriq docs reused. No previous client identifiers known. If using an existing scaffold, audit default Next branding, placeholder metadata, links, icons, and any inherited client names, domain, contact, analytics identifiers or form recipients. Do not remove useful code unrelated to scope.

## 10. Client Feedback / Direction

- Dominick wants an older magazine aesthetic, taking cues from provided flyer, logo, concept and magazine image.
- User explicitly prioritizes storefront design before Shopify integration.
- Four client-liked sites are listed in BRAND; use ideas, not exact layouts or copied assets.
- Option C selected December 20, 2026. Exact brand font/license, approved product photography and individual visual refinements remain open.

## 11. Open Questions

Design: exact font/license, logo variants/favicon, approved product photography, brand/social links and actual production categories. Homepage direction selected; final production content approval remains open.
Launch: confirm opening year (flyer lacks year; 2027 inferred), whether site must launch by opening, store hours, contact, privacy/returns/shipping policies, pickup and delivery geography.
Integration (non-blocking now): Shopify store access, IMS name and sync behavior, authoritative prices/stock, seller submission process, offer rules and QR labels.

## 12. Milestones

| Milestone | Status |
|---|---|
| Contract and initial payment | Complete (user confirmed) |
| Starter docs and references | Prepared |
| Foundation/design system/homepage with mock data | Complete; Option C selected December 20, 2026 |
| Internal responsive QA and client design review | Exploration complete; Option C canonical, details may be refined |
| Milestone 2 mock shopping pages and local cart | Implemented; see MILESTONE_2_REVIEW.md for validation and review limits |
| Shopify integration and real catalog | Deferred |
| Seller portal / IMS / QR discovery and implementation | Deferred |
| Confirm content, policies, SEO, checkout and security | Pending |
| Production approval / launch | Pending |

Grand opening is January 29, presumed 2027; treat as a planning anchor, not an agreed delivery deadline. Confirm release date with Dominick; allow several days for QA and rollout.

## 13. Deployment

Intended domain: https://holomarket.co. Preview URL, hosting account, DNS ownership/status, form destinations, and analytics [CONFIRM]. Nothing is authorized to deploy in the initial task. Any future demo must be labeled and protected from indexing; no real transactions.

## 14. Acceptance Criteria

First PR: successful runnable scaffold, original logo and consistent brand tokens, responsive editorial homepage with working on-page navigation and clearly demo-only catalog; no live integrations; keyboard usability, no clipping/overflow, no fabricated claims; applicable lint/type/build checks run and results reported. Full launch additionally requires approved content/assets, real product and checkout integration, verified contact/form behavior, security and SEO review, production configuration, client approval, and resolution of all launch-critical unknowns.
