# Milestone 2 — storefront review

Date: December 20, 2026. Branch: `feature/storefront`, based on updated `main` at `b037cd7` (selected C implementation). Dominick selected Alternative Design C on December 20; exploration is complete. C is canonical, with individual visual details still open to refinement. Historical comparison records remain intact. No merge, push or deployment was performed.

## Result and page strategy

The storefront now supports a complete local mock shopping journey: discover a collection → search/refine a product selection → inspect category-specific details → add available items → review and adjust a persistent cart. The catalog's primary job is product discovery; product detail pages support an informed add-to-cart choice; the cart supports reviewing the selection and continuing shopping. Checkout is explicitly unavailable. Seller and store information remain reachable from every route.

Preserved the approved homepage hero, category panels, featured-product composition, seller/location sections, official logo and original art. Shared dark forest/charcoal surfaces, mint actions, thin borders, flyer-inspired headings and restrained gradients extend to all new routes. The expanded header includes collections, real product search, live cart count and accessible mobile navigation. Homepage cards now open product details. Its six-item preview filters remain useful; View all products opens the full catalog. The expanded footer navigation uses two columns to keep the footer compact.

## Catalog and browsing decisions

- 21 clearly fictional fixtures: seven each of sealed, singles and graded slabs. Original six IDs/handles/art paths preserved. No new product artwork, scraped data or certification numbers.
- Read-only discriminated union: common description, collection, imagery, integer USD cents, set/language and stock; sealed format/pack count; singles condition/card number/finish; slabs company/grade/card number. Singles and slabs have at most one unit.
- `mock.ts` retains a small list/lookup boundary. `query.ts` handles normalized URL state and pure search/filter/sort; no Shopify response structures or repository framework.
- `/shop` and `/collections/{sealed,singles,graded}` reuse `CatalogBrowser`, form, grid and product cards. GET parameters make views shareable, refreshable and compatible with browser history. Apply filters is intentional; no request-per-keystroke behavior or third-party search service. Search matches all words across name, category, set, language, card number and applicable attributes.
- Price boundaries are inclusive; malformed values normalize safely. Min above max produces a useful empty state. Sorting supports featured order, price ascending/descending and name ascending/descending. Available-only, condition and grading filters combine. Irrelevant category filters are ignored and hidden; select/apply a shop category to reveal its additional filters. Collection category cannot be overridden by URL parameters.
- Mobile filters use native `<details>` (closed initially on phones, open on desktop). This is the permitted responsive equivalent to a drawer: no focus trap or modal dependency is needed; fields and Apply/Clear remain keyboard accessible. Without JavaScript the disclosure remains usable.
- All product handles resolve; unknown products/collections use the shared 404 with a working route back to shop. Detail pages include breadcrumbs, product illustration, demo pricing/stock, relevant attributes, quantity where applicable, local Add to Cart and related items.

## Local cart decisions

`src/lib/cart/model.ts` isolates pure operations, normalization, versioned persistence and totals. `CartProvider` owns the browser store and `useCart` boundary; product and cart UI consume it. IDs and quantities are stored under `holo-market-demo-cart-v1`; no prices, descriptions, personal information or external cart token are persisted.

Current catalog inventory/pricing always win. Corrupt JSON, unknown versions/shapes, unknown/removed products, unavailable products and invalid quantities are handled safely. Duplicate lines merge within stock limits. Quantities are safe integers, capped at mock stock; raw singles and slabs cannot exceed one. Empty state, removal, item count, line totals, exact integer-cent subtotal and continue-shopping links work. Storage events synchronize other tabs; blocked storage falls back to memory and explains why refresh persistence is unavailable. Add/update/remove messages have polite live announcements.

No checkout button pretending to work, purchase-success state, shipping/tax estimate, payment input, guarantee, returns policy or fulfillment commitment was added. This preview reserves no real stock and creates no order. Cart data belongs only to the current browser/origin.

## Validation results

Final verification on December 20, 2026 (Windows, installed Chrome; `npm.cmd` used because PowerShell blocks the `npm.ps1` shim):

| Check | Result |
|---|---|
| `npm run lint` | Passed, zero warnings/errors |
| `npm run typecheck` | Passed, generated route types and strict TypeScript |
| `npm test` | Passed, 13 catalog/cart unit tests |
| `npm run build` | Passed; home/cart static, catalog/collection/product routes server-rendered |
| `npm run test:e2e` | Passed, all 19 Chrome tests (35.5s final run) |
| Automated axe | No A/AA violations at the six tested widths on home, shop, all collections, three product formats and populated cart; also checked mobile dialog, expanded mobile filters and empty cart |
| `git diff --check` | Passed |
| Identity/dependency scope | Official logo, public illustrations, private references, AGENTS.md, package/lockfile and Next config unchanged |

Browser coverage includes exact homepage container/grid behavior; image loading and no horizontal overflow across 320/375/768/1024/1440/1920px; metadata/noindex and no commerce schema; homepage/collection/product navigation; all 21 product routes and invalid product/collection 404s; combined filters, search, sorting, URL state/refresh/history, clear and empty results; keyboard focus containment/Escape/return, touch navigation, reduced motion and mobile filter disclosure; accurate cart totals, add/update/remove, invalid input and stock limits, refresh persistence, corrupt/outdated storage, reconciliation, cross-tab changes and blocked storage fallback. Unit tests independently exercise fixture integrity, all supported sorts, search attributes, filter normalization and pure cart calculations/persistence.

