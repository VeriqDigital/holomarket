# SEO Plan — Holo Market

## Milestone 6 seller routes

The seller landing, collection CSV and manual card pages have distinct titles and descriptions. All retain preview indexing protections. Seller details travel in the POST body only. The API returns uncached JSON and inherits the site-wide robots header.

## Milestone 5 catalog state — December 29, 2026

Shop, search and category routes share complete catalog filtering with URL-preserved selections and opaque previous/next cursors. Filter edits/removal reset pagination; invalid/stale cursors retain a first-page recovery link. Counts describe the complete matching loaded snapshot. Product canonical routes and launch noindex/nofollow remain unchanged; no production canonical, sitemap or structured data added. Results-level loading preserves existing invalid-route 404 responses. See MILESTONE_5_REVIEW.md for current architecture; Milestone 4's current-page filter limitations below are historical.

## Milestone 4 preview routing — December 27, 2026

Shopify products use /products/[actual-handle]; /shop/[handle] redirects in Shopify mode while mock routes remain compatible. A numeric variant parameter selects the matching Shopify variant. Live catalog/cart metadata describes Shopify merchandise without demo-fiction claims. Existing noindex/nofollow metadata and response headers remain. Production canonical origin, sitemap/schema, social imagery and indexing still require a separate launch review. No canonical host is inferred from the Shopify API endpoint. See MILESTONE_4_REVIEW.md for filtering/pagination limitations and validation.

## Milestone 3.5 current facts and preview boundary

Confirmed NAP additions: temporary phone 708-793-3107; Monday–Saturday 11 AM–8 PM, Sunday 11 AM–6 PM; Instagram holomarketusa and TikTok @holomarketusa (full URLs in CONTENT). Permanent phone, public email, opening year and GBP remain unresolved. Current games are Pokémon and Dragon Ball Z. Use Singles, Slabs, Sealed; /collections/graded stays compatible. These facts supersede conflicting unknowns below.

/sell/submit now describes collection CSV selection; /sell/manual is a secondary local prototype. All existing noindex/nofollow metadata and response protections remain. No new schema, sitemap, canonical origin or production indexing. Game/set/grade filters use GET catalog state; seller data never enters URLs or metadata. Shipping/return policies await final Shopify configuration and review.


Current focus: design preview, not search-engine acquisition. Launch SEO is planned; keyword themes are hypotheses, not verified search-volume research.

## 1. SEO Objective

Support branded/local collectible-store discovery and eventually product discovery and shopping conversions. Focus on Lisle, Illinois; nearby markets and delivery scope [CONFIRM]. Primary conversion: browse actual products and eventually checkout; secondary sell-card inquiries and store visits.

## 2. Business / NAP Data

- Name: Holo Market
- Address: 5401 Patton Dr, Suite 106, Lisle, IL 60532, USA (flyer)
- Canonical intended production origin: https://holomarket.co
- Phone/email, regular hours, Google Business Profile URL and verified profile category: [CONFIRM]
- Descriptive category: cards and collectibles shop; exact GBP taxonomy [CONFIRM].

## 3. Search Themes

Candidate themes: Holo Market Lisle, Pokémon card shop Lisle IL, trading card store Lisle, Pokémon cards near me, collectible cards, buy Pokémon cards, sell Pokémon cards (once intake is live), singles/graded/sealed cards where actual inventory supports them. Avoid unverified locations, unsupported TCGs, grading service, investment claims and fake shipping coverage.

## 4. Page Map

Proposed titles/descriptions; must reflect actual page functionality when launched.

| Page | Route | Intent | H1 direction | Title direction | Description direction |
|---|---|---|---|---|---|
| Home | / | Brand and local discovery | Collector-focused headline | Holo Market — Cards & Collectibles in Lisle, IL | Explore Holo Market, a Pokémon cards and collectibles shop in Lisle, Illinois. |
| Shop | /shop | Product browse | Shop cards & collectibles | Shop Cards & Collectibles | Browse real available inventory and categories |
| Product | /shop/[handle] | Specific product | Actual title | Actual product title + Holo Market | Verified set, condition/grade and availability |
| Collection | /collections/[handle] | Category | Actual collection name | Actual category + Holo Market | Describe real catalog |
| Sell | /sell | Selling | Sell your cards | Sell Your Cards | Explain actual intake and assessment |
| Submit | /sell/submit | Intake | Submit a card | Submit Cards | Actual form purpose; consider noindex |
| Cart | /cart | Transaction | Your cart | Cart | Noindex |
| About | /about | Brand | About Holo Market | About Holo Market | Approved story |
| Contact | /contact | Location | Visit Holo Market | Visit Holo Market in Lisle, IL | Verified address, contact and hours |

Milestone 2 implements descriptive demo titles and descriptions for /shop, all three /collections/[handle] routes, /shop/[handle] and /cart. All inherit noindex,nofollow metadata and X-Robots-Tag protection. Unknown collection/product handles return not-found pages. Do not emit sitemap URLs or Product/Offer structured data for fictional merchandise. Production canonicals, metadataBase, approved social imagery and indexing remain deferred.

