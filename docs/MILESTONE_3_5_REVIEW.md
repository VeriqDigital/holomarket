# Milestone 3.5 — Client Requirements Alignment

Implemented December 21, 2026 against the user-supplied December 20 requirements. Option C retained. No merge, deployment or live integration.

## Implemented changes

- Central business config for hours, temporary business phone, Instagram/TikTok and founder story. Shared business-details component in visit/footer. Address and opening date/time preserved; no inferred year or business email. Updated multi-game hero descriptor without restructuring the homepage.
- Open string game identifiers with display names on the common product model. All 21 original products/IDs/handles retained; three explicitly fictional DBZ fixtures reuse neutral art. Game filtering and search, set filters for Singles/Slabs, five condition choices displayed as NM/LP/MP/HP/DMG, catalog-derived set/grade/game options. Existing search/sort/availability/price/company functionality retained; Sealed has no new category-specific controls. Customer labels are Singles, Slabs, Sealed; /collections/graded remains stable.
- /sell/submit now selects a collection CSV, chooses compensation, collects existing contact fields and reviews metadata/details locally. DeckTradr/Collectr guidance, file removal/replacement, filename/size checks, explicit demo completion and clearing. CSV contents are never read, parsed, imported, validated or priced. No photos in the primary flow. /sell/manual isolates the reusable earlier card-entry prototype pending confirmation.
- Updated PROJECT, CONTENT, BRAND, SEO and DECISIONS with current facts while retaining historical records. No credentials, packages, lockfile, logo, noindex configuration, checkout or backend changes.

## Confirmed client requirements

Monday–Saturday 11 AM–8 PM; Sunday 11 AM–6 PM. Temporary phone 708-793-3107; Instagram holomarketusa, TikTok @holomarketusa. Permanent phone and customer-facing email pending. Founder collecting history begins in 2008 and includes US convention selling; no business founding date is inferred.

Pokémon and Dragon Ball Z currently sold. Naruto, One Piece and Riftbound are future plans only and are absent from available-game controls. Matcha Home is the confirmed branding font; files and web rights pending. Current provisional typography retained. Additional brand/store photography pending.

Local pickup available. International shipping intended, Shopify-managed, with costs varying by order/packaging. Client intends final sale due to fraudulent-return concerns. Shipping configuration and policy review remain pending; no rates, delivery promises, destination lists or binding returns policy published.

Collections usually contain many cards. Preferred intended intake sources: DeckTradr/Collectr CSV exports. Photos not required for primary collection intake. Cash/store credit offered; trades treated as credit. Offers vary with circumstances. Mailed collections require physical verification and quality inspection before payment. No automatic valuations or actual offers implemented.

## Provisional implementation decisions

One nonempty .csv file up to 10 MB is a configurable UI demonstration limit, not client policy. Extension/size checks intentionally avoid MIME restrictions because CSV exports may have inconsistent MIME types. These checks do not authenticate a file or establish CSV format validity. Real examples are required before parsers are designed.

Compensation defaults to No preference and can be changed/reviewed. Reused contact requirements remain first/last/email, optional phone/notes; final production requirements still need approval. All files/contact state is held by the mounted workflow only, discarded on navigation/reload/clear/completion. No object URLs or file-content readers in the CSV flow. Seller storage remains independent from the unchanged persistent demo cart.

Data-driven game options require no source registry; an eventual Shopify adapter supplies game IDs/names. Existing long condition URL values and graded handles stay compatible. Options are scoped to category/game inventory before other filters, preserving useful choices. Catalog remains mock-backed; large-catalog server filtering/pagination is later integration work.

## Integration architecture and unresolved questions

**BLSTR → Shopify → Next.js storefront.** Per client, BLSTR creates products, supplies card images and TCGPlayer-derived market pricing, integrates with Shopify and generates barcode/QR labels. Shopify POS shares online/physical inventory. QR codes should resolve to corresponding online product listings. These are client reports, not independently verified technical contracts. No direct BLSTR API is assumed necessary.

