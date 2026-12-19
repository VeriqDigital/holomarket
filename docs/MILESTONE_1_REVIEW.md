# Milestone 1 — review handoff

Status: historical record of the first implementation. The focused refinement is recorded in [DESIGN_REFINEMENT_REVIEW.md](DESIGN_REFINEMENT_REVIEW.md); readable AGENTS restoration and redundant-file cleanup are documented in [STARTER_PACK_AUDIT.md](STARTER_PACK_AUDIT.md). Those records supersede the asset/path state described below. No release or client design approval implied.

The original logo sits on a charcoal masthead. Lilita One supplies provisional rounded headlines; Barlow Semi Condensed keeps catalog details compact. Mint accents, offset headline shadows, editorial rules, asymmetric cover art and a green event poster interpret the flyer/magazine direction without using either reference as public art. Six original geometric sample illustrations replace unapproved product photography.

Implemented: mobile/desktop section navigation, category discovery, all/sealed/singles/graded local filters and live result counts, typed USD sample catalog, seller information disclosure, opening date/time, confirmed address and Google Maps directions. Event components share one removable flag. All prices, stock states, conditions and grades are fictional and labeled. No data is requested, persisted or sent.

Architecture: Next.js App Router with server components and two client interaction islands. Reusable palette/type/spacing/container/button/focus styles, section headings, logo and product cards. npm lockfile, strict TypeScript, Tailwind 4, lint/typecheck/unit/build/browser scripts. No integration scaffolds, inner commerce routes or API endpoints.

## Validation

- npm dependency installation and clean `npm ci`/audit: succeeded; zero reported vulnerabilities. npm warned that ESLint 9 is upstream deprecated; it remains the compatible installed Next configuration for this milestone.
- Lint: zero warnings/errors.
- Strict typecheck and production build: passed; homepage statically rendered.
- Catalog tests: 3 passed (fixture integrity, category filtering, USD cents).
- Chrome browser QA: 7 checks across 320/375/768/1024/1440px and interactions. No horizontal overflow, broken on-page anchors, missing image loads, page errors or axe A/AA violations found at those widths. Focus wrapping, Escape return, destination focus, filter results, seller disclosure, noindex metadata/header and reduced motion checked. Unbuilt routes/private documentation references return 404.
- Screenshots: `qa/artifacts/home-320.png`, `home-375.png`, `home-768.png`, `home-1024.png`, `home-1440.png`, and `mobile-menu.png`. Desktop/mobile images visually inspected. Generated files are local and excluded from Git.

These are automated checks plus screenshot inspection, not a full manual screen reader audit. Firefox/Safari and real touch hardware are untested. Chrome touch emulation and keyboard behavior are covered.

## Source inspection

Read every supplied document by actual content, visually inspected all three initial reference images plus the subsequently supplied official logo, and recovered intended paths without modifying originals. Root `AGENTS.md` was WebP binary data, not readable agent instructions.

A concurrent external edit later changed root AGENTS.md from 162,300 to 295,271 bytes. The implementation left it intact; the recovered reference matches the original Git bytes. A final clean-install check initially encountered an SWC file lock from the running project dev server; the local preview was restarted to release it and `npm ci` then passed.

Client references inspected on 2026-12-18: [ZardoCards](https://zardocards.com/) for category discovery, [Top Cut Collectibles](https://www.topcutcollectibles.com/) for clear singles/sell entry points, [Card Pop](https://cardpop.com/) for category/location navigation. [Central Collectables](https://www.centralcollectables.cc/) was inaccessible. These influenced broad navigation ideas only; no copy, photography, pricing, inventory or business claims were reused.

## Client review questions

1. Does the green/charcoal/paper palette and rounded editorial typography feel right?
2. Approve the cover hierarchy, category discovery and catalog density on mobile and desktop?
3. Supply the exact licensed flyer font and approved real product/store photography when available.
4. Confirm opening year, event details, actual categories and website deadline.

Stop after this homepage milestone. Remaining mock routes and live integrations await storefront feedback.
