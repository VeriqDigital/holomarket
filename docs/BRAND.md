# Brand Guide — Holo Market

## December 20, 2026 font and asset confirmation

Client confirmed Matcha Home as the existing brand font. Font files and web usage rights are pending. Retain the current self-hosted Lilita One and Barlow Semi Condensed until both are supplied; do not download or substitute unlicensed files. Additional brand assets and physical storefront photographs remain pending. Option C composition, logo and visual identity remain approved and unchanged in direction.


The visual and verbal source of truth; exact font and palette are provisional until approved.

**Canonical direction — Option C (selected by Dominick December 20, 2026).** Design exploration is complete. Extend this system across storefront and seller routes: dark charcoal/forest surfaces, wide retail containers, restrained diagonal graphics/gradients, thin borders, mint interaction accents and flyer-inspired display type. Keep the official logo unchanged and preserve the approved homepage composition. Individual visual details may still be refined. Approved Pokémon product photography and the exact licensed flyer font remain outstanding; retain clearly labeled original placeholders and the existing two self-hosted provisional families. Earlier A/B and comparison notes below remain historical where they conflict. See ALTERNATIVE_DESIGN_C.md and MILESTONE_2_REVIEW.md.

Current design refinement: the canonical official image is `public/brand/HoloMarketLogo.webp`, verified byte-for-byte against the original starter ZIP. The redundant `(1)` copy was removed after verification. Self-hosted Fontsource Lilita One and Barlow Semi Condensed (SIL OFL) remain provisional. Uppercase rounded cover headlines, white outlines/dark offset shadows, bold editorial rules and restrained print dots more closely interpret the flyer/magazine. Green/mint/charcoal/paper colors and the existing section hierarchy are retained. Generic booster boxes, foil packs, sleeved singles and slabs are explicitly labeled illustrated placeholders with “Photo pending”; approved Pokémon product photography is still required. No reference crops, competitor assets or unlicensed franchise artwork are public. See DESIGN_REFINEMENT_REVIEW and DECISIONS for the current review; the original milestone record is historical.

## 1. Brand Snapshot

**Name:** Holo Market. **Descriptor:** Cards & Collectibles (logo). Official tagline: [CONFIRM].
A collectible storefront with the energy of a classic printed collector magazine and the clarity of a modern shop.
Traits: enthusiastic, collector-led, nostalgic, confident, approachable, editorial. Avoid generic corporate/SaaS, juvenile clutter or a default e-commerce theme.

## 2. Logo

Primary: `public/brand/HoloMarketLogo.webp` (2048 × 1024 RGBA), client-supplied outlined green/white wordmark with leaf motif and “Cards & Collectibles.” Favor deep charcoal or another contrast-tested backdrop. Preserve proportions, transparency, clear space, and existing outline; do not redraw, recolor or add effects. Test legibility at header/mobile size; original image has space around the artwork, size the visual mark intentionally without distorting it. Alternative logo/mark, favicon and minimum size: [CONFIRM]. Do not use the italic logo in the concept screenshot.

## 3. Color System

Working palette based on visual inspection, not an approved brand specification:

| Role | Token | Hex | Use |
|---|---|---|---|
| Primary | holo-green | #309173 | Brand accent, editorial bars |
| Strong green | holo-green-dark | #176449 | Accessible CTA with white text, verify contrast |
| Background | ink | #101813 | Option C storefront background |
| Surface | charcoal | #1D2821 | Dark retail panels |
| Foreground | paper | #F3F7F1 | Readable light text on dark |
| Accent | mint | #94D7B0 | Links/highlights and button surfaces |
| Muted | muted | #BFCEC2 | Supporting copy on dark |
| Border | rule | #405A49 | Thin retail-panel dividers |

Keep text legible, especially small green/white pairs. Use ink text on light paper and white on strong green when contrast passes; verify all states. Do not imply color samples are exact approved values. Avoid gratuitous neon, blue/purple SaaS gradients or unrelated red/yellow borrowed from the magazine reference.

## 4. Typography

Flyer shows thick, rounded, irregular uppercase letterforms, heavy black/dark offset shadow and a playful outlined brand mark. Exact type family/font files and usage rights [CONFIRM]. Proposed temporary display font: Lilita One (or similarly rounded licensed display family); body/UI: Barlow Semi Condensed or a clear system sans if offline. Use at most two families, licensed self-hosted or framework font tooling; keep a working fallback and avoid build-time remote dependency failures. Bangers is an alternative to explore only if it matches the brand better, not a third family.

Use display type strategically on marquee headings and section titles, not every product name. Body text, prices, labels and form fields should remain readable. Maintain consistent casing, outlines and shadow tokens; editorial type hierarchy and clear line lengths. Do not claim font match until verified.

## 5. Layout and Shape Language

Magazine-like composition: bold masthead, crisp horizontal rules, asymmetrical product-led feature, large headline with strong hierarchy and compact product modules. Use a centered responsive container (~1280px max proposed), strong alignment, occasional dark/light contrast, mostly squared or subtly rounded shapes, restrained offset shadows inspired by flyer. Keep product cards practical, with consistent media aspect ratios, price/condition placement and hover/focus states. Use restrained texture only if it supports the editorial feel; do not reproduce magazine masthead, barcode, automotive photos, brand logos or cover grid exactly. No decorative issue numbers, random badges, or stock trust symbols.

## 6. Hero Direction

