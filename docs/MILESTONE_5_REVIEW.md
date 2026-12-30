# Milestone 5 — Full catalog integration and storefront refinement

December 29, 2026. Branch: `feature/full-catalog-integration`, targeting `main`. Preserve Option C, explicit mock mode, seller privacy, cart safeguards and noindex/nofollow. Checkout remains disabled. All merchant discovery and live smoke operations were read-only Storefront API 2026-10 requests. No Admin/BLSTR integration, merchant/configuration/publication writes, external index/database, dependency changes, merge or deployment.

## PR #8 review refinements

The Shopify default sort is explicitly labeled **Catalog order**, or **Relevance** during keyword search. The existing `sort=featured` URL value and ordering semantics remain compatible; homepage FEATURED collection order and first-sealed-product hero selection are unchanged. The label was already conditional in the original milestone implementation; this follow-up separates the Shopify label map and adds regression coverage so the shared mock “Featured” label cannot leak into live sorting.

Game, Set and Condition comboboxes distinguish search drafts from selected values. Enter selects an option reached with Arrow keys or an exact case-insensitive match; Tab moves focus normally and accepts the highlighted/exact match. Partial or unmatched drafts revert to the prior selection on blur/Tab, with an explicit announcement. Escape cancels the draft and retains focus. Unmatched input has `aria-invalid` and linked, live feedback; Enter cannot silently submit it. Empty input clears the filter when confirmed. Canonical catalog spelling is retained in form values. Selected choices still require Apply filters to change results.

Real hero photography now uses a bounded responsive media area with `object-fit: contain`, no rotation or negative offset, and an in-flow caption. Full product imagery remains visible with its original proportions, including portrait and landscape sources. Mock illustration styling and Option C typography, colors, composition and decorative background remain intact. No photography/background processing or Shopify data changes. The server's existing FEATURED retrieval and first-sealed selection code were not edited.

Follow-up verification: lint, strict typecheck, all **58 unit tests** and production build passed. Browser results: **25 catalog/combobox/hero**, **16 existing synthetic cart**, **8 mock homepage** and **6 read-only live hero** tests passed. Synthetic portrait/landscape and real-image geometry checks cover 320, 375, 768, 1024, 1440 and 1920px, including no overlap with header, copy, caption or adjacent sections. Screenshots are ignored under `qa/artifacts/pr8-hero-{shape|live}-{width}.png`. Actual hero source/caption are compared with the first sealed product in FEATURED, following a preceding single in the synthetic collection. Test locators scope to visible controls/results and wait for loaded product cards to exclude temporary hidden React streaming trees and loading placeholders.

Reproduce the focused synthetic run with `QA_SHOPIFY_FIXTURES=1`, `QA_PORT=3200`, then `npm.cmd run test:e2e -- qa/pr8-refinements.spec.ts qa/catalog-integration.spec.ts qa/shopify-ux.spec.ts`. Run mock homepage QA with explicit mock mode and `qa/homepage.spec.ts`; use the existing opt-in read-only live environment with `qa/hero-live.spec.ts`. No live cart mutations, merchant writes, authentication/checkout changes, merge or deployment were performed.

## Verified accessible inventory

The token exposed **766 distinct products**, completely traversed in eight 100-product requests. This is accessible storefront inventory at inspection, not an Admin inventory total or a stock promise.

| Observation | Verified result |
| --- | --- |
| Product types | 633 `Card Singles`; 133 `Sealed Products` |
| Vendors | 740 Pokémon; 26 Pokémon Japan |
| Mapped game names | Pokémon; Pokémon Japan |
| Distinct public set names | 172 |
| Products with multiple variants | 42 |
| Products needing additional variant pages | 0 |
| Products without a featured image | 2 |
| Published graded products / verified grade fields | None found |
| FEATURED, actual handle `frontpage` | 14 merchant-selected products, no further page |

Representative reads: Nuzleaf (`nuzleaf-ex-deoxys-43-107`), the Chilling Reign 2 Pack Blister, Crimson Invasion Booster Pack, Yanmega ex and multivariant Mightyena (`mightyena-ex-deoxys-12-107`). Mightyena exposed Lightly Played at $23 and Near Mint at $43, each with quantity 1 at inspection. These observations establish variant structure, not enduring prices or quantities. No grade, category, game or set is inferred from product titles.

