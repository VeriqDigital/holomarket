# Milestone 3 — Seller Portal Frontend

Implementation for review on `feature/seller-portal`, based on latest `main` after PR #4 (`77f44d2`). Option C remains the approved visual foundation. Milestone 2's storefront, catalog, cart and preview protection are preserved. No merge, push, production deployment or live integration is included.

## Implemented experience and page strategy

`/sell` introduces the proposed seller interface for individual Pokémon cards and collections. Its primary action is **Prepare a demo submission**. Separate raw/graded explanations clarify the different fields; a short proposed process and interface-only FAQ explain what the preview does. No offer, acceptance, payment, turnaround or shipping promise is made.

`/sell/submit` supports four steps:

1. **Add cards:** add raw or graded entries, save, edit or remove them. Matching raw copies can use a quantity; each graded entry represents one slab. Add multiple entries to describe a collection. Saved entries have stable internal UUIDs, used only as local UI identity and never presented as tracking numbers.
2. **Review cards:** inspect all entries, quantities, relevant attributes and temporary photos. Edit returns to the editor and then back to this review. Remove uses a confirmation dialog; deleting the last entry returns to the empty add step.
3. **Contact information:** first/last name and email are proposed required fields; phone and notes are optional. Appropriate autocomplete/input types, error associations and focus management are implemented. Users are explicitly told to enter fictional details. Back/forward navigation preserves state within the current page.
4. **Final review:** displays all cards, images, contact information and edit actions. Card edits return to final review after saving; contact edits return to the contact step. **Complete demo preview** changes local UI only and states: **No submission was received by Holo Market.** It creates no tracking number, offer or merchant notification.

Clear submission requires explicit confirmation and removes saved entries, the current unsaved editor, temporary files, contact information, validation and completion state. Cancellation/Escape preserve the draft and return focus. Reloading or leaving the submission page discards its state. There is intentionally no draft recovery, authentication or background transmission.

Global/header/mobile/footer seller navigation and the existing homepage seller CTA now lead to `/sell`. The homepage's visual composition and store information remain intact. No storefront redesign, new public artwork or dependency was introduced.

## Proposed versus confirmed requirements

Confirmed direction: build a frontend-only seller preview, preserve Option C, keep Shopify and IMS integration deferred, and use Shopify as the planned management interface for **products, images, collections and supported editable storefront content**.

The following are interface proposals and configurable usability limits, **not approved buying standards or production rules**:

- Card/set name, card number and language; optional four-digit release year and notes.
- Raw condition options (including Not sure), optional finish/variant and quantity 1–999.
- PSA, BGS, CGC and Other company options; free-form grade/designation and certification (bounded length, flexible formats). Other allows a company name. Nothing is externally verified.
- Optional front/back JPEG, PNG or WebP files, up to 10 MB each. Up to 50 entries, bounded text fields and 1,500-character notes keep the demonstration manageable.
- First/last name and email required; optional phone and additional notes. No payment, banking, government ID or other sensitive-data fields.
- The submission/review sequence itself. Merchant acceptance, review process and assessment criteria remain unapproved.

Outstanding client decisions include actual accepted cards/conditions/companies, required fields/photos, collection intake, seller consent/privacy/retention, reviewer destination and permissions, pricing/offer rules, payment terms, shipping arrangements and response expectations. These must be confirmed before backend work; no proposed value was promoted to a client fact. Exact licensed typography and approved product/store photography also remain outstanding.

## Architecture and data handling

| Area | Files / role |
|---|---|
| Routes and seller styles | `src/app/sell/`: server-rendered landing/metadata, submission wrapper and scoped CSS |
| Seller model | `src/lib/seller/model.ts`: raw/graded discriminated unions, draft versus numeric raw quantity, contact type, configurable limits and immutable list operations |
| Validation | `src/lib/seller/validation.ts`: pure field/file/contact checks, draft preparation and final readiness |
| State and navigation | `src/components/seller/use-seller-submission.ts`: temporary cards/editor/contact/progress/confirmation state; no catalog or cart dependency |
| Presentation | `submission-workflow`, `card-editor`, `card-summary`, `contact-form`, `form-field` |
| Images | `photo-slot.tsx`: local File references, optional selection/removal, MIME/size feedback and blob-preview lifecycle |
| Confirmation | `confirm-dialog.tsx`: native modal, initial safe focus, Tab wrapping, Escape, scroll lock and focus restoration |
| Tests | `tests/seller.test.ts` and `qa/seller.spec.ts`; existing storefront/cart suites retained |

