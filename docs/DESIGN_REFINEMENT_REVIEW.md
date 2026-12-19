# Homepage design refinement and repository hygiene

Status: focused refinement ready for client review; **not a second feature milestone**. No deployment, merge, new pages or integration work.

Review target: [PR #1 — First draft of site](https://github.com/VeriqDigital/holomarket/pull/1), head `35e5b80c65924166a9f18457d13d4d43d755237f` on `InitialBuild`. The local `InitialBuildB` branch began at that same commit. This pass produces local reviewable changes; it does not post a PR review, push commits, merge or message the client.

## Findings and changes

The first implementation already had useful hierarchy, navigation, local filters, explicit demo data, a working mobile dialog and restrained brand colors. The main visual gap was merchandise identity: celestial/forest study illustrations and general collector copy could suggest an abstract print shop instead of Pokémon cards.

Kept Next.js versions, dependencies, server/client boundaries, model, fixture IDs/handles, local filtering and section order. The official logo image is unchanged. Seller, visit/event and footer layouts remain unchanged.

Refined the hero with explicit Pokémon/binder copy, uppercase rounded type, the flyer’s white outline/dark offset shadow treatment, a bold editorial rule and restrained print dots. Replaced celestial artwork with generic booster display boxes, foil packs, sleeves and slabs carrying “Photo pending.” Category labels and the catalog heading have stronger magazine hierarchy. Catalog sample names now describe the merchandise format; sample prices, grades and availability remain fictional and visibly labeled. These are original placeholders, not unlicensed franchise artwork or actual inventory.

Desktop/mobile screenshots were inspected directly after the browser run. Follow-up polish corrected a joined sentence where the mobile layout hides a line break, increased the placeholder caption size and aligned mobile price rows when sample titles wrap. The narrow 320px catalog keeps its existing single-column fallback.

## Repository cleanup

Restored the complete original readable root `AGENTS.md` byte-for-byte from the supplied ZIP. Verified all five client documents plus the original task, all three references and the canonical official logo. Removed nine proved duplicates/misnamed files and corrected README/current brand guidance. Preserved original document content and subsequent implementation decisions. [STARTER_PACK_AUDIT.md](STARTER_PACK_AUDIT.md) records provenance and comparisons.

Observed Next.js automatically rewriting AGENTS.md on preview startup, then disabled its managed-block writers with `agentRules: false` / `experimental.agentUpgrade: false`. Restored and verified the ZIP bytes again, including after development startup, so the repair persists. This config-only hygiene change preserves installed versions and app behavior.

## Validation

- `npm run lint`: passed, zero warnings/errors.
- `npm run typecheck`: passed, strict TypeScript.
- `npm test`: 3 catalog tests passed.
- `npm run build`: passed; homepage remains statically rendered.
- `npm run test:e2e`: 7 Chrome tests passed across 320, 375, 768, 1024 and 1440px, plus local filters, seller disclosure, link/404 behavior, menu focus/Escape, emulated touch, reduced motion, noindex and axe A/AA checks.
- Actual full-page desktop and mobile screenshots reviewed; refreshed local files are `qa/artifacts/home-1440.png`, `home-375.png`, `home-320.png`, `home-768.png`, `home-1024.png`, and `mobile-menu.png`. Generated screenshots are ignored by Git.
- `git diff --check`: passed. No lockfile/dependency changes or application routes were introduced.

Browser automation and screenshot inspection do not establish full WCAG compliance. Real screen-reader review, Safari/Firefox and physical touch-device testing remain unperformed.

## Client approval still required

1. Approve the stronger uppercase/outlined cover type and editorial treatment; the exact licensed flyer font is still unconfirmed.
2. Supply approved Pokémon product photos and actual catalog details. The present blank artwork areas intentionally show what remains missing; final merchandising cannot be judged from placeholders alone.
3. Confirm category names, opening year, event details and website deadline. Existing unknown contact, policy and regular-hours facts remain omitted.

Shopify, authentication, checkout, IMS, backend services, further mock routes and deployment remain deferred.
