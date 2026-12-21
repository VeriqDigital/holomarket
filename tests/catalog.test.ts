import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import { listProducts, products, getProduct, getProductById, formatPrice } from "../src/lib/catalog/mock.ts";
import { categories } from "../src/lib/catalog/model.ts";
import { queryProducts, readCatalogState } from "../src/lib/catalog/query.ts";

const query = (params: Record<string, string>) => queryProducts(products, readCatalogState(params));
test("24 unique fixtures have stable routes, integer USD cents, inventory and existing placeholder art", () => {
  assert.equal(products.length, 24);
  assert.equal(new Set(products.map(p => p.id)).size, products.length);
  assert.equal(new Set(products.map(p => p.handle)).size, products.length);
  for (const p of products) {
    assert.ok(Number.isSafeInteger(p.priceCents) && p.priceCents >= 0);
    assert.ok(Number.isSafeInteger(p.quantity) && p.quantity >= 0);
    assert.equal(p.currency, "USD");
    assert.ok(existsSync(`public${p.image}`));
    assert.match(p.title, /Sample/);
    assert.match(p.description, /fictional/);
    assert.equal(p.collection, p.category);
    assert.equal(p.availability === "Sample available", p.quantity > 0);
    assert.equal(getProduct(p.handle), p);
    assert.equal(getProductById(p.id), p);
    if (p.category !== "sealed") assert.ok(p.quantity <= 1);
  }
  assert.equal(getProduct("missing"), undefined);
  assert.equal(getProduct("toString"), undefined);
});
test("each collection exposes eight fixtures without changing the catalog", () => {
  for (const c of categories) { assert.equal(listProducts(c).length, 8); assert.ok(listProducts(c).every(p => p.category === c)); }
  assert.equal(listProducts().length, 24);
});
test("case-insensitive multiword search covers names, sets, languages, card numbers and grading", () => {
  assert.equal(query({ q: "GROVE collection" }).length, 1);
  assert.ok(query({ q: "Japanese" }).every(p => p.language === "Japanese"));
  assert.ok(query({ q: "Sample Forest" }).length > 0);
  assert.equal(query({ q: "002/200" })[0].id, "demo-orbit-single");
  assert.ok(query({ q: "PSA 10" }).every(p => p.category === "graded" && p.grading.company === "PSA" && p.grading.grade === "10"));
  assert.equal(query({ q: "slabs" }).length, 8);
  assert.equal(query({ q: "nonexistent" }).length, 0);
});
test("combined category, inclusive price and availability filters", () => {
  const result = query({ category: "sealed", min: "6", max: "125", available: "1" });
  assert.ok(result.length > 0);
  assert.ok(result.every(p => p.category === "sealed" && p.priceCents >= 600 && p.priceCents <= 12500 && p.quantity > 0));
  assert.equal(query({ min: "45.99", max: "45.99" })[0].priceCents, 4599);
  assert.equal(query({ min: "200", max: "1" }).length, 0);
});
test("category-specific condition and grading filters are relevant and composable", () => {
  const singles = query({ category: "singles", condition: "Near mint", available: "1" });
  assert.ok(singles.length > 0);
  assert.ok(singles.every(p => p.category === "singles" && p.condition === "Near mint"));
  const slabs = query({ category: "graded", company: "BGS", grade: "10" });
  assert.ok(slabs.length > 0);
  assert.ok(slabs.every(p => p.category === "graded" && p.grading.company === "BGS" && p.grading.grade === "10"));
  const state = readCatalogState({ category: "graded", condition: "Near mint", grade: "10" }, "sealed");
  assert.equal(state.category, "sealed"); assert.equal(state.condition, ""); assert.equal(state.grade, "");
});
test("sorts work in both price/name directions and never mutate source", () => {
  const original = products.map(p => p.id);
  for (const sort of ["price-asc", "price-desc", "name", "name-desc"]) {
    const result = query({ sort });
    for (let i = 1; i < result.length; i++) {
      const delta = sort.startsWith("price") ? result[i].priceCents - result[i - 1].priceCents : result[i].title.localeCompare(result[i - 1].title);
      assert.ok(sort.endsWith("desc") ? delta <= 0 : delta >= 0);
    }
  }
  assert.deepEqual(products.map(p => p.id), original);
});
test("malformed URL state is normalized safely", () => {
  const state = readCatalogState({ category: "bad", sort: "toString", min: "Infinity", max: "-2", q: ["bad", "array"], available: "yes" });
  assert.equal(state.category, "all"); assert.equal(state.sort, "featured"); assert.equal(state.min, undefined); assert.equal(state.max, undefined); assert.equal(state.q, ""); assert.equal(state.available, false);
  assert.equal(readCatalogState({ min: "1.234" }).min, undefined);
});
test("USD formatting preserves cents and zero", () => {
  assert.equal(formatPrice({ priceCents: 1250, currency: "USD" }), "$12.50");
  assert.equal(formatPrice({ priceCents: 0, currency: "USD" }), "$0.00");
});

test("game filtering and data-derived sets/grades accept new games without a code registry", async () => {
  const { catalogOptions } = await import("../src/lib/catalog/query.ts");
  assert.equal(query({ game: "dragon-ball-z" }).length, 3);
  assert.equal(query({ game: "pokemon" }).length, 21);
  assert.equal(query({ game: "unlisted" }).length, 0);
  const slab = products.find(p => p.category === "graded")!;
  assert.equal(slab.category, "graded");
  if (slab.category !== "graded") return;
  const added = { ...slab, game: { id: "new-game", name: "New Game" }, set: "New Set", grading: { ...slab.grading, grade: "9.5" } };
  const state = readCatalogState({ category: "graded", game: "new-game", set: "New Set", grade: "9.5" });
  assert.deepEqual(queryProducts([added], state), [added]);
  assert.deepEqual(catalogOptions([added], state), { games: [added.game], sets: ["New Set"], grades: ["9.5"] });
});
test("confirmed category labels and all five single conditions; sealed ignores set/grade/condition", async () => {
  const { categoryLabels, conditionLabels } = await import("../src/lib/catalog/model.ts");
  assert.deepEqual([categoryLabels.singles, categoryLabels.graded, categoryLabels.sealed], ["Singles", "Slabs", "Sealed"]);
  assert.deepEqual(Object.values(conditionLabels), ["NM", "LP", "MP", "HP", "DMG"]);
  assert.equal(query({ category: "sealed", set: "missing", grade: "9", condition: "Damaged" }).length, 8);
  assert.equal(query({ category: "singles", game: "dragon-ball-z", set: "Fictional DBZ demo set" }).length, 1);
});