Only React page state holds the seller draft. No seller data is written to localStorage, sessionStorage, cookies, URLs, logs or an API. The existing cart continues using its separate local storage contract; seller code does not read, mutate or piggyback on it. Saved filenames are displayed locally only. Contact values and photos are never used as route parameters or metadata.

Each rendered photo owns an object URL, created on mount/file change and revoked on replacement or unmount. Changing steps releases current preview URLs while keeping File references in page state, then creates fresh URLs when a review becomes visible. Removing a photo/entry, clearing, or unmounting releases the related previews. No base64 image storage or external upload service is introduced. Corrupt/undecodable images show a local preview error with removal/reselection controls; MIME/size checks alone do not establish genuine file content.

Client validation is a usability aid, **not a production security boundary**. Future receipt/storage needs independent server validation and authorization. Form submission handlers prevent default browser submission; seller form controls do not serialize a payload. A no-JavaScript notice explains that the interactive local preview requires JavaScript.

## Accessibility, responsive behavior and preview SEO

Forms use explicit labels, field hints, required/optional descriptions, associated inline errors and linked error summaries. Invalid saves focus the first affected field. Step changes focus the step heading; saved/removed/cleared entries have polite status announcements. Progress uses numbered text and `aria-current`, not color alone. Native disclosures support the FAQ. Confirmation dialogs are keyboard contained and cancellable; shared focus/reduced-motion styles remain effective.

Seller-only CSS extends the charcoal/forest/mint tokens, rounded flyer-inspired display type and existing button/border/spacing conventions. Mobile forms use one column and a compact entry-count/clear strip. Desktop uses a form/review column and a restrained session summary. Long values wrap and images use contain-fit previews.

Both routes have descriptive preview metadata and retain inherited `noindex,nofollow` and `X-Robots-Tag`. No unsupported FAQ/business/offer schema, sitemap entry, production canonical or indexing change is added. Preview noindex is not access control; hosting protection remains a later deployment concern.

## Validation

Final verification on December 20, 2026, using Windows, the existing Node/npm stack and installed Chrome. Commands used the `npm.cmd` shim because this PowerShell environment blocks `npm.ps1`.

| Check | Result |
|---|---|
| `npm run lint` | Passed, zero warnings/errors |
| `npm run typecheck` | Passed, generated route types and strict TypeScript |
| `npm test` | Passed, all 21 unit tests (8 seller tests plus existing catalog/cart tests) |
| `npm run build` | Passed; both seller routes are statically rendered with a client workflow island |
| `npm run test:e2e` with `QA_PORT=3100` | Passed, all 31 browser tests: 12 seller tests plus 19 existing homepage/storefront/cart tests; final run approximately 1.3 minutes |
| Axe / responsive checks | No A/AA violations or horizontal overflow in the tested seller states at 320/375/768/1024/1440/1920px; invalid forms and confirmation dialog also checked |
| `git diff --check` | Passed |
| Scope audit | Official logo, reference/public assets, AGENTS.md, package/lockfile, Next config, catalog and cart implementation unchanged |

All 48 seller captures were generated. Desktop and phone captures of the landing, empty state, raw/graded editor, card review, contact, final review and completion were opened and visually inspected. Checked hierarchy, field readability, image placement, progressive disclosure, final-review detail wrapping, primary actions and explicit preview labeling. Screenshot capture now scrolls to the top before full-page images, preventing an offscreen fixed skip-link artifact when prior field focus had scrolled the viewport; its keyboard behavior is preserved. Selected-image captions explicitly say “Selected locally.” No unresolved implementation failure was found in the tested scope.

Reviewed the diff and audited repository identity/integration residue. PROJECT identifies a greenfield build without known previous-client identifiers. Competitor names remain only in historical reference documents; seller source contains no fetch/upload endpoint, browser-storage write, tracking or logging code. Existing route/asset/private-reference checks and all cart regressions passed. Next regenerated next-env.d.ts to reference the production route declarations, without a framework/configuration change.

