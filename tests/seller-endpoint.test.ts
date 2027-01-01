import assert from "node:assert/strict";
import { test } from "node:test";
import { sellerSettings } from "../src/lib/seller/config.ts";
import { collectionLimits } from "../src/lib/seller/collection.ts";
import { validateCsv } from "../src/lib/seller/csv.ts";
import { createSellerEndpoint } from "../src/lib/seller/endpoint.ts";
import type { merchantMessage } from "../src/lib/seller/delivery.ts";
import { newCardDraft, emptyContact } from "../src/lib/seller/model.ts";
import { maxBodyBytes, parseSubmission } from "../src/lib/seller/request.ts";

const env = {
  SELLER_ENABLED: "true", SELLER_FROM: "sender@example.test", SELLER_TO: "merchant@example.test",
  RESEND_API_KEY: "re_test", SELLER_ORIGIN: "https://shop.example.test",
  SELLER_GATEWAY_KEY: "a".repeat(64), SELLER_DIGEST_KEY: "b".repeat(64),
  TURNSTILE_SITE_KEY: "synthetic_site", TURNSTILE_SECRET_KEY: "synthetic_secret",
};
const settings = sellerSettings(env)!;
const contact = { ...emptyContact, firstName: "Demo", lastName: "Seller", email: "demo@example.test" };
const raw = { ...newCardDraft("raw", "test-1"), name: "Fern", quantity: 2, game: "Sample game" };
const graded = { ...newCardDraft("graded", "test-2"), name: "Grove", company: "PSA", grade: "9" };
const common = { contact, website: "", token: "synthetic", compensation: "Cash" };
const manual = { ...common, type: "manual", cards: [raw, graded] };
const encode = (text: string) => Buffer.from(text).toString("base64");
const csv = { ...common, type: "csv", file: { name: "test.csv", content: encode("Name,Count\nFern,2") } };

function request(data: unknown, headers: Record<string, string> = {}) {
  return new Request(settings.origin + "/api/seller", {
    method: "POST",
    headers: {
      "content-type": "application/json", origin: settings.origin, "sec-fetch-site": "same-origin",
      "x-seller-gateway": settings.gatewayKey, "x-seller-client-ip": "192.0.2.1", ...headers,
    },
    body: typeof data === "string" ? data : JSON.stringify(data),
  });
}
const challenge = { success: true, hostname: "shop.example.test", action: "seller_submit" };
const verify: typeof fetch = async () => Response.json(challenge);

test("missing or unsafe configuration fails closed", async () => {
  assert.ok(settings);
  for (const key of Object.keys(env)) assert.equal(sellerSettings({ ...env, [key]: "" }), null);
  for (const bad of [{ SELLER_ENABLED: "false" }, { SELLER_ORIGIN: "http://localhost" },
    { SELLER_FROM: "sender@example.test\nBcc:bad@example.test" }, { SELLER_TO: "a@b.com,c@d.com" }]) {
    assert.equal(sellerSettings({ ...env, ...bad }), null);
  }
  const endpoint = createSellerEndpoint(async () => { throw new Error("Unexpected fetch"); });
  assert.equal((await endpoint(request(manual), null)).status, 503);
});

test("CSV accepts Unicode, BOMs, quoted commas, escaped quotes and multiline values", () => {
  const sample = 'Card,Details,Count\r"花,Leaf","a""b\nnext",2\nFern,,\r\n';
  const expected = '\uFEFF"Card","Details","Count"\r\n"花,Leaf","a""b\nnext","2"\r\n"Fern","",""\r\n';
  const le = Buffer.from("\uFEFF" + sample, "utf16le");
  for (const bytes of [Buffer.from(sample), Buffer.from("\uFEFF" + sample), le, Buffer.from(le).swap16()]) {
    assert.equal(validateCsv("collection.CSV", bytes.toString("base64")).toString(), expected);
  }
  const prefix = "A,B\n".repeat(99000) + ("a".repeat(30000) + ",b\n").repeat(91);
  const limit = Buffer.from(prefix + "a".repeat(collectionLimits.fileBytes - prefix.length - 2) + ",b");
  assert.equal(limit.length, collectionLimits.fileBytes);
  assert.ok(validateCsv("large.csv", limit.toString("base64")).length > limit.length);
});

