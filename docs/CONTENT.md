# Approved Client Content — Holo Market

## Milestone 7 homepage

The merchant can edit the hero eyebrow, headline, supporting description, CTA pair and four images in Shopify. Use approved photography and descriptive hero image alt text. The tile names and destinations remain Sealed, Singles and Slabs. The mock storefront uses its existing samples. See [Milestone 7 review](MILESTONE_7_REVIEW.md) for the exact field keys and fallback rules.

## Milestone 6 seller requirements

The merchant reviews collections and individual cards and contacts sellers about possible cash or store credit offers. Offers vary. Submission guarantees no offer, purchase or valuation. Wait for confirmation before sending cards. Accounts and photos are unnecessary. Collect a name, email or phone, optional preferences and notes. The approved internal recipient is `holomarketusa@gmail.com`. Public display of this address remains pending. See [Milestone 6 review](MILESTONE_6_REVIEW.md) for activation and privacy decisions.

## Milestone 5 catalog observation — December 29, 2026

Read-only Storefront discovery now exposes 766 products: 633 singles, 133 sealed, 42 multivariant products and 14 actual `frontpage` featured products. These are dated observations, not permanent marketing claims. Public game references return Pokémon and Pokémon Japan; all 172 set choices and condition choices come from actual mapped data, with condition limited to purchasable variants. No published slabs or verified grade mapping were found. Existing merchant product media is used; two absent images retain placeholders. See MILESTONE_5_REVIEW.md. This supersedes the earlier two-product/empty-featured observation below; no business facts or buying policies changed.

## Milestone 4 product source — December 27, 2026

Shopify mode uses actual Storefront products, variant selling prices, images and availability; these are not permanent copy facts. Read-only discovery verified Crimson Invasion Booster Pack and Yanmega ex - 228/182. See SHOPIFY_DISCOVERY.md for observations. Missing descriptions and merchandising values remain absent. Public unplugged fields are allowlisted; condition/finish come from purchasable variant selectedOptions. Extended data stays private and unqueried. Mock mode retains explicit fictional labels. Checkout remains disabled. Previous milestone descriptions below are historical where they conflict.

## Current confirmed requirements — December 20, 2026

This section supersedes conflicting earlier unknowns and preview directions below; those remain historical.

- Monday–Saturday: 11 AM–8 PM. Sunday: 11 AM–6 PM.
- Temporary business phone: 708-793-3107. Permanent phone pending. Public business email pending; do not publish an address.
- Instagram: https://www.instagram.com/holomarketusa. TikTok: https://www.tiktok.com/@holomarketusa. Other profiles unconfirmed.
- Preserve 5401 Patton Dr, Suite 106, Lisle, IL 60532 and Grand Opening January 29, 11 AM–8 PM. Opening year remains unconfirmed.
- Founder began collecting Pokémon cards in 2008, accumulated inventory, began selling, then traveled throughout the United States selling at large conventions. This is collecting history, not a founding-date or years-in-business claim.
- Current games: Pokémon and Dragon Ball Z. Naruto, One Piece and Riftbound are future plans only. Categories: Singles, Slabs, Sealed. All catalog fixtures remain fictional; three DBZ fixtures demonstrate multi-game support.
- Local pickup available. International shipping intended, pending Shopify configuration; shipping costs vary by order/packaging. Final-sale intent is pending Shopify configuration and policy review. Do not publish binding returns terms, rates, estimates or destination guarantees.
- Collection intake should primarily use DeckTradr or Collectr CSV exports. Individual card photos not required. Cash and store credit offered; trades treated as store credit. Offer amounts vary with business circumstances. Mailed collections require physical verification and quality inspection before payment.

/sell/submit is a local file-selection/contact/review demo only. The provisional limit is one nonempty .csv up to 10 MB; filename and size checks do not establish content validity. Real exports are needed before format-specific parsing. All contact and file information stays in page memory and is cleared on leaving/reload/clear/completion. No uploads, submission, receipt, email, valuation or payout. /sell/manual retains the secondary prototype pending confirmation. Business facts live centrally in src/lib/site-config; no customer-facing business email is published.


Status legend: **Confirmed** = client/user supplied fact; **Draft** = proposed preview copy awaiting approval; **[CONFIRM]** = unknown, omit from production until resolved. Sample products and prices are not actual inventory.

## Milestone 3 seller frontend - current preview

User authorized /sell and /sell/submit on feature/seller-portal after Milestone 2 merged via PR #4. This authorization covers a frontend demonstration, not confirmed buying policies or a live submission service. Current seller navigation and homepage CTA lead to /sell; its primary CTA leads to /sell/submit. Visit information remains at /#visit.

