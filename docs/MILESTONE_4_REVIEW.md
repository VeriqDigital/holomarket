# Milestone 4 — Shopify integration review

Branch: `feature/shopify-integration`, targeting `main`. Work is for development review, not a production launch. The approved Option C layout, existing mock catalog/cart and seller workflows are retained. No package or framework versions changed. No deployment, merge, Shopify configuration/product/publication changes, BLSTR calls, payment collection or checkout activation occurred.

## Verified integration boundary

See [Shopify discovery](SHOPIFY_DISCOVERY.md) for the initial publication blocker, merchant resolution, two now-visible samples, collection handles and confirmed `unplugged` definitions. Both sealed default variants and single-card selected options are verified through real read-only responses. Larger catalogs, multi-variant live products, graded inventory, live cart mutations and production checkout remain unverified.

`STOREFRONT_DATA_MODE` selects `mock` (default) or `shopify` on the server. An invalid mode fails explicitly. `.env.local` was not edited. Copy the variable names from `.env.example` and set the mode deliberately for a local Shopify preview. Shopify failures never render fictional products. The demo localStorage key is never read by the Shopify provider.

## Architecture

- `src/lib/shopify/transport.ts`: typed fixed-host GraphQL transport; pinned locally configured 2026-10 version; 8-second attempt timeout; at most three read attempts with bounded exponential delay for network/timeout, 429/5xx and GraphQL throttling. Nontransient HTTP/GraphQL errors fail immediately. Mutations are attempted once to avoid duplicate additions on ambiguous failures. Errors do not include upstream payloads, headers or tokens.
- `queries.ts`, `types.ts`, `metafields.ts`: separate operations, domain types and explicit public merchandising allowlist. No `extended_data`, cost, margins, supplier or customer queries.
- `mapping.ts`, `catalog.ts`: mapped products, verified metaobject names, empty/missing values, cursor access and filter semantics. Server-only configuration/client binding is in `server.ts`; it is excluded from client imports through the Next.js `server-only` boundary.
- Existing mock components stay intact; Shopify components use the same layout classes. Missing images have an intentional placeholder. Only HTTPS `cdn.shopify.com` product images are accepted and optimized with Next Image.
- Descriptions and field values render as text. No HTML injection, user-defined GraphQL, arbitrary endpoint proxy or client-provided prices.

## Catalog, filters and paging

Shopify returns 24 products per cursor page. Next page preserves GET filters; First page clears the cursor. Browser history, direct loads and refresh use URL state. Counts explicitly describe the current page, never a whole-store total.

Search, vendor, product price, availability and sorting run on Shopify. Category browsing without keywords uses actual `singles` / `sealed` collection membership with Shopify collection filters and sorting. Category keyword searches use the verified product type. This distinction can differ if merchant collection membership later diverges from product type. Slabs intentionally remains empty until a real graded contract is verified.

**Scoped limitation:** game, set and condition filter only the current cursor page. The UI explicitly labels this and derives suggestions from that page. They do not claim whole-catalog coverage or totals. This avoids pretending that an unverified Search & Discovery metafield/variant filter is enabled. Condition matches actual variant options, with availability and price constraints checked on that same variant. Product-level condition/finish lists are never used. Missing fields fail an active filter gracefully. Whole-catalog metadata filtering requires a later verified Shopify filter/index strategy. Grade is intentionally unsupported.

Product detail and filtered catalog pages complete variant pagination, 100 variants per request, up to 20 pages per product; concurrent product expansion is capped at four. Over-limit or broken pagination fails visibly rather than silently dropping variants. Cards use Shopify's complete product `priceRange` and `availableForSale`, not the minimum of a truncated variant page. FEATURED reads `frontpage`, with an explicit empty/unavailable state and no hardcoded product IDs. Its first 24 products are a merchandising preview; the catalog link leads to full cursor browsing.

## URLs and variants

`/products/[handle]` is the live product route using the actual Shopify handle. `/shop/[handle]` redirects in Shopify mode and preserves a numeric `variant` query parameter; it continues to serve historical mock product details in mock mode. Numeric Shopify variant suffixes and full variant GIDs are recognized on the canonical detail route. Variant changes push URL history. An invalid variant is explicit and cannot purchase until a valid variant is selected. Default variants need no invented attributes. Invalid product handles return 404; upstream failures return unavailable content. Production canonical origin remains deferred under existing preview SEO requirements; noindex/nofollow is preserved.

## Cart and checkout

