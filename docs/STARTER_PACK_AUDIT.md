# Verified starter-pack restoration

Source: user-supplied `Holo_Market_Codex_Starter.zip`, inspected on 2026-12-18. ZIP SHA-256: `55867A8089B126CAA415A2FC7BFB45363B07122225D53DCC605A5665B234961D`.

The ZIP contains the genuine complete Veriq Markdown instructions, correctly named project documents, three reference images and the official logo. Its AGENTS instructions were read before the refinement and apply within the user's narrower current task. The historical INITIAL_CODEX_PROMPT is context for milestone 1, not authorization to restart or broaden the project.

## Root instructions

Restored root `AGENTS.md` by copying the ZIP entry's **exact bytes**, not by summarizing or reconstructing it. It is 16,012 bytes, valid UTF-8 Markdown beginning `# Veriq Client Website — Codex Instructions`.

SHA-256: `DAD0D5ABB349DD331AD94C6E695B433405F7C3AFF8B8C6848A7E3A151BD2096D`.

The prior 295,271-byte corrupt binary/text file remains available in the pre-refinement Git history. Its actual image content was already correctly preserved as `docs/references/storefront-concept.webp`, which was verified against the ZIP before replacement.

### Cause of recurring edits

During final preview startup, Next.js 16.5.3 logged that it had generated agent rules and upgrade instructions in AGENTS.md, expanding the restored file to 17,041 bytes. This establishes an automatic writer behind the recurring edits; the earlier “external edit” description was incomplete. Processing the initially misnamed binary as UTF-8 is also consistent with its earlier replacement-character corruption.

Verified the installed framework's type definitions/schema and documented behavior, then set `agentRules: false` and `experimental.agentUpgrade: false` in `next.config.ts`. Restored the exact ZIP bytes again and checked startup preservation. These options control managed instruction/reminder writes; no framework/dependency upgrade or application architecture change was made. Sources: installed `node_modules/next/dist/server/config-shared.d.ts` and [Next.js agent upgrade documentation](https://github.com/vercel/next.js/blob/canary/docs/01-app/03-api-reference/05-config/01-next-config-js/agentUpgrade.mdx).

## Canonical copies verified before removal

| Canonical path | Comparison against original ZIP before this pass's documentation updates |
| --- | --- |
| `docs/PROJECT.md` | Original content retained; only two milestone status rows updated by first implementation |
| `docs/BRAND.md` | Original content retained; first implementation added one status paragraph |
| `docs/CONTENT.md` | Byte-identical, 8,364 bytes |
| `docs/SEO.md` | Byte-identical, 6,959 bytes |
| `docs/DECISIONS.md` | Original entries retained; first implementation added status and decision entries |
| `docs/INITIAL_CODEX_PROMPT.md` | Byte-identical, 9,517 bytes |
| `docs/references/grand-opening-flyer.webp` | Byte-identical, 96,434 bytes |
| `docs/references/retro-magazine.webp` | Byte-identical, 39,804 bytes |
| `docs/references/storefront-concept.webp` | Byte-identical, 162,300 bytes |
| `public/brand/HoloMarketLogo.webp` | Byte-identical, 107,058 bytes |

For the three intentionally extended Markdown files, the differences were reviewed against original ZIP text, not inferred from their names. This pass preserves that history and adds current decisions. No client facts or original policy instructions were shortened or discarded.

## Redundant/misnamed files removed

Each of these nine files was byte-identical to the corresponding original ZIP entry before removal. Their canonical copies above were verified first.

| Removed path | Actual content preserved at |
| --- | --- |
| Root `PROJECT.md` | `docs/INITIAL_CODEX_PROMPT.md` |
| Root `SEO.md` | `docs/PROJECT.md` |
| Root `CONTENT.md` | `docs/BRAND.md` |
| Root `DECISIONS.md` | `docs/CONTENT.md` |
| Root `INITIAL_CODEX_PROMPT.md` | `docs/DECISIONS.md` |
| Root `grand-opening-flyer.webp` (actually Markdown) | `docs/SEO.md` |
| Root `HoloMarketLogo.webp` (actually magazine) | `docs/references/retro-magazine.webp` |
| Root `storefront-concept.webp` (actually flyer) | `docs/references/grand-opening-flyer.webp` |
| `public/brand/HoloMarketLogo (1).webp` | `public/brand/HoloMarketLogo.webp` |

No recursive directory deletion was needed. The original ZIP and Git history were not modified. Reference images remain outside `public/`; browser QA verifies private docs/reference URLs are not served.

## Asset rights and remaining gaps

Inspected every supplied image in the repository and ZIP. The official logo is approved brand material. The flyer establishes event facts and typography direction; the storefront and automotive magazine are references only. There are **no approved product photographs** in either source. Do not crop product/card art out of the storefront screenshot, scrape competitors, or treat the screenshot's products, prices or claims as actual inventory.

The revised public catalog images remain original generic placeholders, labeled “Photo pending” and “Sample only.” They illustrate merchandise formats, not actual Pokémon products. Real client-approved Pokémon booster-box/pack, single-card and slab photography and catalog details are still required.
