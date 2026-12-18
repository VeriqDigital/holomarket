import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import { listProducts, products, formatPrice } from "../src/lib/catalog/mock.ts";
import { categories } from "../src/lib/catalog/model.ts";

test("fixtures have unique stable identifiers, integer USD cents and existing local art", () => {
  assert.equal(new Set(products.map(p => p.id)).size, products.length);
  assert.equal(new Set(products.map(p => p.handle)).size, products.length);
  for (const p of products) {
    assert.ok(Number.isSafeInteger(p.priceCents) && p.priceCents >= 0);
    assert.equal(p.currency,"USD");
    assert.ok(existsSync(`public${p.image}`));
    assert.match(p.title,/Sample/);
    assert.match(p.availability,/^Sample /);
  }
});
test("each category exposes its two samples without changing the catalog", () => {
  assert.equal(listProducts().length,6);
  for (const category of categories) {
    const matches = listProducts(category);
    assert.equal(matches.length,2);
    assert.ok(matches.every(p => p.category === category));
  }
  assert.equal(listProducts().length,6);
});
test("USD formatting preserves cents and zero", () => {
  assert.equal(formatPrice({priceCents:1250,currency:"USD"}),"$12.50");
  assert.equal(formatPrice({priceCents:0,currency:"USD"}),"$0.00");
});
