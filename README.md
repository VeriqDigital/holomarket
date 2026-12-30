# Holo Market — Milestone 5 catalog integration

Milestone 5 adds complete catalog filters, searchable real-data choices, matching counts, previous/next navigation and aligned product cards while preserving Option C and the existing commerce safeguards. Read-only discovery verified 766 published products and 14 actual FEATURED products. See [Milestone 5 review](docs/MILESTONE_5_REVIEW.md) for architecture, cache freshness/limits, performance, test evidence and merchant follow-up. Automatic BLSTR publication still awaits the next real card. No merchant data changes, checkout activation, merge or deployment.

Read-only full discovery: `node --env-file=.env.local scripts/shopify-catalog-discovery.mjs`; filtering/performance smoke: `node --env-file=.env.local scripts/shopify-catalog-smoke.mjs`. Keep the private token server-only and `SHOPIFY_CHECKOUT_ENABLED=false`.

## Milestone 4 integration foundation

Milestone 4 adds an explicit server-configured Shopify catalog and cart alongside the preserved mock storefront. Checkout remains disabled by default. No deployment, merge or Shopify administration is included.

Read [Shopify discovery](docs/SHOPIFY_DISCOVERY.md) and [Milestone 4 review](docs/MILESTONE_4_REVIEW.md) for verified product/metafield mappings, pagination and filter scope, cookie persistence, security, validation and remaining checks. `.env.example` lists non-secret configuration. Keep the private token only in the ignored `.env.local`; never use a `NEXT_PUBLIC_` credential. `STOREFRONT_DATA_MODE=mock` is the default; choose `shopify` explicitly for a local live-data preview. Keep `SHOPIFY_CHECKOUT_ENABLED=false`.

Read-only discovery: `node --env-file=.env.local scripts/shopify-discovery.mjs --details`. Normal lint/typecheck/unit/build/browser commands below remain applicable. Live browser smoke is separately opt-in and read-only; see the review for environment overrides.

## Historical Milestone 3.5 requirements alignment

Dominick selected Alternative Design C on **December 20, 2026**. Design exploration is complete; C is the canonical foundation, with details open to refinement. Milestone 2 was merged via PR #4. Milestone 3.5 aligns the existing frontend with newly confirmed client requirements. No merge or deployment is included.

The preview supports `/shop`, `/collections/sealed`, `/collections/singles`, `/collections/graded`, `/shop/[handle]` and `/cart`. The homepage retains Option C's composition, with shopping links connected to the new routes. Seller navigation and the homepage seller CTA lead to `/sell`; the local workflow is at `/sell/submit`. Store information remains at `/#visit`.

All 24 products, sets/card numbers, prices, stock, conditions and grades are fictional. Original illustrations explicitly mark photography as pending. **Checkout is unavailable.** No payment information, shipping/tax calculation, orders, Shopify, IMS, authentication or seller backend is implemented.

## Run locally

Use Node.js **22.18+** and npm. Existing dependencies and lockfile are unchanged.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Production preview:

```sh
npm run build
npm start
```

On Windows PowerShell systems that block `npm.ps1`, use `npm.cmd` for these commands.

## Validation

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The browser runner owns a production preview on port 3000 by default. Set `QA_PORT` to a free port (for example, PowerShell `$env:QA_PORT = "3100"`) to preserve another running preview. Build before browser QA. Playwright uses installed Google Chrome (`channel: "chrome"`), with axe A/AA checks. It covers 320, 375, 768, 1024, 1440 and 1920px; routes/metadata/noindex, assets/overflow, keyboard/touch menu, mobile filters, URL state/history, product routing, cart operations/persistence/inventory and blocked storage.

Full-page screenshots are generated at `qa/artifacts/{home,shop,sealed,singles,graded,product,single,slab,cart}-{width}.png`, with menu/filter/empty states alongside. Artifacts are local and ignored by Git. See [Milestone 2 review](docs/MILESTONE_2_REVIEW.md) for exact results, screenshot links and manual verification limits.

## Seller frontend

/sell explains collection intake and links to /sell/submit. The primary local workflow selects one fictional DeckTradr/Collectr CSV export, chooses cash/store credit/no preference, collects fictional contact information and reviews file metadata/details. Filename/size checks use a provisional 10 MB limit; CSV contents are never read or parsed. No upload, transmission, persistence, offer or receipt occurs. Clear, completion, reload and leaving discard the draft.

