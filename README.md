# Holo Market — Milestone 2 mock storefront

Dominick selected Alternative Design C on **December 20, 2026**. Design exploration is complete; C is the canonical foundation, with details open to refinement. Work is isolated to `feature/storefront`, based on updated `main` at `b037cd7`. No merge or deployment is included.

The preview supports `/shop`, `/collections/sealed`, `/collections/singles`, `/collections/graded`, `/shop/[handle]` and `/cart`. The homepage retains Option C's composition, with shopping links connected to the new routes. Seller and store information remain at `/#sell` and `/#visit`.

All 21 products, sets/card numbers, prices, stock, conditions and grades are fictional. Original illustrations explicitly mark photography as pending. **Checkout is unavailable.** No payment information, shipping/tax calculation, orders, Shopify, IMS, authentication or seller backend is implemented.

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

The browser runner owns a production preview on port 3000, which must be free. Build before browser QA. Playwright uses installed Google Chrome (`channel: "chrome"`), with axe A/AA checks. It covers 320, 375, 768, 1024, 1440 and 1920px; routes/metadata/noindex, assets/overflow, keyboard/touch menu, mobile filters, URL state/history, product routing, cart operations/persistence/inventory and blocked storage.

Full-page screenshots are generated at `qa/artifacts/{home,shop,sealed,singles,graded,product,single,slab,cart}-{width}.png`, with menu/filter/empty states alongside. Artifacts are local and ignored by Git. See [Milestone 2 review](docs/MILESTONE_2_REVIEW.md) for exact results, screenshot links and manual verification limits.

## Implementation boundaries

- Next.js 16.5.3 App Router, React 19, strict TypeScript, Tailwind 4 and semantic CSS tokens. No package upgrade or new dependency.
- Server components render routes and catalog results. Shared `CatalogBrowser` uses GET URL parameters: `q`, `category`, `min`, `max`, `available`, `condition`, `company`, `grade`, `sort`. Filters apply together; category-specific filters appear after applying the category. Collection routes lock the category. Native mobile disclosure provides keyboard-accessible filters without a modal.
- `src/lib/catalog/model.ts` defines discriminated sealed/single/graded products. `mock.ts` is the local data-access boundary (list/lookup/collection descriptions and formatting); `query.ts` normalizes state and implements search/filter/sort. Stable original six IDs, handles and art paths are preserved within 21 fixtures.
- `src/lib/cart/model.ts` owns pure normalization, quantities, versioned serialization and integer-cent totals. `CartProvider` contains the replaceable local storage/subscription implementation. Only product IDs and quantities persist under `holo-market-demo-cart-v1`; current catalog prices and stock take precedence. Invalid or removed items are discarded and excess quantities capped. Tabs synchronize storage changes; blocked storage falls back to memory with an explicit warning. No personal information is stored.
- Later Shopify work must map real products/variants into the application model and replace the local cart provider with authoritative Shopify cart operations. This milestone makes no assumptions about API versions or IMS mappings. See the review's replacement notes.

`src/lib/site-config/index.ts` centralizes the confirmed address and opening event; disabling `site.event.enabled` removes both event placements. The opening year and recurring hours are unconfirmed. No policy, phone, email or social links are invented.

## Preview and brand protection

All routes retain `noindex,nofollow` metadata and `X-Robots-Tag` headers. No production canonical, sitemap, commerce schema, analytics, API endpoints or deployment configuration is added. Noindex is not access control; shared preview protection is a hosting decision outside this milestone.

The official `public/brand/HoloMarketLogo.webp` is unchanged. Lilita One and Barlow Semi Condensed are existing self-hosted OFL provisional fonts; the exact licensed flyer typography and approved Pokémon product/store photography remain outstanding. `public/catalog/` contains original format placeholders, reproducible with `node scripts/create-sample-art.mjs`. References stay private under `docs/references/`; no art is scraped or extracted from them.

Root `AGENTS.md` remains the verified readable original. Existing `agentRules: false` and `experimental.agentUpgrade: false` prevent Next's managed instruction writes. The original starter recovery is documented in [STARTER_PACK_AUDIT.md](docs/STARTER_PACK_AUDIT.md).

## Review handoff

Read [PROJECT](docs/PROJECT.md), [BRAND](docs/BRAND.md), [CONTENT](docs/CONTENT.md), [SEO](docs/SEO.md), [DECISIONS](docs/DECISIONS.md) and [Milestone 2 review](docs/MILESTONE_2_REVIEW.md). Earlier A/B/C and Milestone 1 reviews retain exploration history; their earlier pause on mock routes is superseded by the December 20 selection and Milestone 2 brief.

Outstanding: approved real catalog/photos, exact font/license, production taxonomy, opening year/event details, policies, hours/contact details, Shopify/IMS discovery and launch approval. Stop after Milestone 2; no merge or deployment.