## 5. Catalog / Service Landing Pages

Unique collection content only when real taxonomy supports it. Product pages need actual title, image, identifiers, price/currency, inventory and condition/grade (where applicable), and genuine description. No near-duplicate pages for every keyword or fabricated inventory. Sell page should contain verified intake, acceptance criteria and contact/callback expectations.

## 6. Location Strategy

One real Lisle shop address, not multiple storefronts. No doorway city pages. Confirm geographic scope of online delivery and local pickup before claiming it. Use consistent address whenever visible or included in future schema.

## 7. Metadata Rules

Unique descriptive title and meta descriptions; avoid keyword stuffing. Homepage draft title per page map. Preview should use noindex,nofollow via framework metadata and preferably access controls or protected previews; robots disallow alone is not a reliable noindex mechanism. Do not create public sitemap or point previews at unverified URLs. Production canonical and metadataBase configured only when production deployment is approved; align with https://holomarket.co. OG/social image [CONFIRM]; use approved original branding only; no magazine/flyer screenshot or invented event imagery. Twitter/X card format proposed summary_large_image once approved. No misleading metadata suggesting real sales in demo mode.

## 8. On-Page SEO

One H1, semantic section headings, readable actual text, descriptive internal links, useful alt text, adequate contrast, server-rendered important content. Avoid thin category pages, hidden keywords and fake reviews.

## 9. Structured Data

First PR: omit commerce/local schema until facts and release status are confirmed. At launch consider Organization/WebSite and Store (or appropriate LocalBusiness subtype) with name, canonical URL, approved logo, verified address; omit missing telephone, hours, geo, sameAs. Actual Product/Offer only after real catalog and availability/prices are synchronized; BreadcrumbList where visible navigation supports it. FAQ markup only if visible, eligible and accurate; do not use ratings or review schema without qualifying actual data. No Event year inferred in structured data; confirm date and time zone first.

## 10. Technical SEO

- [ ] Preview has noindex and no fake product indexation.
- [ ] Production indexing is intentionally enabled only after approval.
- [ ] Canonicals use approved origin and valid routes; page-level duplicates addressed.
- [ ] Production sitemap lists only real, canonical indexable pages.
- [ ] Intentional robots behavior; no private paths/data exposed.
- [ ] Handle not-found routes, redirects, pagination/filter URLs without crawl traps.
- [ ] Images optimized and appropriate sizes/alt; stable layouts; mobile usability.
- [ ] Check metadata, rendering, performance and correct heading hierarchy.
- [ ] Verify no old Next scaffold or previous client metadata remains.

## 11. Google Business Profile Support

Existence, ownership, access, category and link [CONFIRM]. If authorized, verify consistency between website and GBP; do not imply profile edits were performed. Hours and photos must be real and approved.

## 12. Analytics / Search Tools

Analytics provider, consent requirements, property ID and Search Console access [CONFIRM]. Deferred; no analytics scripts in first PR. Potential events after approval: product view, search/filter, add_to_cart, begin_checkout, purchase (deduplicated), seller form start/submission, directions click. Never log PII or payment data.

## 13. SEO Content Gaps

Approved local contact/hours, actual inventory and product photography, accurate collection taxonomy, policies, public profiles, exact event year, social image, canonicals/hosting setup.

## 14. Pre-Launch SEO Audit

- [ ] Approved domain, metadata and share previews
- [ ] Correct indexing, sitemap/robots and URL behavior
- [ ] Verified data in schema; no demo fixtures, false claims or legacy metadata
- [ ] Product pages useful and crawlable; cart/private paths excluded
- [ ] Verified internal links, images and accessible mobile layouts
- [ ] Contact/location consistent; event current; no fake markets
- [ ] Search Console/analytics if authorized; client launch sign-off

## Milestone 2 → production SEO requirements

Option C was selected December 20, 2026; exploration is complete. Preview browsing state uses GET search parameters for shared links and browser history. No sitemap or commerce schema is generated. Noindex is not access control; hosting-level preview protection requires deployment configuration and remains outside this milestone.

After Shopify integration, replace every fictional fixture/price/availability with authoritative product and variant data; add unique descriptions and approved photography. Confirm canonical origin, collection taxonomy and filtered URL canonical/noindex strategy; decide pagination before a large catalog. Add verified Product/Offer and breadcrumb data only against real synchronized inventory. Confirm social images, policies/NAP, indexing and sitemap/robots behavior in production review. Cart stays noindex; never enable preview indexing as part of adapter work.

## Milestone 3 seller preview

/sell and /sell/submit have descriptive preview titles and descriptions and inherit noindex,nofollow metadata and X-Robots-Tag headers. No seller/FAQ/offer schema, sitemap entry, production canonical or unsupported policy claim is added. Submitted field values do not enter URLs or metadata. Any later live seller intake page remains gated on confirmed business copy, privacy/consent and integration behavior; determine indexing separately at production review. Shopify remains the planned interface for product/media/collection management and supported editable storefront content.