The user reports bulk publication of active inventory and manual enablement of BLSTR's native Headless setting. **Automatic publication of the merchant's next real BLSTR card remains pending real-world verification.** The agent made no publication changes or fake products.

## Native filtering discovery

Storefront-returned filter descriptors establish observable Search & Discovery configuration; no Admin settings or app installation state was accessed.

| Capability | Discovery and decision |
| --- | --- |
| Collection availability and price | Enabled; operate at product level. Insufficient alone for same-variant condition/price/physical-stock semantics. |
| Product type | Enabled; actual inventory uses the two verified types above. |
| `unplugged.set_name` | Enabled product-metafield filter. A native `search(query: "*", productFilters: ...)` for EX Deoxys returned 9 products. Used for set candidates. |
| `unplugged.condition` | Descriptor exists, backed by a product-level list of metaobject references. Its possible-condition list cannot establish purchasable variants; not queried as merchandising data or used for filtering. |
| Language | Descriptor exposed in search; outside the requested filter UI. |
| `unplugged.card_game` | Public reference mapping is verified; no native game filter descriptor exposed. Use the mapped public reference names/handles. |
| Variant-option filter | Supported by the API schema, but no configured variant-option condition facet was exposed. No settings were changed. |
| Grade / Slabs | No actual graded inventory or approved grade mapping; no grade options or Slabs category filter is fabricated. Existing `/collections/graded` remains an honest empty route. |
| Keyword search | Native `search`, `types: [PRODUCT]`, `unavailableProducts: SHOW`, relevance order; quoted, bounded customer terms. Native search supports up to 1,000 results. |
| Native facet options | Singles' set facet returned 100 values, versus 172 distinct sets in the complete published inventory. It cannot supply the complete dropdown alone. |