Shopify owns commerce, checkout, authoritative product data and fulfillment. The storefront consumes mapped Shopify products rather than reproducing inventory, pricing, POS or label management. No live calls made in this milestone.

Discovery must resolve:

- Actual Shopify product/variant structure, single-card/condition/grade representation and stable identity mapping.
- BLSTR metafield mappings, image rights and pricing/inventory synchronization behavior, timing and error ownership.
- Headless sales-channel publication and product visibility.
- QR URL format, domain/handle behavior and compatibility/redirects for the custom product routes.
- Shopify-managed homepage and business-content fields, editor ownership and update behavior.
- Seller submission delivery destination, merchant review workflow, privacy/consent, retention, file controls and actual received/error states.
- Real DeckTradr/Collectr exports and manual-prototype need; final intake limits/contact requirements.
- Permanent phone, public email, opening year, licensed Matcha Home assets, storefront photography and final shipping/returns policies.

## Validation

Final validation on December 21, 2026:

| Check | Result |
|---|---|
| npm run lint | Passed, zero warnings/errors |
| npm run typecheck | Passed, generated routes and strict TypeScript |
| npm test | Passed, all 25 unit tests |
| npm run build | Passed, production routes compiled |
| QA_PORT=3100 npm run test:e2e | Passed, all 36 Chrome browser tests (1.6 minutes) |
| git diff --check | Passed |

Browser coverage includes game/category/set/grade behavior; five condition labels; file selection/removal/replacement, extension/empty/oversize rejection; compensation options; contact/review/edit/clear/reload/completion; no seller network transmission or browser storage; existing product routes, search/sort/history, cart persistence/totals and manual-photo lifecycle. No horizontal overflow or tested axe A/AA violations. Homepage/storefront/manual prototype checked at 320/375/768/1024/1440/1920px; primary collection flow checked at 375/768/1440px.

Visually inspected actual phone/tablet/desktop screenshots of the affected home, shop, seller landing and CSV states. Form inspection led to scoped spacing, fieldset and radio alignment refinements. A desktop step-change check exposed a transient low-contrast button background; removing background transitions within the collection workflow fixed it. Initial test selector/punctuation assumptions were corrected against the actual accessible DOM. A focused rerun regenerates CSV captures with scroll reset, avoiding the existing full-page skip-link screenshot artifact while preserving keyboard behavior.

Reviewed tracked and new files for scope, routing/assets and identity residue. PROJECT identifies greenfield work with no known legacy-client identifiers. Source/public/config searches found no inherited scaffold/tracking identifiers or seller transmission/storage code. AGENTS.md, package/lockfile, Next config and public/reference assets remain unchanged. No live integration, merge or deployment.

Browser screenshots are ignored local artifacts under qa/artifacts. Reproduce with npm run build then npm run test:e2e; PowerShell: set $env:QA_PORT = "3100" first if port 3000 is occupied. CSV evidence: collection-{empty,selected,review}-{375,768,1440}.png; existing route/width captures retain their names.

## Known limitations

This is a mock storefront and frontend seller demonstration. No stock reservation, checkout, shipping calculation, CSV parsing, upload, merchant receipt, email, database or payout. Browser checks use installed Chrome emulation and axe; Safari/Firefox, physical devices and manual screen readers remain unverified. Noindex is retained but is not authentication. Mock merchandise must be replaced before production.

## Recommended next steps

1. Obtain real export samples and approved font/media/policy/contact assets.
2. Inspect the actual BLSTR → Shopify product/variant/metafield contract and synchronization in a controlled Shopify environment; verify publication and QR URLs.
3. Map Shopify data into the existing catalog boundary; implement authoritative pagination/filter/cart/checkout separately with explicit authorization and error handling. Replace demo products and migrate/discard the demo cart key.
4. Confirm Shopify content management scope and seller delivery/review service before building integrations. Validate privacy/retention and actual receipt states. Keep preview protections until a separate production release review.
