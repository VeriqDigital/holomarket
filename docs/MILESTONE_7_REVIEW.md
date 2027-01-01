# Milestone 7 — Shopify homepage content

## Review status

The implementation on `feature/shopify-homepage-content` starts from main at `c4b5490`. In Shopify mode, one optional metaobject controls the hero and three category images. The homepage reads FEATURED separately. The merchant can change the hero without adding, removing or moving products in the collection.

The integration has been verified with synthetic Storefront responses. The definition, entry, permissions and actual merchant artwork still require manual verification. No live Shopify data or settings were changed. Checkout and seller delivery remain disabled. The existing Next.js project, Shopify store and Storefront API credentials are sufficient. The change adds no recurring infrastructure cost.

## Shopify Admin setup

These are manual instructions for the merchant or an authorized store administrator. The storefront only reads the entry.

### 1. Define the content

1. Open **Content → Metaobjects → Add definition**. Use **Homepage content** as the name. Before saving, verify the type identifier is exactly `homepage_content` with an underscore. Use a store-owned custom definition.
2. Add the nine fields below. Use the labels shown and check the generated keys before saving. Leave them optional for partial updates. For image fields select **File → Image** with one file, never a list. For the destination use **Single line text** so the merchant can enter a relative path.
3. Select **Hero headline** as the display name and optionally **Hero image** as the thumbnail. Enable **Storefronts API access** so the definition is readable on the Storefront API. Use active/draft status if available. Leave standalone web page publishing off. Save the definition. [Shopify definition instructions](https://help.shopify.com/en/manual/custom-data/metaobjects/building-a-metaobject) · [Shopify field types](https://shopify.dev/docs/apps/build/metafields/list-of-data-types)

| Admin label | Field key | Shopify type | Storefront behavior |
| --- | --- | --- | --- |
| Hero eyebrow | `hero_eyebrow` | `single_line_text_field` | Up to 48 characters above the heading |
| Hero headline | `hero_headline` | `single_line_text_field` | Up to 80 characters. The last word of a multiword headline uses mint. |
| Hero description | `hero_description` | `multi_line_text_field` | Up to 300 characters, with line breaks |
| Hero CTA label | `hero_cta_label` | `single_line_text_field` | Up to 32 characters |
| Hero CTA destination | `hero_cta_destination` | `single_line_text_field` | A supported storefront path, up to 264 characters |
| Hero image | `hero_image` | `file_reference` | One image independent of FEATURED |
| Singles image | `singles_image` | `file_reference` | Singles tile |
| Slabs image | `slabs_image` | `file_reference` | Slabs tile, linked to `/collections/graded` |
| Sealed image | `sealed_image` | `file_reference` | Sealed tile |

### 2. Check Storefront permissions

In **Sales channels → Headless**, select the existing storefront. Under **Manage API access → Storefront API → Manage**, inspect the permissions card. Confirm `unauthenticated_read_metaobjects` for the entry and `unauthenticated_read_product_listings` for image references and catalog reads. If a permission is missing, the authorized administrator can edit the card and save after reviewing the impact. Shopify shares these permissions across the channel's storefronts. Preserve all existing permissions. No Admin API scope, new token or product publication change is required for this lookup. [Headless permissions](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/manage-headless-channels) · [Metaobject query](https://shopify.dev/docs/api/storefront/2026-10/queries/metaobject) · [MediaImage](https://shopify.dev/docs/api/storefront/2026-10/objects/MediaImage)

### 3. Create and edit the entry

1. Open **Content → Metaobjects → Homepage content → Add entry**. Fill the fields with approved copy and images. In Shopify Files, give the hero image descriptive alt text. It also appears as the visible caption. Category images are decorative because each tile already has an accessible name.
2. Use the pencil beside **Handle** to set the entry handle to `homepage`. Set the entry to **Active** and save. The site looks up that single type and handle directly. A product or collection metafield connection is unnecessary. [Creating and editing entries](https://help.shopify.com/en/manual/custom-data/metaobjects/creating-entries)
3. For future edits, open the same entry, replace the relevant values and save. Leave its handle intact. To restore one default, clear that field. To restore the whole default layout, set the entry to Draft where available. Allow for cache expiry and reload the homepage in Shopify mode. Check the CTA and each tile on a phone and desktop. For image replacements, select a new file URL to avoid stale image caches.
4. Manage featured merchandise through the existing **FEATURED** collection, handle `frontpage`. Shopify's collection order determines the grid. Hero and tile edits belong in the metaobject.

### Supported CTA destinations

Enter the label and destination together. Use `/shop`, `/collections/singles`, `/collections/graded`, `/collections/sealed`, `/sell`, `/sell/submit`, `/sell/manual` or `/products/<handle>` with a lowercase Shopify product handle. The homepage anchors `#catalog`, `#sell`, `#visit` also work with an optional leading slash. Confirm product targets exist and are published before saving. The storefront checks the path format locally. It does not make a second lookup for product existence.

External URLs, protocol-relative links, queries, encoded paths, arbitrary fragments, admin, API, cart and checkout targets are rejected. If either CTA field is missing or invalid, both revert to **Shop Cards** linking to `/shop`.

## Rendering and fallbacks

- In Shopify mode, the server starts the homepage lookup and `catalog.featured()` in parallel. A failed or inaccessible metaobject leaves the product grid available. A failed collection read leaves the hero and category tiles available and shows the existing featured-products error. The grid keeps Shopify's returned order, prices, availability and images. The existing first-page limit is 24 products. An empty collection retains the existing empty state.
- The query reads only the nine named fields from Storefront API `2026-10`. The mapper validates the type, entry handle and field types. Only mapped values reach the browser. Text is rendered by React as plain text. Empty, oversized, markup-like and invalid control-character values fall back independently. The existing eyebrow, headline and description remain the defaults.
- Each image must resolve from a single `file_reference` to a `MediaImage` with a valid HTTPS `cdn.shopify.com` URL. JPEG, PNG, WebP and AVIF filenames are supported. Use approved, reasonably sized images. The hero retains a responsive contained stage, original proportions, no rotation or cropping, and an in-flow caption when alt text is available. Tile photos fit the existing image boxes. The Slabs image maps to the existing `graded` route.
- Missing, invalid and failed image downloads use the local illustrated booster box for the hero and the existing illustrations for each tile. The hero fallback is labeled as an illustration and never selects a FEATURED product. Mock mode keeps its original art, copy, sample filtering and local cart. It makes no homepage Storefront request.

## Cache and operational limits

The server-only Shopify integration uses a single-entry, per-process cache for the mapped homepage. Concurrent reads share one request. Successful reads, including a missing entry, last 60 seconds. The next request after expiry refreshes from Shopify with `no-store`. A failed refresh clears expired content and applies the existing five-second retry delay. The server returns defaults during the failure. The transport retains its bounded read retries and timeouts. A slow provider can delay rendering while those attempts finish.

Different instances refresh separately. Browser navigation caches and image optimization may affect when edits appear. No webhook or manual cache purge is required. FEATURED retains the existing 60-second Next.js revalidation behavior. Merchants should verify edits in a fresh page load after the cache interval.

Keep `STOREFRONT_DATA_MODE=shopify` for the Shopify preview, `SHOPIFY_CHECKOUT_ENABLED=false` and `SELLER_ENABLED=false`. The existing server-only token remains private. The launch robots metadata and response header continue to use `noindex, nofollow`.

## Verification

- Lint, strict TypeScript, 83 unit tests, production build and whitespace checks passed. Unit coverage includes expected query fields, full and partial entries, missing and wrong handles, unsafe CTA paths, invalid images, field types, cache expiry and error recovery.
- Chrome and Playwright passed 37 mock storefront, cart and seller checks, 41 synthetic Shopify catalog, cart and responsive hero checks, nine complete homepage checks and five isolated fallback scenarios. The latter covered missing, partial, malformed, metaobject error and FEATURED error responses. Image download failures, keyboard navigation, product order, displayed prices, stock and product photos were checked. The synthetic homepage HTML and browser JavaScript contained no private token or Storefront query. Static bundle scans found no Shopify private credential identifiers.
- Reviewed full homepage screenshots at 320, 375, 768, 1024, 1440 and 1920 px. Captures are local and ignored under `qa/artifacts/home-merchant-{width}.png` and `qa/artifacts/home-{width}.png`. The synthetic image fixtures use existing illustrations. Additional portrait and landscape checks exercise containment and caption geometry. Actual merchant content, production visibility and permissions remain unverified.

### Reproduce locally

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `git diff --check`. Use a free QA port and a fresh shell for each mode.

- Mock mode with `STOREFRONT_DATA_MODE=mock` and checkout disabled. Run `npm run test:e2e -- qa/homepage.spec.ts qa/storefront.spec.ts qa/seller.spec.ts qa/alignment.spec.ts`.
- With `QA_SHOPIFY_FIXTURES=1` and `QA_HOMEPAGE_CONTENT=complete`, run `npm run test:e2e -- qa/homepage-content.spec.ts qa/pr8-refinements.spec.ts qa/catalog-integration.spec.ts qa/shopify-ux.spec.ts`.
- Repeat `npm run test:e2e -- qa/homepage-content.spec.ts -g missing,` with the same fixture flag and `QA_HOMEPAGE_CONTENT` set to each of `partial`, `missing`, `malformed`, `error` and `featured-error`. The failure fixture isolates the collection's fetch cache from earlier successful reads. The runner disables seller delivery and uses synthetic credentials. Live Shopify smoke tests are separate and were not run.