Proposed flow: add raw/graded cards, review entries, enter fictional contact details, final review, local demo completion. Multiple entries can describe a collection; raw entries have quantities and each graded entry represents one slab. No receipt by Holo Market, offer, tracking number, price, acceptance, payment, timing or shipping commitment is implied. FAQ content describes only this interface and its preview limitations.

Proposed fields: card/set names, card number, optional year, language, optional notes, optional front/back photos; raw condition/finish/quantity; graded company/grade/certification. Condition choices and PSA/BGS/CGC/Other are interface examples, not an acceptance list. Certification formats remain flexible and are never externally verified. Required contact fields are first/last name and email, with optional phone and notes; use fictional details only. No payment, banking or ID information is requested.

Interface limits (configurable proposals, not business rules): 50 entries, 1-999 matching raw copies per entry, JPEG/PNG/WebP and 10 MB per optional image, bounded text lengths. Files and all contact/card data stay in page memory, with no transmission or browser-storage persistence. Clear requires confirmation; reload/leaving discards the page draft. Client-side checks support usability only and are not a production security boundary. Actual intake, required photos, buying standards, consent/retention and merchant review rules remain unconfirmed. Shopify remains the planned management interface for products, images, collections and supported editable storefront content; implementation is deferred.

## Historical Milestone 2 preview state - December 20, 2026

Dominick selected Option C; design exploration is complete. Shop, sealed/singles/graded collections, product details and a local persistent cart now form a mock shopping experience. The 21 fictional samples (seven per category) include sample sets/card numbers, languages, conditions, grading companies/grades, prices and quantity limits. None represent actual inventory or certification. Original placeholder illustrations are reused; approved product photography and exact licensed typography remain required. No shipping/returns/authenticity commitments were added.

Current actions: Shop Cards -> /shop; category panels -> /collections/sealed, /collections/singles, /collections/graded; product cards -> /shop/[handle]; Add to Cart -> local browser cart; cart -> /cart. Seller and physical-store information remain at /#sell and /#visit. Checkout is explicitly unavailable. Shopify, IMS, live transactions and seller submission backend remain deferred. The PR 1 descriptions below preserve the earlier milestone context.

## 1. Business Identity

- Public name: Holo Market (confirmed).
- Legal name: Holo Market Co DBA Holo Market (user-provided; internal unless needed for legal pages).
- Descriptor: Cards & Collectibles (confirmed on original logo).
- Pokémon cards and collectibles (user-confirmed broad offering).
- Tagline, brand story, founding date, ownership claims: [CONFIRM].

Draft one-line description: “A card and collectibles shop in Lisle, Illinois.”
Draft about: “Discover Holo Market, a place to explore Pokémon cards and collectibles in Lisle, Illinois.” Full story pending client input. Do not invent history, credentials, community size, or differentiators.

## 2. Contact Information

| Field | Value / source |
|---|---|
| Domain | holomarket.co (intended production domain, user-provided) |
| Street | 5401 Patton Dr, Suite 106 (grand opening flyer) |
| City / state / ZIP | Lisle, IL 60532 (flyer) |
| Country | United States |
| Phone | [CONFIRM] |
| Email | [CONFIRM] |
| Store access / parking / accessibility details | [CONFIRM] |

Physical shop, not an assumed service-area business. Do not publish client personal contact details. Directions may link to the confirmed address via a standard map query; do not invent coordinates.

## 3. Hours

Regular hours Monday–Sunday: [CONFIRM]. Do not copy the mockup's hours. Only the grand opening event's 11 AM–8 PM is supplied; do not present as recurring store hours. Holidays/appointments [CONFIRM].

## 4. Social / Profiles

Instagram, TikTok, Facebook, YouTube, Discord, Google Business Profile and all other URLs/handles: [CONFIRM]. Do not add empty/dead social icon links; no newsletter signup until approved.

## 5. Primary Value Proposition

Draft: “Find your next chase.” / “Explore Pokémon cards and collectibles.” Primary customer action is to discover merchandise; another pathway is selling cards. Use confident but factual wording. Differentiating claims, guarantees, grading/authenticity policies, trade-in rates and review counts [CONFIRM].

## 6. Services / Offerings

| Offering | Status | Preview description / CTA |
|---|---|---|
| Pokémon cards and collectibles | Confirmed broad offering | “Explore cards and collectibles.” / Shop Cards |
| Sealed products | Proposed category from concept; [CONFIRM] actual catalog | “Browse sealed products.” |
| Singles | Proposed category; [CONFIRM] | “Explore individual cards.” |
| Graded slabs | Proposed category; [CONFIRM] | “Browse graded cards.” |
| Online shopping | Planned, not live | Preview catalog only |
| Sell your cards | Planned intake pathway | “Sell Your Cards” / informational preview |

Actual prices, stock, condition, set names, grading company and cert details must come from the eventual authoritative catalog. Do not imply grading services, repairs, cash guarantees, or other TCGs without approval.

