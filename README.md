# Holo Market — homepage design preview

First implementation milestone only: a responsive collector-magazine homepage with the official client logo, original geometric sample art, local category filters, seller information and the flyer’s opening event/location. Online sales and seller submissions are not live. No credentials required.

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

Browser QA uses installed Google Chrome (`channel: "chrome"`), headless. Install Chrome if unavailable. The e2e runner starts and stops the production server on port 3000, which must be free; build first. Screenshots are saved under `qa/artifacts/` and ignored by Git. Browser tests cover 320, 375, 768, 1024 and 1440px, filtering, links, private references, image loading, menu keyboard focus/Escape, reduced motion and axe WCAG A/AA checks. Automated checks are not a complete accessibility audit or coverage of Safari/Firefox.

## Installed stack and boundaries

- Next.js 16.5.3 App Router, React/React DOM 19.3.1, TypeScript 5.9.3 in strict mode.
- Tailwind CSS / PostCSS 4.3.5, semantic CSS tokens in `src/app/globals.css`.
- ESLint 9.39.5 with matching Next config; Playwright 1.66.1 / axe for development QA. The selected Next config currently uses ESLint 9; npm reports its upstream deprecation. No install vulnerabilities were reported.
- Self-hosted Fontsource Lilita One and Barlow Semi Condensed 5.3.1 (SIL Open Font License). Exact flyer font remains unconfirmed. Font/license files live in the installed Fontsource packages; font build needs no Google Fonts connection.
- npm is the sole package manager; `package-lock.json` pins the installed dependency graph.

Server components render the layout/hero/seller/location/footer. Only the mobile menu and catalog interaction are client islands. Native modal dialog plus explicit keyboard wrapping, Escape dismissal, scroll lock, focus restoration and destination focus support the mobile menu. Seller details use native `<details>`.

`src/lib/catalog/model.ts` defines the small read-only catalog model; `mock.ts` provides six fictional items, category helpers and USD formatting from integer cents. Components consume that model, ready for a later adapter. There is no Shopify/IMS mapping or integration. `public/catalog/` illustrations are original neutral placeholders, reproducible with `node scripts/create-sample-art.mjs`; no real card names, art or certification numbers are used.

`src/lib/site-config/index.ts` centralizes confirmed address/event facts and draft copy. Set `site.event.enabled` to `false` to remove both the announcement and event poster. No event year or recurring hours are assumed. All internal links target rendered homepage sections; Google Maps directions is the only outbound user link.

Preview metadata and `X-Robots-Tag` both specify `noindex, nofollow`. There is no production canonical, sitemap, commerce schema, analytics, data collection, cart, checkout, authentication, API endpoint or deployment configuration. Noindex is not access control; keep any future shared preview protected.

## Starter-file recovery

The initial repository contained mismatched filenames and no `docs/` folder. This implementation did not edit the root originals. A concurrent external edit changed binary `AGENTS.md` during the task; that change was left intact. The recovered storefront reference matches the original Git version. Correctly named working copies were added:

| Supplied file | Actual content / working copy |
| --- | --- |
| `PROJECT.md` | `docs/INITIAL_CODEX_PROMPT.md` |
| `SEO.md` | `docs/PROJECT.md` |
| `CONTENT.md` | `docs/BRAND.md` |
| `DECISIONS.md` | `docs/CONTENT.md` |
| `INITIAL_CODEX_PROMPT.md` | `docs/DECISIONS.md` |
| `grand-opening-flyer.webp` | Markdown: `docs/SEO.md` |
| `AGENTS.md` | Binary image: `docs/references/storefront-concept.webp` |
| `HoloMarketLogo.webp` | `docs/references/retro-magazine.webp` |
| `storefront-concept.webp` | `docs/references/grand-opening-flyer.webp` |

The user subsequently supplied the actual logo at `public/brand/HoloMarketLogo (1).webp`; its byte-identical working copy is `public/brand/HoloMarketLogo.webp`. The source has transparent space around the artwork. Layout crops only that clear space; the graphic, colors and proportions are preserved. Neither reference images nor docs are served by the app. Font license notices are retained at `public/fonts/*-OFL.txt`.

## Review before continuing

Review typography/palette, headline, placeholder-art direction, category names, homepage hierarchy and mobile layout. Confirm the exact licensed flyer font, real product/store photography, actual catalog, opening year and launch deadline. Contact details, regular hours, social links, policy text and seller criteria remain unconfirmed and omitted.

See `docs/DECISIONS.md` for implementation decisions and `docs/MILESTONE_1_REVIEW.md` for the review record. Stop here for design approval before inner routes or integrations.
