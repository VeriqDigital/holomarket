# Codex task 01 — Initialize Holo Market and design the homepage

Copy the task below into Codex after committing this starter pack at the repository root.

---

You are working on Holo Market, a new custom cards-and-collectibles storefront for Veriq. Deliver one focused implementation PR: initialize a runnable Next.js app (if absent), implement a coherent brand/design system, and build an excellent responsive homepage using local mock data only.

## Read before changing anything

Read root AGENTS.md and all five client documents in docs (PROJECT, BRAND, CONTENT, SEO, DECISIONS). Inspect the current repository and package manager. Open and visually inspect the original logo at public/brand/HoloMarketLogo.webp and each image in docs/references. Inspect the four client-liked sites listed in BRAND if available; use them for high-level navigation/catalog inspiration, not visual cloning, asset copying, or factual content. If inaccessible, proceed from local references and report it.

The original logo and opening flyer control the brand identity. The storefront concept informs content hierarchy only (ignore its alternate logo, shipping promise, hours and product prices). The Retro Japanese magazine is a composition reference, not an asset for the site. Follow the exact brand font if supplied and licensed; otherwise implement a replaceable provisional rounded, heavy display font and readable body face with fallback, record the choice. Never recreate the original logo.

## 1. Foundation

- If greenfield, scaffold compatible stable Next.js App Router, strict TypeScript, Tailwind CSS and ESLint, with a single package manager and committed lockfile. Prefer npm if no prior convention. Do not let scaffolding overwrite AGENTS.md, README.md, docs or public/brand. Use a temporary scaffold and merge files if needed. If code already exists, preserve its architecture and versions rather than reinitializing.
- Suggested layout: src/app (layout/page/global CSS), src/components/layout, src/components/home, src/components/catalog, src/lib/catalog (model and mock fixtures), src/lib/site-config (confirmed/draft copy and event config), public/brand. Adjust to existing repo conventions.
- Server components by default; isolate interactive elements. Avoid adding UI frameworks, motion libraries, database clients or Shopify packages just to scaffold. No external API calls, secrets, fake environment configuration or build-time dependencies that cannot be fetched in the environment.
- Define reusable semantic palette, typography, spacing, border/shadow tokens, responsive max-width/container, button styles, focus rings, image treatment and section-heading components. Keep the color/font choices explicit and easy to swap.
- Set up npm scripts (or equivalents) for dev, lint, typecheck, build and existing tests; use the correct commands for the installed toolchain.

## 2. Homepage design

Create an original editorial storefront with a classic collector magazine feel, not a generic Shopify theme, not an exact copy of the supplied concept or any competitor. The flyer inspires bold rounded outlined headlines, dark offset shadows, green/white/charcoal palette. Use clean editorial rules, distinct section layouts, purposeful whitespace and authentic product-led imagery. Keep it visually cohesive on light and dark areas. Avoid excessive gradients, decorative labels/badges, unneeded carousels, giant generic cards or filler.

Required content and behavior:
1. Optional compact grand-opening announcement with date/time as printed on flyer, not assumed year or ordinary store hours. Section should be easy to deactivate when event passes.
2. Header with official image logo, accessible navigation to rendered sections and mobile menu with visible focus, Escape dismissal and sensible focus management. Do not show dead search/cart/account/social controls.
3. Original cover-story hero: clearly convey Pokémon cards and collectibles, an editorial headline, and dominant “Shop Cards” CTA to the homepage catalog preview; secondary sell anchor if useful. Use a properly licensed or client-approved visual; otherwise original neutral mock product art/placeholder, not magazine or competitor screenshots.
4. Category discovery for proposed sealed products, singles and graded slabs. Make entry points work by filtering local fixtures or linking to present matching sections. Do not link to routes that aren't implemented. Clearly convey preview status.
5. Featured products with typed local data and visible demo catalog label. Use 6–8 diverse fictional sample items if helpful; consistent image ratio, title, category, price (integer cents formatted as USD), condition/grade when relevant, and sample availability. No fake real card names/art, cert numbers, authentic-looking inventory or unapproved discount claims. No checkout or actual SKU fulfillment.
6. Sell-your-cards editorial panel describing planned feature honestly. Link to information only; no data entry, submission endpoints, automated offer or fake success state.
7. Grand opening/store location feature using the actual flyer address and hours for the event only. Do not introduce regular hours, phone/email or social URLs unless confirmed. Provide a functional directions link to the supplied address if appropriate.
8. Footer with brand mark, real links to existing sections and known location. Do not include empty policy links, fake contact details, newsletter or unsupported social proof.