## 7. Process

Actual checkout, selling, appraisal, acceptance and payout processes [CONFIRM]. Do not write invented steps, instant-offer claims, payout dates or rates. Seller preview can say “Card submissions are planned for the online store.” No live data collection in PR 1.

## 8. Trust Signals and Claims

Confirmed: official brand logo, physical location per flyer, grand-opening announcement. No confirmed rating, review, years in business, award, certification, authorized retailer claim, authenticity guarantee, family/locally owned claim or warranty. Omit them.

## 9. Testimonials / Reviews

None supplied/approved. Do not fabricate samples or use competitors' reviews.

## 10. FAQ

Hold FAQ until policies and actual customer questions are confirmed. Questions to resolve: shipping destination/rates, pickup, accepted payment methods, returns, card condition standards, selling criteria, store hours. Do not publish speculative answers.

## 11. Calls to Action

| Action | Draft label | PR 1 behavior | Later |
|---|---|---|---|
| Primary | Shop Cards | Anchor to demo featured/catalog section | /shop |
| Category browsing | Sealed Products / Singles / Graded Slabs | Filter demo products or jump to matching section; otherwise plain text | collection routes |
| Sell | Sell Your Cards | Anchor to informational section | /sell |
| Visit | Grand Opening / Visit Us | Anchor to event/location or directions link | /contact |
| Product detail/cart | [CONFIRM] | No dead link; optional local demo if implemented | product/cart routes |

No phone CTA without a verified phone. Avoid simulated “Buy Now” or checkout; no live payment controls.

## 12. Forms

Seller intake (later): proposed card name, set, year, raw/graded state, raw condition, grading company/grade and cert number if applicable. Contact details and photo upload requirements [CONFIRM]. Required fields, destination, authentication, storage, retention, file limits, consent, anti-spam, validation, offer workflow and email behavior [CONFIRM]. No submission forms, personal-data entry or success notifications in first PR. If a visual exploration later includes a form, mark it clearly demo-only and do not transmit data.

## 13. Gallery / Product Examples

No confirmed product/store photography supplied. Client logo is the original brand asset. All other supplied images are reference material in docs/references. For internal demo, use original neutral placeholder imagery and invented sample labels (e.g., “Sample sealed booster box”, “Sample single card”, “Sample graded card”) with consistent fictional prices in USD and visible “Demo catalog — sample items and prices” label. Do not imply genuine inventory, copy competitor assets, or display invented cert numbers, reviews, sale discounts or rarity claims. Replace all fixtures before production.

## 14. Events / Announcements

| Event | Date/time | Location | Source |
|---|---|---|---|
| Grand Opening | January 29, 11 AM–8 PM local | 5401 Patton Dr, Suite 106, Lisle, IL 60532 | Client flyer |
 
Year is not printed; upcoming January 29, 2027 (Friday) is inferred from December 2026 kickoff; confirm with Dominick. In preview show “Grand Opening — January 29 · 11 AM–8 PM” as printed, with no unconfirmed year; use a removable/date-aware config only after year is verified. Do not use the flyer QR code unless its destination and permission are confirmed. No assumption that the website launch deadline is the same date.

## 15. Legal / Policy Content

Privacy notice, terms, returns/refunds, shipping/pickup, card condition policy, consent and customer-data practices [CONFIRM]. Required before applicable production commerce/forms; obtain client-approved text. No fabricated compliance statements, shipping thresholds or policy links.

## 16. Explicitly Unapproved / Do Not Say

- Free shipping over a particular threshold, local pickup, regular opening hours, newsletter, discounts, exact product availability/prices or policy statements from storefront mockup.
- Alternative concept logo as official identity.
- “Best prices,” “instant offers,” “guaranteed authentic,” “top-rated,” or promises about payouts.
- Website launched, live checkout or integrations working before actual implementation.
- Reference website facts/marketing copied into Holo Market.

## 17. Content Gaps

- [ ] Confirm opening year, event details and launch deadline.
- [ ] Obtain store hours, phone/email, socials, GBP, approved story/tagline.
- [ ] Verify product taxonomy, actual inventory/photos and usage rights.
- [ ] Approve exact font/license and brand assets.
- [ ] Approve policies and seller intake/offer process.
- [ ] Confirm Shopify/IMS details and QR route requirements.

## 18. Final Content Audit

- [ ] Consistent identity, address/domain and approved contact data.
- [ ] Real inventory/prices/availability replace mock fixtures.
- [ ] Claims, imagery and proof are verified; no inherited content.
- [ ] Event details current; outdated banners removed.
- [ ] Forms route correctly and policies approved.
- [ ] [CONFIRM] content omitted/resolved; no demo labels or simulated functionality remain on production commerce pages.