Browser tests exercise raw/graded/mixed drafts; all four steps; edit/save/cancel/remove/back behavior; optional fields and invalid inputs; JPEG/PNG/WebP previews, type/size rejection, replacements/removal and object URL revocation; final local-only confirmation; keyboard dialog behavior; no seller storage writes or submission requests; metadata/noindex; no horizontal overflow and axe checks from 320px through 1920px. Test fixtures use fictional contact data and original canvas-generated demo images confined to QA. No actual seller data is placed in screenshots.

The QA runner now accepts optional `QA_PORT` (default 3000) in both server startup and Playwright base URL. Port 3000 was already occupied, so validation used port 3100 without stopping the existing preview. In PowerShell:

```powershell
$env:QA_PORT = "3100"
npm.cmd run test:e2e
```

## Screenshot evidence

Generated local artifacts are ignored by Git, matching prior milestones. The suite captures each state at 320, 375, 768, 1024, 1440 and 1920px. Reproduce with `npm run build` and `npm run test:e2e` (set `QA_PORT` if needed).

| State | Desktop 1440px | Mobile 375px |
|---|---|---|
| Seller landing | [Desktop](../qa/artifacts/seller-landing-1440.png) | [Mobile](../qa/artifacts/seller-landing-375.png) |
| Empty card list | [Desktop](../qa/artifacts/seller-empty-1440.png) | [Mobile](../qa/artifacts/seller-empty-375.png) |
| Step 1: raw editor + photos | [Desktop](../qa/artifacts/seller-add-1440.png) | [Mobile](../qa/artifacts/seller-add-375.png) |
| Step 1: graded editor | [Desktop](../qa/artifacts/seller-graded-form-1440.png) | [Mobile](../qa/artifacts/seller-graded-form-375.png) |
| Step 2: card review | [Desktop](../qa/artifacts/seller-review-1440.png) | [Mobile](../qa/artifacts/seller-review-375.png) |
| Step 3: contact | [Desktop](../qa/artifacts/seller-contact-1440.png) | [Mobile](../qa/artifacts/seller-contact-375.png) |
| Step 4: final review | [Desktop](../qa/artifacts/seller-final-1440.png) | [Mobile](../qa/artifacts/seller-final-375.png) |
| Explicit demo completion | [Desktop](../qa/artifacts/seller-complete-1440.png) | [Mobile](../qa/artifacts/seller-complete-375.png) |

## Future backend, IMS and content management considerations

1. Confirm actual seller fields, intake limits, buying criteria and consent before defining a production contract. Keep domain validation separate from UI drafts. Replace the local completion action only after a real submission destination is authorized. No placeholder endpoint or hidden network call exists to activate.
2. Determine submission ownership, merchant review permissions, storage/retention, deletion, abuse controls, duplicate handling and real received/error states. Add server validation, bounded uploads, content/type verification, image processing and safe storage access independently of these browser checks. Review whether drafts should be retained at all before adding persistence, especially for contact information or images.
3. Verify IMS vendor, APIs, identifiers, authoritative buy prices and price freshness. Seller-entered names, set/card numbers and certification strings are unverified input, not trusted IMS keys. Automated identification, certification lookup, price/offer calculation and payouts require separate discovery and authorization.
4. Shopify remains the planned management interface for products, images, collections and supported editable storefront content. Confirm which content belongs in Shopify and how it maps to the custom storefront. Seller submission storage and merchant review may require a separate approved service; do not assume Shopify or IMS supplies a seller intake system. No custom content/admin dashboard was built.
5. Preserve preview protection while integrating. Only describe actual receipt after confirmed server success; never treat local validation/completion as merchant acceptance or an offer. Production launch requires policy/content approval, verified integrations and a separate release review.

## Known limitations and review boundary

This is deliberately temporary, local and frontend-only. Reload/navigation discards drafts; there is no recovery, cross-device sync, image upload, merchant receipt, real offer or checkout. Large local images/collections can consume browser memory; the proposed limits are not production resource/security controls. File metadata is checked, not certification or card authenticity. No business acceptance is implied by available fields/options.

Chrome emulation and axe/screenshot checks do not replace manual screen-reader, Safari/Firefox or physical camera/device testing. Approved brand typography, real photography and unresolved business policies still require client decisions.

Stop after Milestone 3 for review. Shopify, IMS and backend integration have not begun. No merge or deployment.