Make the product category and next action immediately apparent. Proposed draft: “Find your next chase.” supporting copy identifying Pokémon cards and collectibles; primary CTA “Shop Cards” links to featured catalog; optional secondary “Sell Your Cards” only if subordinate and meaningful. Design a distinct cover-story composition using a high-quality approved product photo when available; otherwise an original neutral product placeholder or abstract collectible-card visual clearly identified as mock imagery. Preserve focal point on mobile; avoid text over busy images. No imitation of another store's hero or unlicensed card art.

## 7. Photography and Imagery

Prioritize real client-owned product/store photos, then client-approved/licensed imagery; no competitor product photos or screenshot crop used as inventory. Reference assets are not product photography. For mock preview use original/simple neutral card or packaging placeholders, labeled illustrations, or assets demonstrably approved for use. Maintain aspect ratios; do not misrepresent condition/grade or stock. Preserve supplied originals unchanged.

| Original source | Repo location | Use |
|---|---|---|
| HoloMarketLogo.webp | public/brand/HoloMarketLogo.webp | Production brand logo, client supplied |
| image(5).webp | docs/references/grand-opening-flyer.webp | Primary typography, color and illustration reference; event facts in CONTENT |
| IMG_1201.webp | docs/references/storefront-concept.webp | Merchandising/navigation concepts only; alternative branding and example claims not adopted |
| IMG_1265.webp | docs/references/retro-magazine.webp | Editorial inspiration only; third-party automotive magazine |

Do not publish reference images, QR code on flyer, or licensed magazine art without separate authorization; do not serve docs/references from the site. Confirm exact flyer fonts/rights and whether client has product photos and licensed illustrated assets.

## 8. UI Components

- Primary CTA: solid strong green, contrast-tested text, defined border or restrained offset shadow; secondary outline/text button; clear active/focus/disabled states.
- Navigation: branded dark masthead, simple category/sell/visit entry points, mobile menu with keyboard support, no fake search/cart controls before implemented.
- Cards: product image, title, category/condition, availability and price; sample states explicitly identified. Avoid excessive rounded UI.
- Forms (later): readable labels, inline errors, ample touch targets and clearly differentiated success/error.
- Trust: use only real proof; no faux ratings or guarantees.

## 9. Motion

Subtle hover and menu transitions only where useful. No auto-playing hero carousel required; prefer static hero. Respect reduced-motion; avoid scroll hijacking and animation-heavy effects.

## 10. Voice and Tone

Collector-friendly, direct, energetic, concise; natural terminology: singles, graded cards/slabs, sealed products (subject to actual category approval), sell your cards, browse cards. Avoid hype that implies authenticity guarantees, investment returns, best prices or actual stock. Separate editorial draft copy from confirmed factual claims.

## 11. Design References

Option C, now selected as the canonical foundation, makes the storefront concept primary for layout, composition, color distribution and merchandising. The official logo remains authoritative for identity and the flyer for typography/color/personality; the magazine and external shopping examples are secondary. Confirmed business facts always take precedence over examples in a mockup. This branch-specific order supersedes the earlier A/B visual hierarchy. Do not copy exact layouts, assets, trade dress, language, product photos or proprietary interfaces.

Client-provided URLs (preferences for specific features not yet confirmed; inspection is a Codex discovery step if access is available):
- https://www.centralcollectables.cc/ — look for shopping/navigation ideas; access previously unavailable.
- https://Zardocards.com — consider taxonomy and product discovery/filters.
- https://Topcutcollectibles.com — consider shopping, condition and sell-card pathways.
- https://Cardpop.com — consider category entry points and store/community details.

External sites are references, not sources of Holo Market facts. Do not scrape/clone them. If inaccessible, proceed using supplied local assets and report limitation.

## 12. Responsive Design Notes

Mobile: keep logo legible, menu simple, hero copy and product action first, stacked feature, 1–2 column product grid when readable, no horizontal overflow. Tablet: balance 2–3 columns and navigation to available width. Desktop: asymmetrical hero, 3–4 product columns depending on content, consistent grid/rules. Test 375, 768, 1024, 1440 px plus 320 px overflow check.

## 13. Accessibility Notes

Aim for WCAG 2.2 AA contrast/interaction targets; do not assert compliance without audit. Accessible logo link name “Holo Market home”; alt “Holo Market — Cards & Collectibles” where meaningful; avoid duplicate announcements. Real headings, visible focus, keyboard menus, target size and reduced motion. Do not convey stock/condition by color alone.

## 14. Final Brand Check

- [ ] Official logo only, original proportions and contrast
- [ ] Flyer-inspired typography coherent across sections; exact font confirmed or substitute approved
- [ ] Palette consistent, measured contrast; no generic theme aesthetics
- [ ] Reference imagery not embedded; product imagery authorized or clearly mock
- [ ] Responsive cropping, spacing, hierarchy and usable interactions
- [ ] Client approval documented in DECISIONS

## Milestone 6 seller interface

Keep the Option C seller workspace, progress indicators and review summaries. Use a labeled CSV picker and raw or graded card lists. Photo controls have been retired. The earlier preview description below is historical.

## Milestone 3 seller interface

The /sell landing page and /sell/submit workflow extend Option C without redesigning the storefront. Use shared forest/charcoal surfaces, mint buttons, provisional flyer-inspired headings and retail borders/spacing. Seller form styles are scoped under src/app/sell/seller.css. Raw and graded explanations, numbered progress, restrained summary panels and visible field errors prioritize mobile clarity. Do not imply that fields, condition examples or company options are approved acceptance policies. Existing original illustrations may explain card formats; selected local files are temporary previews, not new public product assets.