test("CSV rejects binary and executable signatures, invalid encoding, malformed rows and oversized input", () => {
  for (const bad of ["", "a,b\nx", 'a,b\n"bad,2', 'a,b\n"bad"x,2', 'a,b\nbad",2',
    'a,b\n"bad"",2', "MZ,a\nx,y", "#!/bin/sh,2", "<html>,x", "%PDF-1.0,x", "a,\u0000b",
    "a,b\n,\u0001", "a".repeat(32768) + ",b", "a,".repeat(512) + "b", "a,b\n".repeat(100001)]) {
    assert.throws(() => validateCsv("sample.csv", encode(bad)));
  }
  assert.throws(() => validateCsv("sample.csv", Buffer.from([255, 130, 44, 50]).toString("base64")));
  assert.throws(() => validateCsv("sample.csv", "!!" + csv.file.content));
  assert.throws(() => validateCsv("sample.csv", Buffer.alloc(collectionLimits.fileBytes + 1).toString("base64")), /3 MiB/);
});

test("unsafe spreadsheet cells are rejected before forwarding, including hidden prefixes", () => {
  for (const value of ["=SUM(2)", " +1", "-2", "@test", "\ttext", "\u200b=1", "＝1", "\r=1", "foo\n =1", 'a",=2,"b']) {
    const cell = '"' + value.replaceAll('"', '""') + '"';
    if (value.startsWith('a"')) {
      assert.ok(validateCsv("sample.csv", encode("a,b\n" + cell + ",2")));
    } else assert.throws(() => validateCsv("sample.csv", encode("a,b\n" + cell + ",2")), /formulas/);
  }
});

test("reject unknown keys, multiple files, missing contact, spam, bad card counts and forged fields", () => {
  for (const invalid of [
    null, [], {}, { ...manual, to: "other@example.test" }, { ...manual, website: "spam" },
    { ...manual, token: "" }, { ...manual, token: "x".repeat(2049) },
    { ...manual, contact: emptyContact }, { ...manual, contact: { ...contact, email: "" } },
    { ...manual, contact: { ...contact, email: "demo@example.test\r\nBcc: other@example.test" } },
    { ...manual, contact: { ...contact, notes: "a".repeat(1501) } },
    { ...manual, contact: { ...contact, __proto__: null, extra: true } },
    { ...manual, cards: [] }, { ...manual, cards: [raw, raw] }, { ...manual, cards: Array(51).fill(raw) },
    { ...manual, cards: [{ ...raw, quantity: 1000 }] }, { ...manual, cards: [{ ...raw, quantity: "2" }] },
    { ...manual, cards: [{ ...raw, name: "a".repeat(121) }] }, { ...manual, cards: [{ ...graded, grade: "" }] },
    { ...manual, cards: [{ ...raw, photos: [] }] }, { ...manual, cards: [null] },
    { ...csv, files: [csv.file] }, { ...csv, file: [csv.file, csv.file] },
    { ...csv, file: { ...csv.file, name: "../bad.csv" } }, { ...csv, file: { ...csv.file, name: "test.exe" } },
  ]) assert.throws(() => parseSubmission(invalid));
});

test("synthetic provider receives fixed headers, escaped manual details and a validated attachment", async () => {
  const messages: ReturnType<typeof merchantMessage>[] = [];
  const endpoint = createSellerEndpoint(async (url, options) => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
      assert.equal((options?.body as URLSearchParams).get("remoteip"), "192.0.2.1");
      return Response.json(challenge);
    }
    assert.equal(url, "https://api.resend.com/emails");
    const headers = new Headers(options?.headers);
    assert.equal(headers.get("authorization"), "Bearer re_test");
    assert.match(headers.get("idempotency-key")!, /^seller\/[0-9a-f]{64}$/);
    assert.ok(options?.signal);
    messages.push(JSON.parse(String(options?.body)));
    return Response.json({ id: "synthetic-id" });
  }, undefined, () => Date.UTC(2027, 0, 1));
  const details = { ...manual, contact: { ...contact, notes: '<img src=x onerror="x"> & test' } };
  const result = await endpoint(request(details), settings);
  assert.equal(result.status, 200);
  const { reference } = await result.json();
  assert.match(reference, /^HM-[0-9A-F]{16}$/);
  const phone = { ...contact, email: "", phone: "555-010-0001", preferred: "Phone" };
  assert.equal((await endpoint(request({ ...csv, contact: phone }), settings)).status, 200);
  assert.equal(messages.length, 2);
  const [first, second] = messages;
  assert.equal(first.from, settings.from);
  assert.deepEqual(first.to, [settings.to]);
  assert.equal(first.reply_to, contact.email);
  assert.match(first.text, /2027-01-01T00:00:00.000Z/);
  assert.ok(first.text.includes(reference));
  assert.match(first.text, /Fern \(raw\) × 2/);
  assert.match(first.text, /Grove \(graded\) × 1/);
  assert.ok(!first.html.includes("<img"));
  assert.match(first.html, /&lt;img.*&amp; test/);
  assert.equal(second.reply_to, undefined);
  assert.match(second.text, /Preferred contact: Phone/);
  assert.ok(second.attachments);
  assert.equal(second.attachments[0].filename, "collection.csv");
  assert.equal(Buffer.from(second.attachments[0].content, "base64").toString(), '\uFEFF"Name","Count"\r\n"Fern","2"\r\n');
});