/sell/manual isolates the earlier four-step raw/graded entry prototype, including optional temporary photos, pending client confirmation. Existing components and object-URL lifecycle remain intact. Seller code stays separate from the persistent demo cart.

See [Milestone 3.5 review](docs/MILESTONE_3_5_REVIEW.md) for confirmed requirements, provisional decisions, validation and integration questions. Historical [Milestone 3 review](docs/MILESTONE_3_REVIEW.md) describes the retained secondary prototype. CSV browser captures are qa/artifacts/collection-{empty,selected,review}-{375,768,1440}.png.

## Implementation boundaries

- Next.js 16.5.3 App Router, React 19, strict TypeScript, Tailwind 4 and semantic CSS tokens. No package upgrade or new dependency.
- Server components render routes and catalog results. Shared `CatalogBrowser` uses GET URL parameters: `q`, `category`, `game`, `set`, `min`, `max`, `available`, `condition`, `company`, `grade`, `sort`. Filters apply together; category-specific filters appear after applying the category. Collection routes lock the category. Native mobile disclosure provides keyboard-accessible filters without a modal.
- `src/lib/catalog/model.ts` defines discriminated sealed/single/graded products. `mock.ts` is the local data-access boundary (list/lookup/collection descriptions and formatting); `query.ts` normalizes state and implements search/filter/sort. Stable original six IDs, handles and art paths are preserved within 24 fixtures (21 original Pokémon samples plus three fictional Dragon Ball Z samples).
- `src/lib/cart/model.ts` owns pure normalization, quantities, versioned serialization and integer-cent totals. `CartProvider` contains the replaceable local storage/subscription implementation. Only product IDs and quantities persist under `holo-market-demo-cart-v1`; current catalog prices and stock take precedence. Invalid or removed items are discarded and excess quantities capped. Tabs synchronize storage changes; blocked storage falls back to memory with an explicit warning. No personal information is stored.
- Later Shopify work must map real products/variants into the application model and replace the local cart provider with authoritative Shopify cart operations. This milestone makes no assumptions about API versions or IMS mappings. See the review's replacement notes.

`src/lib/site-config/index.ts` centralizes the confirmed address, opening event, recurring hours, temporary phone, profiles and founder story. Disabling `site.event.enabled` removes both event placements. Opening year, permanent phone and public email remain unconfirmed. Intended integration: BLSTR → Shopify → Next.js; no direct BLSTR API assumed, no live integration implemented.

## Preview and brand protection

All routes retain `noindex,nofollow` metadata and `X-Robots-Tag` headers. No production canonical, sitemap, commerce schema, analytics, API endpoints or deployment configuration is added. Noindex is not access control; shared preview protection is a hosting decision outside this milestone.

The official `public/brand/HoloMarketLogo.webp` is unchanged. Lilita One and Barlow Semi Condensed are existing self-hosted OFL provisional fonts; the exact licensed flyer typography and approved Pokémon product/store photography remain outstanding. `public/catalog/` contains original format placeholders, reproducible with `node scripts/create-sample-art.mjs`. References stay private under `docs/references/`; no art is scraped or extracted from them.

Root `AGENTS.md` remains the verified readable original. Existing `agentRules: false` and `experimental.agentUpgrade: false` prevent Next's managed instruction writes. The original starter recovery is documented in [STARTER_PACK_AUDIT.md](docs/STARTER_PACK_AUDIT.md).

## Review handoff

Read [PROJECT](docs/PROJECT.md), [BRAND](docs/BRAND.md), [CONTENT](docs/CONTENT.md), [SEO](docs/SEO.md), [DECISIONS](docs/DECISIONS.md) and [Milestone 2 review](docs/MILESTONE_2_REVIEW.md). Earlier A/B/C and Milestone 1 reviews retain exploration history; their earlier pause on mock routes is superseded by the December 20 selection and Milestone 2 brief.

Outstanding: approved real catalog/photos, exact font/license, production taxonomy, opening year/event details, policies, hours/contact details, Shopify/IMS discovery and launch approval. Stop after Milestone 3 for review; no merge or deployment.