Draft marketing copy and proposed routes are in CONTENT/PROJECT. Use plain text or meaningful buttons for what exists; omit unimplemented controls rather than disguising them as working.

## 3. Data boundary

Keep a modest typed catalog abstraction (e.g. Product type + read-only local fixtures + simple list/filter helpers) separated from presentation. Stable string id/handle, title, category, image/alt, priceCents, currency USD, optional condition/grading metadata and demo availability. Render currency consistently. Do not implement an elaborate repository/domain layer or assume Shopify variant/IMS ID mapping; record these for later discovery. Make replacing fixtures with a real catalog adapter straightforward without rewriting homepage cards. Any interaction is local-only; no PII collected, sent or persisted. No real cart or checkout required.

## 4. Quality

- Use semantic HTML, single H1, useful alt text, keyboard navigation, visible focus, sufficient color contrast (WCAG AA target), accessible menu behavior and reduced-motion preferences.
- Verify layouts at 320/375, 768, 1024 and 1440px where tooling permits. Ensure readable prices and headings, responsive images, no horizontal overflow, menu works by keyboard and touch, no awkward image crop. Use framework image component where practical with intrinsic dimensions and correct sizes. Preserve logo proportions.
- Add descriptive homepage metadata and noindex,nofollow for demo. No live product/offer schema, guessed NAP attributes, sitemap of nonexistent pages, legacy icons or production claims.
- Keep docs and reference screenshots private; don't expose them via public assets. Do not use competitor screenshots or scraped product imagery. No hard-coded secrets.
- Run lint, strict typecheck, tests if present, production build, and check local route/link behavior. If preview tooling exists, capture/inspect desktop and mobile screenshots and report where they are available. Check interaction and accessibility states, including reduced motion. Fix issues introduced by this task. If dependency/network/tooling constraints prevent a check, report the exact failure honestly; do not claim success or bypass security checks.
- Update README with actual installed stack, prerequisites, commands and mock preview limitations. Record provisional design/technical choices and open questions in relevant docs/DECISIONS. Keep reusable AGENTS.md unchanged.

## Explicitly out of scope for this PR

No Shopify integration, API credentials, SDK/client, auth, database, live payments/checkout, actual inventory, IMS integration, automated offers, custom POS, QR generation, real form submissions, analytics tracking, deployment, publishing or DNS. No full shop/product/collection/cart/seller routes yet. Do not add packages or stub endpoints for those features. This is a homepage-first design milestone, not the entire contract.

## Acceptance checklist

- [ ] App installs and starts using documented commands, with no secret required.
- [ ] Homepage feels uniquely Holo Market and follows official logo/flyer identity.
- [ ] Clear hierarchy, useful non-dead nav/category/CTA, responsive and keyboard-friendly.
- [ ] Fictional data and preview-only behavior are clearly identified; no unconfirmed facts or competitor assets.
- [ ] Mock data is centralized; tokens/components reusable for later pages.
- [ ] No live integrations or deployment; preview noindex.
- [ ] Applicable validation run; failures/untested items explicitly reported.
- [ ] Scope-limited diff; docs reflect actual decisions.

## Deliver

Provide concise PR summary: architecture and dependency decisions, design interpretation, implemented interactions and sections, tests/commands and results, responsive screenshots if available, limitations (including font/asset confirmation), and questions for client review. Do not merge, deploy, publish or alter production settings. Stop after this milestone and wait for storefront design feedback before building subsequent routes or integrations.