test("reject spoofed origins, untrusted gateway headers, bad content types, oversized streams and malformed JSON", async () => {
  const endpoint = createSellerEndpoint(verify, async () => assert.fail("Unexpected delivery"));
  const untrusted: Record<string, string>[] = [{ origin: "https://bad.example.test" }, { "sec-fetch-site": "cross-site" },
    { "x-seller-gateway": "c".repeat(64) }, { "x-seller-client-ip": "bad" }];
  for (const headers of untrusted) {
    assert.equal((await endpoint(request(manual, headers), settings)).status, 403);
  }
  assert.equal((await endpoint(request(manual, { "content-type": "text/plain" }), settings)).status, 415);
  assert.equal((await endpoint(request(manual, { "content-length": String(maxBodyBytes + 1) }), settings)).status, 413);
  assert.equal((await endpoint(request("x".repeat(maxBodyBytes + 1)), settings)).status, 413);
  for (const body of ["{", "null", JSON.stringify({ ...manual, website: "bot" })]) {
    assert.equal((await endpoint(request(body), settings)).status, 400);
  }
});

test("Turnstile rejects wrong action, hostname, expired and reused tokens", async () => {
  for (const result of [{ ...challenge, action: "other" }, { ...challenge, hostname: "other.test" },
    { success: false, "error-codes": ["timeout-or-duplicate"] }]) {
    const endpoint = createSellerEndpoint(async () => Response.json(result), async () => assert.fail("Unexpected delivery"));
    assert.equal((await endpoint(request(manual), settings)).status, 403);
  }
});

test("rate limit is per trusted client and resets after a minute", async () => {
  let time = 0;
  const endpoint = createSellerEndpoint(verify, async () => true, () => time);
  for (let i = 0; i < 5; i++) assert.equal((await endpoint(request(manual), settings)).status, 200);
  assert.equal((await endpoint(request(manual), settings)).status, 429);
  assert.equal((await endpoint(request(manual, { "x-seller-client-ip": "192.0.2.2" }), settings)).status, 200);
  time = 60000;
  assert.equal((await endpoint(request(manual), settings)).status, 200);
});

test("concurrent and repeated attempts deliver once even when UI IDs change", async () => {
  let count = 0;
  const started = Promise.withResolvers<void>();
  const delivery = Promise.withResolvers<boolean>();
  const endpoint = createSellerEndpoint(verify, async () => {
    count++;
    started.resolve();
    return delivery.promise;
  });
  const first = endpoint(request(manual), settings);
  await started.promise;
  assert.equal((await endpoint(request({ ...manual, token: "second" }), settings)).status, 409);
  delivery.resolve(true);
  const again = await endpoint(request({ ...manual, token: "third", cards: [{ ...raw, id: "other" }, graded] }), settings);
  assert.deepEqual(await again.json(), await (await first).json());
  assert.equal(count, 1);
});

test("provider error, missing ID and timeout never produce success and retries reuse the original key and timestamp", async () => {
  const attempts: string[] = [];
  const endpoint = createSellerEndpoint(async (url, options) => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json(challenge);
    attempts.push(new Headers(options?.headers).get("idempotency-key") + String(options?.body));
    if (attempts.length === 1) return Response.json({ error: "private data" }, { status: 500 });
    if (attempts.length === 2) return Response.json({});
    if (attempts.length === 3) throw new DOMException("private timeout", "TimeoutError");
    return Response.json({ id: "synthetic-id" });
  });
  for (let i = 0; i < 3; i++) {
    const response = await endpoint(request({ ...manual, token: String(i) }), settings);
    assert.equal(response.status, 503);
    assert.doesNotMatch(await response.text(), /private|reference/);
  }
  assert.equal((await endpoint(request({ ...manual, token: "fresh" }), settings)).status, 200);
  assert.equal(new Set(attempts).size, 1);
});