Server actions expose a narrow get/add/update/remove contract and invoke `cartCreate`, cart retrieval, `cartLinesAdd`, `cartLinesUpdate`, `cartLinesRemove`. IDs and integer quantities are bounded; no price is accepted. The returned Shopify line costs, merchandise prices, quantity adjustments and subtotal are authoritative. Mutation warnings ask the visitor to review adjustments; upstream errors have generic actionable feedback. A previous expired cart is cleared; an add can create a fresh cart, while update/remove do not replay stale lines.

The complete Shopify cart capability ID is stored only in an HttpOnly, SameSite=Lax cookie named `holo-market-shopify-cart-v1`, ten-day persistence, Secure in production. No customer PII is added. The browser snapshot omits cart ID and checkout URL. It refreshes on navigation initialization, window focus and explicit Refresh cart; buttons use an immediate ref lock and pending state against rapid duplicate requests. Simultaneous writes from different tabs are not transactional; refreshing reconciles with Shopify. Cookies may outlive Shopify's cart, handled by null cart retrieval. Lost responses to mutations are not replayed; refresh before retrying. Carts are limited to 99 existing distinct lines and quantities 1–99 per operation; an upstream cart larger than the fetched 100 lines fails explicitly, never shows a partial subtotal calculation.

Cart operations, including retrieval, use `cache: no-store`. Product/collection reads use Next fetch revalidation of 60 seconds. Revalidation can briefly serve stale reads; this is not real-time inventory. BLSTR remains responsible for Shopify synchronization. Add/update and eventual checkout validate against Shopify; browsing does not reserve stock. No webhook or independent long-term inventory/price store is added.

`SHOPIFY_CHECKOUT_ENABLED` is **false by default** and was kept false throughout validation. The checkout action checks it server-side even if called directly. Disabled snapshots omit the URL and show no checkout action. A future authorized activation re-fetches the cart and redirects only to an HTTPS, credential-free Shopify-returned `/cart/` URL on the expected store host. A custom checkout domain or changed Shopify URL format fails closed and needs explicit review. Production testing must separately verify cart permissions, the actual checkout URL, deployment-specific trusted buyer-IP forwarding and policies before activation. No order/payment success is simulated.

## Validation and known limits

Unit fixtures are synthetic and contain no credentials. Live browser smoke is explicitly opt-in and read-only: it never clicks Add to Cart or checkout. Standard mock QA retains seller privacy and responsive regression coverage. Chrome emulation and axe are not physical-device or full screen-reader certification.

| Check | Result |
| --- | --- |
| npm run lint | Passed, zero warnings/errors |
| npm run typecheck | Passed |
| npm test | 39 passed, including 14 Shopify tests and all 25 existing tests |
| npm run build | Passed |
| npm run test:e2e (mock) | 36 passed; 7 live-only tests explicitly skipped |
| QA_SHOPIFY_MODE=1, Shopify mode browser smoke | 7 passed; real product/metadata reads only |
| git diff --check | Passed |
| Credential boundary check | Actual private token absent from .next/static and four rendered Shopify pages (/, /shop, /cart, sealed product); no credential/page contents logged |

Chrome checks cover 320, 375, 768, 1024, 1440 and 1920px, no horizontal overflow, live product axe A/AA checks, genuine media loading, routes/variant deep links/refresh/back, 404 behavior, condition/set filtering and FEATURED/Slabs empty states. Phone, tablet and desktop product/catalog captures were inspected. Early smoke failures were corrected test assumptions (responsive intrinsic image width, ambiguous DOM selectors and Singles becoming populated during discovery), not concealed upstream failures. A formatting-sensitive source-boundary assertion was made whitespace-tolerant; final unit tests passed.

Reviewed the patch for scope and identity residue. PROJECT identifies a greenfield repository with no named legacy-client identifiers. Scaffold/tracking/private-public credential-pattern searches returned no matches in source/public/docs/config examples. AGENTS.md, brand assets, package versions and lockfile are unchanged. The generated next-env.d.ts normalization matches main.

Reproduce mock QA with `npm run build`, then `npm run test:e2e`. Reproduce live smoke in PowerShell with `STOREFRONT_DATA_MODE=shopify`, `SHOPIFY_CHECKOUT_ENABLED=false`, `QA_SHOPIFY_MODE=1`, `QA_PORT=3100` set as environment variables, then `npm run test:e2e -- qa/shopify.spec.ts`. Remove those process overrides when returning to mock QA. Local screenshots are ignored under `qa/artifacts/shopify-{product,shop}-{width}.png`.

Recommended next milestone: merchant review of intended HM1 inventory and FEATURED, verified whole-catalog game/set/condition filtering, physical QR tests and controlled cart/checkout permission checks while checkout remains gated. Obtain final production policies, asset/font approvals, domain and hosting protection before a separate launch decision. Seller delivery/backend remains outside this integration.
