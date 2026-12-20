import assert from "node:assert/strict";
import { test } from "node:test";
import { addToCart, updateQuantity, normalizeCart, cartTotals, parseCart, serializeCart } from "../src/lib/cart/model.ts";
const box = "demo-forest-box", single = "demo-orbit-single";
test("cart operations add, merge, update, remove and enforce mock stock", () => {
  let lines = addToCart([], box, 2);
  lines = addToCart(lines, box, 2);
  assert.equal(lines[0].quantity, 4);
  lines = addToCart(lines, box, 30); assert.equal(lines[0].quantity, 5);
  lines = addToCart(lines, single, 5); assert.equal(lines.find(l => l.id === single)?.quantity, 1);
  lines = addToCart(lines, "demo-lunar-slab", 5); assert.equal(lines.find(l => l.id === "demo-lunar-slab")?.quantity, 1);
  assert.deepEqual(addToCart([], "demo-tidal-single", 1), []);
  assert.deepEqual(addToCart([], "unknown", 1), []);
  assert.equal(updateQuantity(lines, box, 1).find(l => l.id === box)?.quantity, 1);
  assert.equal(updateQuantity(lines, box, 0).find(l => l.id === box), undefined);
});
test("integer minor units calculate exact subtotal and item count", () => {
  const lines = addToCart(addToCart([], "demo-grove-box", 3), "demo-fern-pack", 2);
  assert.deepEqual(cartTotals(lines), { count: 5, subtotalCents: 14897 });
  assert.deepEqual(cartTotals([]), { count: 0, subtotalCents: 0 });
});
test("invalid operations leave quantities safe", () => {
  const lines = addToCart([], box, 1);
  for (const bad of [-1, NaN, Infinity, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.deepEqual(addToCart(lines, box, bad), lines);
    assert.deepEqual(updateQuantity(lines, box, bad), lines);
  }
});
test("persistence roundtrips and recalculates from authoritative mock prices", () => {
  const lines = addToCart([], box, 2);
  assert.deepEqual(parseCart(serializeCart(lines)), lines);
  const loaded = parseCart(JSON.stringify({ version: 1, lines: [{ id: box, quantity: 2, priceCents: 1 }] }));
  assert.deepEqual(cartTotals(loaded), { count: 2, subtotalCents: 25000 });
});
test("corrupt, outdated, removed and unavailable persisted items are handled", () => {
  for (const raw of [null, "not json", "null", "[]", '{"version":2,"lines":[]}', '{"version":1,"lines":{}}']) assert.deepEqual(parseCart(raw), []);
  assert.deepEqual(normalizeCart([null, { id: "gone", quantity: 2 }, { id: "demo-tidal-single", quantity: 2 }, { id: box, quantity: "2" }, { id: box, quantity: -1 }, { id: box, quantity: 1.1 }]), []);
  assert.deepEqual(normalizeCart([{ id: box, quantity: 2 }, { id: box, quantity: 99 }, { id: single, quantity: 4 }]), [{ id: box, quantity: 5 }, { id: single, quantity: 1 }]);
});
