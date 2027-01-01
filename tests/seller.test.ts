import assert from "node:assert/strict";
import { test } from "node:test";
import { cardQuantity, editCardDraft, newCardDraft, removeCard, saveCard, sellerLimits, type CardDraft, type SellerContact, type SubmissionCard } from "../src/lib/seller/model.ts";
import { prepareCard, submissionReadiness, validateCard, validateContact } from "../src/lib/seller/validation.ts";

const raw = (): CardDraft => ({ ...newCardDraft("raw", "raw-demo"), type: "raw", name: " Sample Fern ", setName: "Sample Forest", cardNumber: "001/100", language: "English", condition: "Not sure", finish: "", quantity: "2" });
const graded = (): CardDraft => ({ ...newCardDraft("graded", "slab-demo"), type: "graded", name: "Sample Grove", setName: "Sample Forest", cardNumber: "002/100", language: "Japanese", company: "PSA", otherCompany: "", grade: "9.5", certification: "DEMO-label / A-12" });
const contact: SellerContact = { firstName: "Demo", lastName: "Seller", email: "demo@example.com", phone: "", preferred: "", notes: "" };
const ready = (draft: CardDraft) => { const item = prepareCard(draft); assert.ok(item); return item; };

test("raw cards need a name and default to unknown condition and one copy", () => {
  const empty = validateCard(newCardDraft("raw", "empty"));
  assert.deepEqual(Object.keys(empty).sort(), ["name"]);
  assert.deepEqual(validateCard(raw()), {});
  assert.equal(ready(raw()).name, "Sample Fern");
  assert.equal(cardQuantity(ready(raw())), 2);
  assert.equal(prepareCard(newCardDraft("raw", "empty")), null);
});
test("graded cards validate label fields, flexible certification formats and Other company", () => {
  assert.deepEqual(validateCard(graded()), {});
  for (const certification of ["00000123", "ABC-123/XY", "Demo label with spaces"]) assert.equal(validateCard({ ...graded(), type: "graded", company: "BGS", otherCompany: "", grade: "Authentic", certification }).certification, undefined);
  const draft = { ...graded(), type: "graded" as const, company: "Other", otherCompany: "", grade: "", certification: "" };
  assert.deepEqual(Object.keys(validateCard(draft)).sort(), ["grade", "otherCompany"]);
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
test("raw quantities accept whole quantities and reject empty, fractional or excessive values", () => {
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
test("email or phone is required and preferred contact must be available", () => {
  assert.deepEqual(validateContact(contact), {});
  const phone = { ...contact, phone: "+1 (555) 010-0000", email: "" };
  assert.deepEqual(validateContact(phone), {});
  assert.ok(validateContact({ ...phone, preferred: "Email" }).preferred);
  assert.ok(validateContact({ ...contact, email: "" }).email);
  for (const email of ["demo", "a@", "@example.com", "demo @example.com", "a@example.com\r\nBcc: bad@example.com", "a@example.com,b@example.com"]) {
    assert.ok(validateContact({ ...contact, email }).email);
  }
  for (const number of ["123", "1234567890123456", "1234567<script>", "1234567\n"]) {
    assert.ok(validateContact({ ...contact, phone: number }).phone);
  }
  assert.ok(validateContact({ ...contact, notes: "x".repeat(1501) }).notes);
});
test("final readiness requires valid cards, unique stable IDs, contact and entry count limit", () => {
  const cards = [ready(raw()), ready(graded())];
  assert.equal(submissionReadiness(cards, contact).ready, true);
  assert.equal(submissionReadiness([], contact).ready, false);
  assert.equal(submissionReadiness(cards, { ...contact, email: "bad" }).ready, false);
  assert.equal(submissionReadiness([cards[0], cards[0]], contact).ready, false);
  assert.equal(submissionReadiness([{ ...cards[0], id: "" }], contact).ready, false);
  assert.equal(submissionReadiness([{ ...cards[0], name: "" }], contact).ready, false);
  assert.equal(submissionReadiness(Array.from({ length: 51 }, (_, i) => ({ ...cards[0], id: String(i) })), contact).ready, false);
});
