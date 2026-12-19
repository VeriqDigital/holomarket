# Holo Market — homepage design preview

**Alternative Design C — `InitialBuildC`.** A separate, predominantly dark storefront interpretation of the client's original concept: featured-product hero, diagonal green graphics, category panels, four-column desktop retail grid and compact seller/store/footer. This branch starts from `InitialBuildB` and is for comparison, not an approved replacement for Options A/B. Official branding, local mock catalog and accessibility remain intact. Online sales/submissions are not live; no credentials required. See [Design C review](docs/ALTERNATIVE_DESIGN_C.md).

## Run locally

Use Node.js **22.18+** (Node 24 LTS recommended) and npm. Validated with Node 24.20.0 / npm 11.19.0 on Windows.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview:

```sh
npm run build
npm start
```

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Browser QA uses installed Google Chrome (`channel: "chrome"`), headless. Install Chrome if unavailable. The e2e runner starts and stops the production server on port 3000, which must be free; build first. Screenshots are saved under `qa/artifacts/` and ignored by Git. Browser tests cover 320, 375, 768, 1024, 1440 and 1920px, container/grid density, filtering/reset, sample/seller disclosures, links, private references, image loading, menu keyboard focus/Escape, reduced motion and axe WCAG A/AA checks. Automated checks are not a complete accessibility audit or coverage of Safari/Firefox.

## Installed stack and boundaries

- Next.js 16.5.3 App Router, React/React DOM 19.3.1, TypeScript 5.9.3 in strict mode.
- Tailwind CSS / PostCSS 4.3.5, semantic CSS tokens in `src/app/globals.css`.
- ESLint 9.39.5 with matching Next config; Playwright 1.66.1 / axe for development QA. The selected Next config currently uses ESLint 9; npm reports its upstream deprecation. No install vulnerabilities were reported.
- Self-hosted Fontsource Lilita One and Barlow Semi Condensed 5.3.1 (SIL Open Font License). Exact flyer font remains unconfirmed. Font/license files live in the installed Fontsource packages; font build needs no Google Fonts connection.
- npm is the sole package manager; `package-lock.json` pins the installed dependency graph.

Server components render the layout/hero/seller/location/footer. Only the mobile menu and catalog interaction are client islands. Native modal dialog plus explicit keyboard wrapping, Escape dismissal, scroll lock, focus restoration and destination focus support the mobile menu. Seller details use native `<details>`.

`src/lib/catalog/model.ts` defines the small read-only catalog model; `mock.ts` provides six fictional items, category helpers and USD formatting from integer cents. Components consume that model, ready for a later adapter. There is no Shopify/IMS mapping or integration. `public/catalog/` illustrations are original neutral merchandise-format placeholders, reproducible with `node scripts/create-sample-art.mjs`; they say “Photo pending” and contain no franchise art, real card names or certification numbers. Existing fixture IDs/handles/art paths are preserved. Approved Pokémon product photographs have not been supplied and are required before a realistic merchandising review.

`src/lib/site-config/index.ts` centralizes confirmed address/event facts and draft copy. Set `site.event.enabled` to `false` to remove both the announcement and event poster. No event year or recurring hours are assumed. All internal links target rendered homepage sections; Google Maps directions is the only outbound user link.

Preview metadata and `X-Robots-Tag` both specify `noindex, nofollow`. There is no production canonical, sitemap, commerce schema, analytics, data collection, cart, checkout, authentication, API endpoint or deployment configuration. Noindex is not access control; keep any future shared preview protected.

## Instructions, documents and assets

Root `AGENTS.md` is the complete original readable Veriq Markdown, restored byte-for-byte from the user-supplied `Holo_Market_Codex_Starter.zip`. Future sessions should read it, then `docs/PROJECT.md`, `BRAND.md`, `CONTENT.md`, `SEO.md` and `DECISIONS.md`. `docs/INITIAL_CODEX_PROMPT.md` records the initial milestone; the user's current task takes precedence over that historical task.

Next.js 16.5.3 was observed automatically rewriting AGENTS.md during development startup. `agentRules: false` and `experimental.agentUpgrade: false` in `next.config.ts` prevent those managed-block writes, keeping the verified original intact across future sessions. Framework versions are unchanged.

The ZIP verified the correctly named working copies before nine redundant/misnamed files were removed. Existing implementation additions to project documents were preserved. See [starter audit](docs/STARTER_PACK_AUDIT.md) for provenance, verification and the old-to-canonical path mapping.

The sole official logo is `public/brand/HoloMarketLogo.webp`, byte-identical to the ZIP original. Its graphic, colors, proportions and transparency are unchanged; layout crops only surrounding clear space. The flyer, magazine and storefront reference remain in `docs/references/`, outside public. Neither docs nor reference art are served by the app. Font licenses are retained at `public/fonts/*-OFL.txt`.

## Review before continuing

Review typography/palette, headline, placeholder-art direction, category names, homepage hierarchy and mobile layout. Confirm the exact licensed flyer font, real product/store photography, actual catalog, opening year and launch deadline. Contact details, regular hours, social links, policy text and seller criteria remain unconfirmed and omitted.

See [Alternative C](docs/ALTERNATIVE_DESIGN_C.md) for the current design, `docs/DECISIONS.md` for branch-specific decisions, and the refinement/milestone reviews for A/B history. No integration, extra route, deployment or merge is included. Stop at the homepage comparison before further scope.