Sources: [ProductFilter](https://shopify.dev/docs/api/storefront/2026-10/input-objects/ProductFilter), [collection filtering and setup](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/filter-products), [native search and its result limit](https://shopify.dev/docs/api/storefront/2026-10/queries/search), [products query and supported query fields](https://shopify.dev/docs/api/storefront/2026-10/queries/products). These references were checked during this milestone; live responses verified the relevant merchant configuration.

## Selected architecture

`catalog.ts` builds a process-local cache of complete public merchandising records through fixed Storefront queries. It excludes product descriptions from the index and retains only the existing five approved metafields and verified reference fields. Raw metafields are removed during mapping. Private `extended_data` remains unqueried. No external persistence or paid infrastructure is needed for 766 products.

Native search supplies keyword relevance and native set-filter candidates. A separate bounded candidate cache avoids repeating these requests during pagination or filter changes. The full catalog cache then intersects game, category, legacy vendor URLs, set and variant constraints **before** sorting and slicing 24 products. Price and availability are deliberately checked locally with condition on the **same variant**; independent product filters could match the wrong variant. Selecting condition always requires a physically purchasable variant. Without condition or In stock only, sold-out products remain browseable. Unknown quantity remains unknown and respects Shopify's available/backorder signals, as in Milestone 4.

Shop and collection routes share verified product-type taxonomy: Singles = `Card Singles`, Sealed = `Sealed Products`. This supersedes Milestone 4's collection-versus-keyword distinction. It intentionally does not preserve arbitrary future manual collection inclusions; changes to merchant product taxonomy need mapping review. FEATURED continues to use actual `frontpage` membership and collection order, never arbitrary fallback products.

Sorting uses native relevance for keyword searches, numeric ID catalog order otherwise, both alphabetical directions, or the minimum price of matching variants in either price direction. Stable product IDs break ties. Counts and displayed ranges describe the complete matching **loaded snapshot**, not just one page. No numbered pages are invented. Previous/Next links preserve selection. Opaque cursors bind offset, filters and matching ID order; malformed cursors or changes in that order produce a first-page recovery link retaining filters. Old Shopify cursors also recover this way.

## Cache invalidation, limits and freshness

- One catalog snapshot per application process, **60-second TTL from successful completion**. Concurrent reads share one refresh. An expired snapshot waits for a fresh read; a failed refresh never silently serves the expired data. A five-second failure cooldown limits repeated failing work.
- Up to 64 native search candidate entries per process, each with the same 60-second TTL and single-flight behavior. All-pending capacity exhaustion fails visibly. Old settled entries are evicted first.
- Cache refresh and native candidate requests use `cache: no-store`, preventing a second Next fetch-cache lifetime. Cart reads/mutations remain separately uncached with existing non-replay rules. Product details/FEATURED retain their existing Next 60-second revalidation and may briefly serve stale reads during revalidation.
- Catalog traversal: at most 40 pages of 100 products (4,000 products); at most 20 pages of 100 variants per product; at most four concurrent variant expansions; at most 120 read operations per refresh. A 30-second elapsed budget prevents scheduling further work, although an in-flight read can finish later under existing timeout/retry limits. Bounds, duplicate IDs, missing/repeated cursors and incomplete connections fail visibly rather than publish partial results.
- Native search: up to four 250-result pages. More than 1,000 native matches, inconsistent totals or incomplete pagination fail with retry/narrow-search guidance. Ordinary browsing is not subject to this native-search limit. Catalog growth toward these limits requires architecture review; do not silently raise them or add infrastructure.
- Expiry is automatic invalidation: newly published records, removals, price and stock changes become discoverable on a successful refresh without rebuild/redeploy. Expect roughly one minute plus refresh time after Shopify exposes a change under sustained traffic, not instantaneous synchronization. BLSTR-to-Shopify delay remains unmeasured. Search and inventory reads are separate observations, not a transactional Shopify snapshot. Browser history/prefetch may retain a rendered view; reload requests the current server view. Processes do not share memory and cold instances each pay refresh cost; hosting topology and cold-start frequency require launch load testing.
- No webhook/secret endpoint, permanent independent price/stock store or claim of real-time synchronization. Shopify validates cart pricing and availability; browsing never reserves stock.

## Storefront refinements

Searchable, labeled keyboard comboboxes use actual game/set names and purchasable variant conditions. Set and condition options scope to selected category/game; unknown direct URL values remain removable. No free-text vendor field or developer-only filter explanations. GET forms, individual removal and Clear all preserve shareability/history and reset pagination. Mobile filters use the existing compact native disclosure. A results-level Suspense boundary announces pending loads without changing invalid-route 404 responses.

Live cards stretch to equal row height and anchor price, stock and actions at the bottom. Media containers preserve image proportions with `object-fit: contain`; titles and identifying set/card numbers stay fully readable. Cards show unambiguous variant condition/finish, known single-variant quantities, explicit unknown stock and sold-out states. Missing images retain intentional placeholders. Fonts, logo, color palette and homepage composition remain Option C. FEATURED now renders the actual 14 selected products; empty/error states remain, with no substitution.

## Measured read-only performance

Local Node smoke, existing private token, actual published inventory; one representative run, not production latency/SLA. Excludes browser image downloads and cart requests.

| Operation | Matches | Shopify requests | Elapsed |
| --- | --- | --- | --- |
| Cold full catalog | 766 | 8 | 2,713 ms |
| Warm next page | 766 | 0 | 10 ms |
| EX Deoxys + Lightly Played + $10–25 + in stock | 2 | 1 | 172 ms |
| Same combined filter, warm | 2 | 0 | 2 ms |
| Native keyword search, Mightyena | 2 | 1 | 199 ms |
| Warm sealed collection | 133 | 0 | 2 ms |
| Warm singles collection | 633 | 0 | 6 ms |

FEATURED needed one additional read and returned 14 products. The smoke used 11 total Shopify requests. Only 24 catalog cards and compact filter value lists render per customer page; the entire inventory is not passed to a browser component. Images retain Next optimization and lazy loading. Full-page screenshot captures can show offscreen lazy media that has not downloaded; live viewport captures explicitly wait for the first visible image.

## Verification

| Check | Result |
| --- | --- |
| Lint, strict typecheck, production build | Passed |
| Unit tests | 56 passed |
| Synthetic catalog + existing Shopify cart browser tests | 25 passed |
| Full mock browser suite after loading-boundary fix | 36 passed; 32 fixture/live-only tests skipped explicitly |
| Read-only live browser smoke | 7 passed; real product/catalog screenshots and viewport checks at all six requested widths |
| Credential/launch-protection audit | Private token absent from 31 compiled static assets and five rendered local Shopify pages; private field absent from those pages; all five retained noindex/nofollow |
| Whitespace and identity audit | Reviewed; greenfield PROJECT has no named legacy-client identifiers. Scaffold/tracking/public-secret searches produced only intended documentation/comments and unrelated CSS matches |

Synthetic tests cover matches after both the first upstream page and first customer page; combined same-variant filters; realistic options/missing fields; numeric price and alphabetical sort directions; stable pagination; refresh additions/removals; coalescing, TTL/cooldown/capacity and refresh failure; discovery/request bounds; malformed/stale cursors; URL/back/forward/refresh; individual/Clear all removal; loading/errors/empty selections; missing media, complete long titles, aligned rows; zero/backorder/unknown stock and all existing cart loading/persistence/stock/warning protections. Mutations are restricted to the preloaded in-memory synthetic service. No test transport or bypass was added to application code.

Screenshots and overflow checks cover **320, 375, 768, 1024, 1440 and 1920px**, including real catalog and synthetic long-title/filter/cart views. Automated axe A/AA checks passed for synthetic catalog filters, existing carts and live product views. Chrome emulation is not physical-device or full screen-reader certification. Live cart mutations remain user-reported Milestone 4 evidence; this milestone's live checks are read-only.

## Reproduce and manual review

1. Run `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build`, `git diff --check`.
2. Read-only discovery: `node --env-file=.env.local scripts/shopify-catalog-discovery.mjs`; metrics: `node --env-file=.env.local scripts/shopify-catalog-smoke.mjs`. Scripts print public observations/summary only; never archive raw credentials.
3. Set `QA_SHOPIFY_FIXTURES=1`, `QA_PORT=3200`; run `npm.cmd run test:e2e -- qa/catalog-integration.spec.ts qa/shopify-ux.spec.ts`. The runner supplies synthetic credentials and checkout=false. Live and synthetic flags are mutually exclusive.
4. Separately set `STOREFRONT_DATA_MODE=mock`, `SHOPIFY_CHECKOUT_ENABLED=false`, `QA_PORT=3201`; run `npm.cmd run test:e2e` for mock regressions. Clear fixture/live overrides between modes.
5. Live read-only: set `STOREFRONT_DATA_MODE=shopify`, `SHOPIFY_CHECKOUT_ENABLED=false`, `QA_SHOPIFY_MODE=1`, `QA_PORT=3202`; run `npm.cmd run test:e2e -- qa/shopify.spec.ts`. It never clicks live Add to Cart or checkout. While that preview runs, use `node --env-file=.env.local scripts/shopify-secret-audit.mjs` for the token/rendered-page check. Images/screenshots remain ignored under `qa/artifacts/`.
6. Open `/shop`; select game/set/condition, enter prices, choose In stock only and a sort. Check Next/Previous, refresh, copy URL, browser Back/Forward, individual removal and Clear all. Compare EX Deoxys/Lightly Played/$10–25 with Mightyena's actual variant options. An invalid `after` should retain filter recovery. Browse `/collections/sealed`, `/collections/singles`, existing `/collections/graded`, product details and homepage FEATURED. Confirm mobile filter focus/keyboard behavior and complete titles at all six widths.
7. Merchant-controlled follow-up: add the next **real** card normally through BLSTR; verify it reaches Shopify/HM1 and becomes discoverable after cache expiry. Separately verify a real update/removal and physical QR routing. Do not manufacture inventory for testing.

## Remaining merchant/launch dependencies

Automatic BLSTR publication and BLSTR price/inventory sync timing await real-world verification. Graded taxonomy/grade mapping requires real approved records. Review FEATURED merchandising, QR labels, production policies, approved fonts/assets, intended domain/hosting and preview access controls before launch. Cold-start load behavior must be checked in the chosen hosting topology. Checkout activation and controlled live commerce checks remain a separate authorized milestone; no checkout, merge or deployment is part of this delivery.
