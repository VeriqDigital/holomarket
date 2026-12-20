import assert from "node:assert/strict";
import { test } from "node:test";
import { cardQuantity, editCardDraft, newCardDraft, removeCard, saveCard, sellerLimits, type CardDraft, type SellerContact, type SubmissionCard } from "../src/lib/seller/model.ts";
import { prepareCard, submissionReadiness, validateCard, validateContact, validateImage } from "../src/lib/seller/validation.ts";

const raw = (): CardDraft => ({ ...newCardDraft("raw", "raw-demo"), type: "raw", name: " Sample Fern ", setName: "Sample Forest", cardNumber: "001/100", language: "English", condition: "Not sure", finish: "", quantity: "2" });
const graded = (): CardDraft => ({ ...newCardDraft("graded", "slab-demo"), type: "graded", name: "Sample Grove", setName: "Sample Forest", cardNumber: "002/100", language: "Japanese", company: "PSA", otherCompany: "", grade: "9.5", certification: "DEMO-label / A-12" });
const contact: SellerContact = { firstName: "Demo", lastName: "Seller", email: "demo@example.com", phone: "", notes: "" };
const ready = (draft: CardDraft) => { const item = prepareCard(draft); assert.ok(item); return item; };

test("raw card requires shared fields, condition and quantity with useful errors", () => {
  const empty = validateCard(newCardDraft("raw", "empty"));
  assert.deepEqual(Object.keys(empty).sort(), ["cardNumber", "condition", "name", "setName"]);
  assert.deepEqual(validateCard(raw()), {});
  assert.equal(ready(raw()).name, "Sample Fern");
  assert.equal(cardQuantity(ready(raw())), 2);
  assert.equal(prepareCard(newCardDraft("raw", "empty")), null);
});
test("graded cards validate label fields, flexible certification formats and Other company", () => {
  assert.deepEqual(validateCard(graded()), {});
  for (const certification of ["00000123", "ABC-123/XY", "Demo label with spaces"]) assert.equal(validateCard({ ...graded(), type: "graded", company: "BGS", otherCompany: "", grade: "Authentic", certification }).certification, undefined);
  const draft = { ...graded(), type: "graded" as const, company: "Other", otherCompany: "", grade: "", certification: "" };
  assert.deepEqual(Object.keys(validateCard(draft)).sort(), ["certification", "grade", "otherCompany"]);
  assert.deepEqual(validateCard({ ...draft, otherCompany: "Demo company", grade: "Pristine 10", certification: "DEMO/123" }), {});
  assert.equal(cardQuantity(ready(graded())), 1);
});
test("required whitespace is rejected and optional card attributes may be omitted", () => {
  assert.equal(validateCard({ ...raw(), name: "   " }).name, "Enter a card name.");
  assert.deepEqual(validateCard({ ...raw(), releaseYear: "", notes: "", type: "raw", condition: "Damaged", finish: "", quantity: "1" }), {});
  assert.ok(validateCard({ ...raw(), releaseYear: "24" }).releaseYear);
  assert.deepEqual(validateCard({ ...raw(), releaseYear: "2024" }), {});
  assert.ok(validateCard({ ...raw(), notes: "x".repeat(sellerLimits.notes + 1) }).notes);
  assert.ok(validateCard({ ...raw(), name: "x".repeat(sellerLimits.text + 1) }).name);
});
test("raw quantities accept whole preview quantities and reject empty, fractional or excessive values", () => {
  for (const quantity of ["", "0", "-1", "1.5", "1e2", "Infinity", "NaN", "1000", "9007199254740992"]) assert.ok(validateCard({ ...raw(), type: "raw", condition: "Near mint", finish: "", quantity }).quantity, quantity);
  for (const quantity of ["1", "2", "999"]) assert.equal(validateCard({ ...raw(), type: "raw", condition: "Near mint", finish: "", quantity }).quantity, undefined);
});
test("multiple entries preserve stable IDs through edit, save and removal without mutating source", () => {
  const first = ready(raw()), second = ready(graded());
  const initial: readonly SubmissionCard[] = [];
  let cards = saveCard(saveCard(initial, first), second);
  assert.equal(cards.length, 2); assert.equal(initial.length, 0);
  const draft = editCardDraft(cards[0]);
  assert.equal(draft.id, first.id);
  const changed = ready({ ...draft, name: "Revised Sample", type: "raw", condition: "Lightly played", finish: "", quantity: "4" });
  cards = saveCard(cards, changed);
  assert.equal(cards.length, 2); assert.equal(cards[0].id, first.id); assert.equal(cardQuantity(cards[0]), 4);
  assert.equal(first.name, "Sample Fern");
  assert.deepEqual(removeCard(cards, first.id), [second]); assert.equal(cards.length, 2);
  assert.deepEqual(removeCard(cards, "unknown"), cards);
});
test("images support JPEG/PNG/WebP, exact configurable size limit and optional empty slots", () => {
  for (const type of ["image/jpeg", "image/png", "image/webp"]) assert.equal(validateImage({ type, size: sellerLimits.imageBytes }), undefined);
  for (const type of ["image/svg+xml", "image/gif", "text/plain", ""]) assert.match(validateImage({ type, size: 100 })!, /JPEG, PNG or WebP/);
  assert.match(validateImage({ type: "image/jpeg", size: sellerLimits.imageBytes + 1 })!, /10 MB/);
  assert.match(validateImage({ type: "image/png", size: 0 })!, /empty/);
  assert.equal(validateImage({ type: "image/png", size: 20 }, 20), undefined);
  assert.ok(validateImage({ type: "image/png", size: 21 }, 20));
  assert.deepEqual(validateCard(raw()), {});
  assert.ok(validateCard({ ...raw(), photos: { front: new File(["demo"], "bad.gif", { type: "image/gif" }), back: null } }).front);
});
test("contact requires names and a usable email; optional phone stays format-flexible", () => {
  assert.deepEqual(validateContact(contact), {});
  assert.deepEqual(Object.keys(validateContact({ firstName: " ", lastName: "", email: "", phone: "", notes: "" })).sort(), ["email", "firstName", "lastName"]);
  for (const email of ["demo", "a@", "@example.com", "demo @example.com"]) assert.ok(validateContact({ ...contact, email }).email);
  assert.deepEqual(validateContact({ ...contact, phone: "+1 (555) 010-0000 ext. demo", notes: "A fictional collection." }), {});
  assert.ok(validateContact({ ...contact, phone: "x".repeat(61) }).phone);
  assert.ok(validateContact({ ...contact, notes: "x".repeat(1501) }).notes);
});
test("final readiness requires valid cards, unique stable IDs, contact and preview count limit", () => {
  const cards = [ready(raw()), ready(graded())];
  assert.equal(submissionReadiness(cards, contact).ready, true);
  assert.equal(submissionReadiness([], contact).ready, false);
  assert.equal(submissionReadiness(cards, { ...contact, email: "bad" }).ready, false);
  assert.equal(submissionReadiness([cards[0], cards[0]], contact).ready, false);
  assert.equal(submissionReadiness([{ ...cards[0], id: "" }], contact).ready, false);
  assert.equal(submissionReadiness([{ ...cards[0], name: "" }], contact).ready, false);
  assert.equal(submissionReadiness(Array.from({ length: 51 }, (_, i) => ({ ...cards[0], id: String(i) })), contact).ready, false);
});
