# Alternative Design C — client-inspired storefront

**Update December 20, 2026:** Dominick selected Option C as the canonical foundation; design exploration is complete. Individual visual details remain open to refinement. Milestone 2 extends this direction on feature/storefront from updated main; see MILESTONE_2_REVIEW.md. Product photography and exact licensed typography remain outstanding. Shopify/IMS/live transactions remain deferred.

Historical exploration record follows unchanged. At the time of exploration, status: third homepage direction for comparison, **not an approved replacement for A or B**. Work is isolated to `InitialBuildC`, created from `InitialBuildB` at `6c354bf03c43f68e493f1e6cf897710a5f838dc5`. The `InitialBuild` and `InitialBuildB` refs/content are preserved.

The user's Design C brief overrides earlier visual-direction proposals on this branch. The supplied storefront concept now leads the layout, merchandising, density and atmosphere. The official logo remains authoritative for identity; the flyer supplies rounded display type and green/white/charcoal character. The automotive magazine is secondary editorial inspiration.

## Composition

- Deep charcoal/forest-green storefront throughout, with thin green panel borders, restrained gradients/light, diagonal graphics and a wider 1,440px maximum container. At a 1,440px viewport, content spans 1,376px; there are no large white content sections.
- Traditional logo/navigation header and compact opening announcement. A working catalog link occupies the utility area; there are no dead search/cart/account controls or unsupported shipping promises.
- Static featured-format hero: sealed booster boxes on the left, prominent merchandise-format illustration on the right, layered diagonal green background and one dominant Shop Cards anchor. No carousel, invented real product/set or stock claim.
- Three horizontal category panels with imagery and working local filters: sealed products, singles and graded slabs. Panels stack on phones.
- Conventional bordered retail panels, four columns at desktop widths, three on tablet, two on phones and one at 320px. Six original fixtures and the existing typed catalog boundary remain unchanged.
- Product “View sample” disclosures reveal honest local preview information. They do not add a cart, submit data, open a new page or imply purchases are possible. The filter toolbar and “View all samples” reset work locally.
- A compact horizontal seller feature has a clearly planned submission illustration and a real information disclosure. No upload input, endpoint, contact collection or fake offer state.
- Compact address/opening information and a factual brand introduction/footer. The flyer date/time has no inferred year; recurring hours, policies, contact/social details and newsletter remain omitted.

## Identity and assets

The official `public/brand/HoloMarketLogo.webp` bytes, proportions, transparency and colors are unchanged. Existing self-hosted Lilita One and Barlow Semi Condensed remain provisional, licensed font choices; the exact flyer family still requires confirmation. The italic alternative logo/type from the concept is not used.

Repository inspection found only the official logo, reference images, licenses and original merchandise-format placeholder SVGs. No approved product photography is available. These placeholders remain explicitly labeled; nothing was extracted from the concept or scraped from competitor sites. **Final visual evaluation depends on client-approved Pokémon booster-box/pack, single-card and graded-slab photography.** Actual catalog, prices, availability and condition/grade details also require approval before production.

Reference shopping UX was previously inspected on A/B using ZardoCards, Top Cut Collectibles and Card Pop; Central Collectables was inaccessible. C uses only broad navigation/category ideas and the local storefront reference, with no external imagery or business claims copied.

## Technical boundaries

Preserved Next.js App Router, package versions/lockfile, server components/client islands, catalog model/fixtures, menu focus/Escape behavior, section anchors, noindex metadata/headers, restored root AGENTS.md and verified starter hygiene. Presentation components/CSS were recomposed rather than adding a theme override to B. No additional application route, integration, database, authentication, checkout, upload backend, QR code, deployment or merge.

## Validation and screenshots

Commands: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.

Results: lint passed with zero warnings/errors; strict typecheck passed; all three catalog unit tests passed; production build passed with the homepage statically rendered; all eight Chrome browser tests passed. `git diff --check` passed. The official logo, reference assets, package/lockfile, catalog model/fixtures, restored root instructions and existing Next config match B. A/B branch refs were verified unchanged.

The browser suite covers 320, 375, 768, 1024, 1440 and 1920px, including exact container width/column counts, local filters/reset, product/seller disclosures, private path 404s, menu focus/Escape and emulated touch, reduced motion, noindex and automated axe A/AA checks. Actual desktop/mobile screenshots are visually inspected for width, density, navigation, contrast and clipping.

Screenshot review caught the inherited Tailwind container maximum still capping the initial 1440px render at 1280px. An explicit maximum now produces the intended 1376px content width at that viewport, protected by a browser assertion. Desktop product spacing was tightened after visual review. No horizontal overflow or automated A/AA violations were found at the tested widths. The final 1440/1920px desktop, 375px mobile and narrow/tablet captures were inspected directly.

Local generated screenshots: `qa/artifacts/design-c-desktop-1440.png`, `design-c-desktop-1920.png`, `design-c-mobile-375.png`, and `design-c-mobile-320.png`. These are review artifacts, ignored by Git. Automated checks and screenshot inspection do not replace manual screen-reader, Safari/Firefox or physical-device testing.

## Review questions

1. Does the dark retail composition now match the client's original storefront vision more closely than A/B?
2. Approve the four-column density, rounded flyer-style headings and restrained diagonal lighting?
3. Supply approved Pokémon product photos for the hero, category panels and cards; confirm real taxonomy/catalog and the exact licensed flyer font.
4. Confirm the opening year and event details before any release.

Stop at the homepage comparison. This branch does not select a winning direction or authorize production work.