The suite produces 54 route/width captures plus menu, expanded filter, empty search and empty cart captures. Desktop and phone screenshots of every page type and all three collections were opened and visually inspected, with additional 320px/tablet homepage inspection. Checked hierarchy, legibility, spacing, imagery, cart math and clipping. Visual review kept the expanded footer compact and moved Add to Cart beside the price/stock area, before the longer product description and attributes. The first axe run caught an unnamed compact mobile menu button after hiding its visible text; an explicit accessible name fixed it, and the complete final run passed. Earlier browser failures from an ambiguous test locator and an incorrect expected BGS/grade result count were corrected against the actual accessible roles and fixture data.

Repository audit: PROJECT identifies this as greenfield with no known legacy-client identifiers. Searched source, public filenames/assets, metadata, configuration, docs, README and tests for scaffold/competitor/tracking residue. Competitor names remain only in historical reference documentation; no inherited business identity, contact routing, forms, analytics or structured data was introduced. Reviewed the full diff for scope. Next regenerated `next-env.d.ts` to reference production route declarations; framework versions and configuration are unchanged.

## Screenshot evidence

Generated full-page PNGs are local under `qa/artifacts/` and intentionally ignored by Git, matching the existing project convention. Run `npm run build` then `npm run test:e2e` to reproduce. Each route is captured at 320, 375, 768, 1024, 1440 and 1920px.

| Page | Desktop 1440px | Mobile 375px |
|---|---|---|
| Homepage | [Desktop](../qa/artifacts/home-1440.png) | [Mobile](../qa/artifacts/home-375.png) |
| Full catalog | [Desktop](../qa/artifacts/shop-1440.png) | [Mobile](../qa/artifacts/shop-375.png) |
| Sealed collection | [Desktop](../qa/artifacts/sealed-1440.png) | [Mobile](../qa/artifacts/sealed-375.png) |
| Singles collection | [Desktop](../qa/artifacts/singles-1440.png) | [Mobile](../qa/artifacts/singles-375.png) |
| Graded collection | [Desktop](../qa/artifacts/graded-1440.png) | [Mobile](../qa/artifacts/graded-375.png) |
| Sealed product detail | [Desktop](../qa/artifacts/product-1440.png) | [Mobile](../qa/artifacts/product-375.png) |
| Single detail | [Desktop](../qa/artifacts/single-1440.png) | [Mobile](../qa/artifacts/single-375.png) |
| Slab detail | [Desktop](../qa/artifacts/slab-1440.png) | [Mobile](../qa/artifacts/slab-375.png) |
| Populated cart | [Desktop](../qa/artifacts/cart-1440.png) | [Mobile](../qa/artifacts/cart-375.png) |

The cart captures use two booster boxes and one single ($268.00 sample subtotal). Screenshot seeding is confined to browser tests. The application starts with an empty cart. Other widths use the same filenames with their width suffix; mobile menu/filter and empty states are additional captures.

## Shopify replacement notes — later milestone only

1. Confirm the Shopify store, actual taxonomy/variant IDs, currency, product attribute sources and media rights. Replace `mock.ts` list/lookup implementations with server-side catalog access and map real data into the discriminated application model. Handle real variant selection, money/currency, inventory semantics and unavailable/archived products explicitly. Remove every fictional fixture and demo-only attribute before enabling real commerce.
2. Retain catalog URL/query semantics, presentation and route boundaries where appropriate. With a large catalog, implement server-side search/filter/sort/pagination through the chosen API rather than downloading all inventory. Add approved product photography/alt text and actual descriptions; determine collection-handle migration and redirects.
3. Replace the store behind `CartProvider`/`useCart` with authoritative Shopify cart operations, variants and server-validated quantities/pricing. Support pending/error states and retry behavior. Treat local quantities as UI intent, never stock reservation or price authority. Invalidate/migrate the demo storage key rather than silently converting fictional items into real cart lines. Production checkout must use Shopify's verified cart/checkout URL and requires explicit authorization in a later milestone.
4. Keep credentials on the correct server boundary and use environment configuration only when integration begins. Verify the existing IMS↔Shopify relationship and source-of-truth behavior separately; do not infer IMS identifiers, buy prices, stock synchronization or API versions from these fixtures.
5. Approve policies, currency/shipping/tax behavior, production canonical/social metadata, schema, sitemap/indexing and protected-preview configuration. Keep mock previews noindex. Test real stock contention, expired carts, unavailable variants and integration failure before any launch.

## Outstanding requirements and limitations

- Approved Pokémon sealed-product, single-card, slab and store photography. Placeholders intentionally limit the merchandising review; repeated images are format illustrations, not distinct actual inventory.
- Exact flyer font family, licensing and final typography approval. Existing Lilita One / Barlow Semi Condensed remain provisional self-hosted OFL choices.
- Real products, set/card data, condition standards, grading/certification information, prices/stock and production collection taxonomy.
- Opening year/event confirmation, recurring hours, phone/email/social profiles, brand story, shipping/pickup/returns/privacy/terms and seller workflow. Missing facts remain omitted; no invented claims.
- Shopify/IMS integration, live stock, authentication, seller backend, payments/checkout, QR, database and deployment remain out of scope. Noindex is preserved but does not authenticate a preview.
- Automated Chrome/axe checks and screenshot inspection do not constitute a full accessibility audit. Manual screen-reader review, Safari/Firefox and physical-device testing remain outstanding. Local persistence is per browser/origin and cannot reserve inventory or synchronize across devices.

Stop at Milestone 2. Review this mock experience before authorizing integration work.
