# Shopify discovery — December 27, 2026

## December 29 update — Milestone 5

The historical two-product/empty-FEATURED observations below are superseded by complete read-only discovery of **766 products**, **42 multivariant products**, **172 sets** and **14 actual `frontpage` members**. The confirmed five-field `unplugged` allowlist remains unchanged. Native Search & Discovery descriptors expose availability, price, product type, set and product-level condition; search additionally exposes language. No native game or variant-option condition facet was observed. Native set search was verified; product-level possible-condition metadata remains unsuitable for variant availability. No slabs/grade fields were found. See [MILESTONE_5_REVIEW.md](MILESTONE_5_REVIEW.md) for counts, samples, native capabilities, cache architecture and limits. Reproduce with `scripts/shopify-catalog-discovery.mjs` and `scripts/shopify-catalog-smoke.mjs` using the existing local server-only environment. No agent changed publication/configuration or merchant data. User-reported BLSTR Headless enablement awaits real-world automatic-publication verification.

Read-only Storefront API probes against `ja9gnx-wq.myshopify.com`, requested and returned version `2026-10`. `.env.local` was confirmed ignored before requests. Credentials, request headers, cart capabilities, customer information and acquisition costs are excluded from this record. No Admin API or BLSTR API calls were made.

## Publication and discovery gate

Initial HTTP 200 responses exposed collections but **zero products**, including null for the supplied Crimson Invasion handle. The user subsequently confirmed HM1 was disabled for that product and manually enabled it while retaining existing channels. A repeat query then returned Crimson Invasion. A later repeat also returned Yanmega. No agent changed publication or settings. The latest product connection has two nodes and `hasNextPage: false`; this measures this token's visibility, not the merchant's total inventory.

| Collection title | Actual handle | Latest observed visible membership |
| --- | --- | --- |
| FEATURED | `frontpage` | Empty |
| Sealed | `sealed` | Crimson Invasion Booster Pack |
| Singles | `singles` | Yanmega ex - 228/182 |

No graded inventory or product with more than one variant is currently visible. Admin counts in the milestone brief are historical observations, not Storefront totals. Remaining products' publication and eligibility are unverified. Do not automatically publish them.

## Verified product samples

| Field | Sealed | Single |
| --- | --- | --- |
| Title | Crimson Invasion Booster Pack | Yanmega ex - 228/182 |
| Handle | `crimson-invasion-booster-pack-sm-crimson-invasion` | `yanmega-ex-228-182-sv10-destined-rivals-228-182` |
| Product ID suffix | `15727333343452` | `15653050810588` |
| Product type | `Sealed Products` | `Card Singles` |
| Vendor | Pokémon | Pokémon |
| Variant ID suffix | `69126062440668` | `68759670882524` |
| Selected options | Title: Default Title | Finish: Holofoil; Card Condition: Near Mint |
| Selling price | USD 25.00 | USD 12.00 |
| Available / quantityAvailable | true / 4 | true / 1 |
| Description | Empty | Nonempty plain-text product description |
| Product and variant image | Same Shopify CDN JPEG, 400 × 450; alt supplied | Same Shopify CDN JPEG, 720 × 1000; alt supplied |
| Collection | sealed | singles |

Prices and quantities are observations at inspection, not stock promises. No compare-at value, cost or market-price inference is used. The sealed description remains explicitly absent. Descriptions are rendered as React text, never injected HTML.

## BLSTR merchandising fields

The user inspected actual definitions and confirmed the `unplugged` namespace. They manually enabled Storefront access for the five allowlisted fields below. Read-only probes verified the following values and references:

| Identifier | Definition type | Sealed value | Single value |
| --- | --- | --- | --- |
| `unplugged.set_name` | single_line_text_field | SM - Crimson Invasion | SV10: Destined Rivals |
| `unplugged.card_game` | metaobject_reference | Resolves to game / pokemon-trading-card-game | Same reference |
| `unplugged.card_number` | single_line_text_field | null | 228/182 |
| `unplugged.language` | single_line_text_field | English | null |
| `unplugged.sealed_product_type` | metaobject_reference | Resolves to sealed_product_type / booster-pack | null |

The resolved game object has fields `logo` (file_reference), `name` (single_line_text_field, Pokémon), and `official_name` (single_line_text_field, Pokémon). The sealed-product-type object has `name` (single_line_text_field, Booster Pack). Production queries select only the verified name fields and type/handle; they do not fetch arbitrary metaobject fields or the logo asset. Null values cannot establish whether a value is unset or access is restricted. Missing references map to absent metadata, never to their raw GID or a guessed label.

Also confirmed by the user: `unplugged.condition` and `unplugged.finish` are list.metaobject_reference definitions linked to variant options. These product-level lists are **not queried or used to determine purchasable choices**. Each variant's `selectedOptions` is authoritative. `unplugged.extended_data` is json and remains private and unqueried. No grade field or graded attributes have been invented.

Earlier exploratory probes of merchandising names in custom/blstr/tcgplayer namespaces returned null. They did not establish actual mappings and were replaced by the confirmed allowlist.

## Reproduce safely

Run locally with Node 22.18+:

```sh
node --env-file=.env.local scripts/shopify-discovery.mjs
node --env-file=.env.local scripts/shopify-discovery.mjs --details
node --env-file=.env.local scripts/shopify-discovery.mjs --details --handle=yanmega-ex-228-182-sv10-destined-rivals-228-182
```

These scripts issue fixed read-only operations, validate the store and handle, and output only public merchandising data and sanitized error codes. Do not archive full responses or credentials in Git. The script's full reference-field inspection is restricted to the two user-approved merchandising reference definitions.

## Remaining manual checks

December 28 user report: both sample products' images, prices, availability and applicable metadata display correctly; live cart additions/quantity updates, Shopify quantity reductions on excess requests, subtotals and disabled checkout were manually verified. The agent's follow-up remains read-only and verified `currentlyNotInStock: false` with `quantityAvailable: 4` for Crimson Invasion. These stock values are observations, not promises. Multi-variant, unknown-stock, backorder rejection and delayed/error retrieval cases are covered by synthetic regression fixtures, not claimed as live discoveries. The latest user instruction removes the earlier overselling path and caps frontend controls at physical stock; see MILESTONE_4_REVIEW.md for current UX and validation.

The merchant should review HM1 publication for additional intended inventory, and FEATURED membership, without assuming all products should be published. No automated change is provided. Repeat discovery after changes. Verify multivariant records when published, null metadata where expected, QR scanning with physical labels, BLSTR sync timing, removal/out-of-stock behavior and cart permissions in a controlled development review. The real QR domain/variant parameters and production checkout URL domain remain unverified. Real-world QR codes and labels were untouched.

API references consulted: [Product](https://shopify.dev/docs/api/storefront/latest/queries/product), [Products and cursor pagination](https://shopify.dev/docs/api/storefront/latest/queries/products), [Collection filters](https://shopify.dev/docs/api/storefront/latest/objects/Collection), [Cart](https://shopify.dev/docs/api/storefront/latest/objects/Cart).
