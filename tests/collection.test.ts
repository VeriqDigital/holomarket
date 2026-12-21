import assert from "node:assert/strict";
import { test } from "node:test";
import { validateCollectionFile, collectionLimits, compensationOptions } from "../src/lib/seller/collection.ts";
test("CSV metadata accepts case-insensitive extensions and exact size limit without reading contents", () => {
  assert.equal(validateCollectionFile({ name: "demo.CSV", size: collectionLimits.fileBytes }), undefined);
  assert.match(validateCollectionFile({ name: "demo.png", size: 10 })!, /csv/);
  assert.match(validateCollectionFile({ name: "demo.csv.exe", size: 10 })!, /csv/);
  assert.match(validateCollectionFile({ name: "empty.csv", size: 0 })!, /empty/);
  assert.match(validateCollectionFile({ name: "large.csv", size: collectionLimits.fileBytes + 1 })!, /10 MB/);
});
test("compensation preferences match confirmed direction", () => {
  assert.deepEqual(compensationOptions, ["Cash", "Store credit", "No preference"]);
});
