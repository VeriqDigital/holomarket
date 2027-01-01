# Milestone 6 — Seller submissions

## Review status

The implementation is on `feature/seller-submissions` against `main`. Online submission defaults to disabled. The local preview accepts fictional drafts, displays the unavailable notice and clears the draft on completion. With missing or invalid configuration the API returns 503. Production hosting, gateway enforcement, provider credentials, verified sender and merchant privacy approval are pending.

## Seller experience

The existing Option C landing page at `/sell` links to both routes. Each flow has a review step with editing, validation and an explicit submit action. The customer can retry a failed send with the same draft and a fresh security check. The submit lock and disabled review controls prevent simultaneous clicks. An accepted send clears the draft and shows a reference. The status refers to acceptance for email delivery. Inbox arrival and merchant review happen separately.

- `/sell/submit` accepts one CSV through a labeled picker or drag and drop. The draft shows the filename and byte count and allows removal or replacement.
- `/sell/manual` supports 1–50 editable entries. Raw copies can share an entry with quantity 1–999 and a condition including Not sure. A graded entry represents one slab and records a company and grade. The name is required. Game is free text. Set, number, year, language, finish, certification and notes are optional where applicable.
- Both flows take first and last name and at least one valid email or phone number. Phone validation accepts 7–15 digits with common formatting. Email accepts ordinary ASCII mailbox addresses. The preferred method is selectable with both contacts. Cash, store credit or no preference is optional. Text fields generally allow 120 characters, grade 40, email 254, phone 40 and notes 1,500 per card or collection.
- The team reviews the details manually and contacts the seller. Offers may vary. The portal explains that an offer, purchase or valuation is never guaranteed and asks sellers to wait for arrangements before sending cards. No account, photos, payments, automatic offers, inventory lookup or acquisition are involved.

## CSV format and safety

The proposed host is Vercel, pending confirmation. Its default function request limit is 4.5 MB. The application accepts a maximum of **3 MiB** (3,145,728 bytes) of CSV. Base64 expands this to 4,194,304 bytes. The JSON envelope, including contact details and verification token, must fit within **4,250,000 bytes**. The Node route checks declared length and counts actual streamed bytes. The gateway must also enforce this cap before buffering. Confirm the chosen platform supports these limits and the request duration before launch. [Vercel function limits](https://vercel.com/docs/functions/limitations)

The browser checks extension and size for feedback. The server checks the single file object, plain basename, case-insensitive .csv extension, canonical base64, decoded length and content. MIME types play no role. UTF-8 with or without a BOM and BOM-marked UTF-16LE or UTF-16BE are supported. Bad encodings, binary controls, common executable and document signatures, malformed quoting, empty content and inconsistent rows are rejected.

Use at least two comma-separated columns. Column names, order and headers are unrestricted. The parser accepts escaped quotes, quoted commas, embedded line breaks and CR, LF or CRLF endings. The limits are 100,000 rows, 512 columns, 32,767 UTF-16 code units per cell and 10 MiB of normalized output. Blank physical lines are skipped. The attachment uses UTF-8 with a BOM, CRLF row boundaries and quoted fields with doubled quotes. Cell text is preserved. The original filename and raw upload are discarded.

Formula-like cells are rejected with an explanation. This includes leading =, +, - or @ after whitespace or invisible formatting, compatibility equivalents and similar prefixes on embedded lines. Leading tabs and line breaks are also rejected. This deliberately rejects some legitimate values, including negative numbers. Export values only and review flagged cells before resubmitting. The parser never strips a prefix or inserts an apostrophe. The merchant should import the file as comma-separated text with double-quote delimiters and text columns to preserve leading zeros and prevent spreadsheet type conversion. The application does not verify the meaning of card data. Real inventory exports and merchant spreadsheet software remain untested.

## Delivery and data handling

The browser holds draft values and File objects in memory. It reads the bytes only on submission. The same-origin POST to `/api/seller` sends JSON with a verification token, contact details, preferences and exactly one collection representation. No seller data enters the URL, cart, analytics or browser storage. Clearing, completion or leaving the page releases application draft state.

The trusted gateway forwards requests to the Node runtime. The application checks origin, gateway proof and IP, limits the request, validates the exact shape and checks Turnstile. The server sends the token and client IP to Cloudflare for verification. Turnstile also loads its challenge script on the enabled review screen. The server sends the validated details to Resend, which delivers to the configured merchant inbox. The customer receives an on-screen reference only.

The server-only configuration wrapper supplies the provider adapter. Resend receives fixed sender, recipient and subject pattern, a server-generated reference and UTC timestamp, contact details, preferences, notes and either a manual card list or a normalized `collection.csv` attachment. Customer email is used only as a validated Reply-To header. Phone-only submissions omit Reply-To. The message includes plain text and escaped HTML. HTTP success with a nonempty provider message ID is required. Provider and verification errors return controlled messages without credentials or customer details. [Resend email API](https://resend.com/docs/api-reference/emails/send-email)

There is no customer database, persistent upload storage or application logging of seller data. The app holds only bounded keyed digests, counters, timestamps and delivery state for abuse control. Provider systems and the merchant inbox may retain messages and attachments. Before launch, obtain merchant approval for an updated privacy notice covering purpose, provider processing, access, retention, deletion requests and contact procedures. Confirm controls for inbox access and forwarding, provider retention, and suppression of body and secret-header logging at the gateway, hosting platform and monitoring tools. The form asks customers to exclude payment, banking and identity information.

## Abuse controls and retry behavior

- The endpoint accepts JSON POST only. It requires an exact HTTPS Origin, same-origin Fetch Metadata, a gateway secret checked in constant time and a valid gateway-supplied IP. It rejects unsupported encodings, unknown fields, mismatched card types, duplicate card IDs, malformed contacts, arbitrary recipients and filled honeypots.
- Turnstile Siteverify must return success for the configured hostname and action `seller_submit`. Tokens are single-use. The widget resets after a failed send. The server allows 10 seconds for body reading, 4 seconds for verification and 8 seconds for Resend. The browser waits up to 25 seconds for the request. [Turnstile validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- The per-process backstop allows five attempts per trusted IP per minute and eight concurrent requests. Both state maps hold at most 4,096 entries. A separate distributed ingress limit is required across instances. The server rejects requests that lack the gateway proof.
- A keyed digest of the submission excludes the security token, UI IDs and original filename. Identical content produces the same reference and provider idempotency key. An in-flight duplicate returns 409. An accepted duplicate on the same instance returns the original reference. A retry on that instance reuses the first timestamp. The provider protects the idempotency key across instances for 24 hours. A cold instance can generate a different timestamp for the same key. If Resend rejects the changed payload, the customer receives a delivery uncertainty message. The merchant should check for the reference before treating an uncertain retry as a new submission. The local receipt cache expires after 24 hours. [Resend idempotency](https://resend.com/changelog/idempotency-keys)

## Configuration and activation

Use the server environment documented in `.env.example`. Set the enable flag last, after approval. The code verifies configuration shape and gateway proof. It cannot independently confirm DNS ownership, gateway rules or privacy approval.

| Variable | Required value |
| --- | --- |
| `SELLER_ENABLED` | Defaults to false. Only exact true enables the configured service. |
| `SELLER_ORIGIN` | Exact HTTPS site origin without a trailing slash or path. |
| `SELLER_FROM` | A single mailbox on the business-controlled verified sending domain. |
| `SELLER_TO` | Approved merchant inbox `holomarketusa@gmail.com`. |
| `RESEND_API_KEY` | Sending-only key restricted to the verified domain. |
| `TURNSTILE_SITE_KEY` | Public widget identifier passed to the browser at runtime. |
| `TURNSTILE_SECRET_KEY` | Private Siteverify credential. |
| `SELLER_GATEWAY_KEY` | Independent random 32-byte secret encoded as 64 lowercase hex characters. |
| `SELLER_DIGEST_KEY` | Separate random 32-byte lowercase hex secret for keyed digests. Preserve across replicas and retries. |

1. Confirm the hosting topology and protected ingress. Configure a distributed rate limit for POST /api/seller across all replicas, initially five attempts per IP per minute with an overall cap appropriate to provider quotas. Apply the body and timeout limits. Strip client-supplied `x-seller-gateway` and `x-seller-client-ip`, inject the secret and trusted client IP, and block direct origin bypass. Verify rejection with forged headers, concurrent requests and alternate deployment URLs. Confirm the host redacts sensitive headers and bodies. No paid service or persistent store has been provisioned. If the existing host cannot provide this protection, keep delivery disabled and seek approval before adding infrastructure.
2. With separate authorization, configure a managed Turnstile widget restricted to the final hostname. Allow its scripts and frames in the site security policy. Verify mobile challenges, expiration, failures and IP forwarding. [Widget configuration](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/)
3. Obtain approval for Resend account setup and DNS changes. Add a business-controlled sending domain or subdomain, publish the provider-supplied SPF and DKIM records, verify status, disable tracking and issue a scoped key. The Gmail inbox is the destination. Confirm the sender, recipient and mailbox access with the merchant. [Resend domain verification](https://resend.com/docs/dashboard/domains/introduction)
4. Obtain privacy approval, review real export formats with the merchant and verify production restrictions. Separately authorize a controlled end-to-end email test before public activation. Confirm inbox arrival, Reply-To, attachment handling and bounce monitoring. Keep preview and checkout protections in place. Set `SELLER_ENABLED=true` only after explicit activation approval. Set it back to false to suspend delivery.

## Verification

Local production build on Node 24.20.0. Lint, strict TypeScript, 68 unit tests and Next.js production build passed. Browser checks used Chrome, Playwright and axe. The 37 mock tests covered the seller preview, homepage, catalog and cart. The 41 synthetic Shopify checks covered catalog, hero and cart regressions. Two isolated seller delivery tests covered mobile drag and drop, phone-only retry, duplicate clicks, keyboard editing and removal, and mixed raw and graded email-only submission. Unit tests exercised file/field limits, malicious inputs, escaping, origin and gateway controls, token rejection, rate limits, concurrency, provider errors and timeouts.

Reviewed seller landing, CSV selection and manual review screenshots at 320, 375, 768, 1024, 1440 and 1920 px. Captures are ignored under `qa/artifacts`. Desktop Chrome emulation and automated accessibility checks leave physical devices, assistive technology, actual Turnstile challenges, distributed enforcement and production email delivery pending. No live email, deployment, DNS or Shopify changes were made.

Reproduce with `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `git diff --check`. For each browser run use a free QA_PORT and a fresh shell. The browser runner forces seller delivery off by default. The isolated seller run uses synthetic credentials, a mocked widget and a Node preload that intercepts outbound provider calls.

| Browser run | Environment | Command |
| --- | --- | --- |
| Mock | `STOREFRONT_DATA_MODE=mock`, `SHOPIFY_CHECKOUT_ENABLED=false` | `npm run test:e2e -- qa/seller.spec.ts qa/alignment.spec.ts qa/homepage.spec.ts qa/storefront.spec.ts` |
| Shopify fixtures | `QA_SHOPIFY_FIXTURES=1` | `npm run test:e2e -- qa/shopify-ux.spec.ts qa/catalog-integration.spec.ts qa/pr8-refinements.spec.ts` |
| Seller fixtures | `QA_SELLER_FIXTURES=1` | `npm run test:e2e -- qa/seller-delivery.spec.ts` |
