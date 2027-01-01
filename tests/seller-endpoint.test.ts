import assert from "node:assert/strict";
import { test } from "node:test";
import { sellerSettings } from "../src/lib/seller/config.ts";
import { collectionLimits } from "../src/lib/seller/collection.ts";
import { validateCsv } from "../src/lib/seller/csv.ts";
import { createSellerEndpoint } from "../src/lib/seller/endpoint.ts";
import type { merchantMessage } from "../src/lib/seller/delivery.ts";
import { newCardDraft, emptyContact } from "../src/lib/seller/model.ts";
import { decodeRequest, maxBodyBytes, parseSubmission } from "../src/lib/seller/request.ts";

const env = {
  SELLER_ENABLED: "true", SELLER_FROM: "sender@example.test", SELLER_TO: "merchant@example.test",
  RESEND_API_KEY: "re_test", SELLER_ORIGIN: "https://shop.example.test",
  VERCEL: "1", VERCEL_ENV: "production", SELLER_ZERO_COST_CONFIRMED: "true",
  UPSTASH_REDIS_REST_URL: "https://example.upstash.io", UPSTASH_REDIS_REST_TOKEN: "synthetic_redis_token",
  SELLER_DIGEST_KEY: "b".repeat(64),
  TURNSTILE_SITE_KEY: "synthetic_site", TURNSTILE_SECRET_KEY: "synthetic_secret",
};
const settings = sellerSettings(env)!;
const contact = { ...emptyContact, firstName: "Demo", lastName: "Seller", email: "demo@example.test" };
const raw = { ...newCardDraft("raw", "test-1"), name: "Fern", quantity: 2, game: "Sample game" };
const graded = { ...newCardDraft("graded", "test-2"), name: "Grove", company: "PSA", grade: "9" };
const submittedAt = new Date().toISOString();
const common = { contact, website: "", token: "synthetic", compensation: "Cash", submittedAt };
const manual = { ...common, type: "manual", cards: [raw, graded] };
const encode = (text: string) => Buffer.from(text).toString("base64");
const csv = { ...common, type: "csv", file: { name: "test.csv", content: encode("Name,Count\nFern,2") } };

function request(data: unknown, headers: Record<string, string> = {}) {
  return new Request(settings.origin + "/api/seller", {
    method: "POST",
    headers: {
      "content-type": "application/json", origin: settings.origin, "sec-fetch-site": "same-origin",
      host: "shop.example.test", "x-vercel-forwarded-for": "192.0.2.1", ...headers,
    },
    body: typeof data === "string" ? data : JSON.stringify(data),
  });
}
const challenge = { success: true, hostname: "shop.example.test", action: "seller_submit" };
function withRedis(provider: typeof fetch, redis: typeof fetch = async () => Response.json({ result: 1 })): typeof fetch {
  return (url, options) => url === settings.redisUrl ? redis(url, options) : provider(url, options);
}
const verify = withRedis(async () => Response.json(challenge));

test("missing or unsafe configuration fails closed", async () => {
  assert.ok(settings);
  for (const key of Object.keys(env)) assert.equal(sellerSettings({ ...env, [key]: "" }), null);
  for (const bad of [{ SELLER_ENABLED: "false" }, { SELLER_ZERO_COST_CONFIRMED: "false" },
    { VERCEL_ENV: "preview" }, { VERCEL: "0" }, { SELLER_ORIGIN: "http://localhost" },
    { UPSTASH_REDIS_REST_URL: "https://example.upstash.io.evil.test" },
    { UPSTASH_REDIS_REST_URL: "http://example.upstash.io" }, { UPSTASH_REDIS_REST_TOKEN: "bad\nheader" },
    { SELLER_FROM: "sender@example.test\nBcc:bad@example.test" }, { SELLER_TO: "a@b.com,c@d.com" }]) {
    assert.equal(sellerSettings({ ...env, ...bad }), null);
  }
  let calls = 0;
  const endpoint = createSellerEndpoint(async () => { calls++; throw new Error("Unexpected fetch"); });
  for (const data of [manual, csv]) {
    const response = await endpoint(request(data), sellerSettings({ ...env, SELLER_ENABLED: "false" }));
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.doesNotMatch(await response.text(), /Fern|demo@example|synthetic/);
  }
  assert.equal(calls, 0);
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

test("single-name lists, MZ product codes and literal negative prices keep their exact cell text", () => {
  for (const [sample, expected] of [
    ['Name\n"Fern, Leaf"\nGrove', '"Name"\r\n"Fern, Leaf"\r\n"Grove"'],
    ["MZ-001,-0.50\rMZ123,-12", '"MZ-001","-0.50"\r\n"MZ123","-12"'],
    ["Card,Delta,Note\nFern,-001.20,", '"Card","Delta","Note"\r\n"Fern","-001.20",""'],
  ]) {
    assert.equal(validateCsv("sample.csv", encode(sample)).toString(), "\uFEFF" + expected + "\r\n");
  }
  for (const bad of ["one", "A;B\nC;D", "A\tB\nC\tD", "\u200b,\u200b", '""\n""', "MZ\nFern"]) {
    assert.throws(() => validateCsv("sample.csv", encode(bad)));
  }
});

test("unsafe spreadsheet cells are rejected before forwarding, including hidden prefixes", () => {
  for (const value of ["=SUM(2)", " +1", "-2+3", "-1.5*2", "-2\n", " -2", "－2", "-2e5", "@test",
    "\ttext", "\u200b=1", "＝1", "\r=1", "foo\n =1", "foo;=1", "foo\t@x", 'a",=2,"b']) {
    const cell = '"' + value.replaceAll('"', '""') + '"';
    if (value.startsWith('a"')) {
      assert.ok(validateCsv("sample.csv", encode("a,b\n" + cell + ",2")));
    } else assert.throws(() => validateCsv("sample.csv", encode("a,b\n" + cell + ",2")), /formulas/);
  }
});

test("reject unknown keys, multiple files, missing contact, spam, bad card counts and forged fields", () => {
  for (const invalid of [
    null, [], {}, { ...manual, to: "other@example.test" }, { ...manual, website: "spam" },
    { ...manual, token: "" }, { ...manual, token: "x".repeat(2049) }, { ...manual, token: "abc\n" },
    { ...manual, submittedAt: "" }, { ...manual, submittedAt: "0000-01-01T00:00:00.000Z" },
    { ...manual, submittedAt: "9999-01-01T00:00:00.000Z" }, { ...manual, submittedAt: "2026-02-30T00:00:00.000Z" },
    { ...manual, contact: { ...contact, firstName: "\u200b" } },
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
  const endpoint = createSellerEndpoint(withRedis(async (url, options) => {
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
  }));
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
  assert.ok(first.text.includes("Submitted (device time, UTC): " + submittedAt));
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

test("reject spoofed origins, untrusted IP headers, bad content types, oversized streams and malformed JSON", async () => {
  const endpoint = createSellerEndpoint(verify, async () => assert.fail("Unexpected delivery"));
  const untrusted: Record<string, string>[] = [{ origin: "https://bad.example.test" }, { "sec-fetch-site": "cross-site" },
    { host: "preview.example.test" }, { "x-vercel-forwarded-for": "bad" },
    { "x-vercel-forwarded-for": "192.0.2.1, 192.0.2.2" },
    { "x-vercel-forwarded-for": "", "x-forwarded-for": "192.0.2.1", "x-real-ip": "192.0.2.1" }];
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
    const endpoint = createSellerEndpoint(withRedis(async () => Response.json(result)), async () => assert.fail("Unexpected delivery"));
    assert.equal((await endpoint(request(manual), settings)).status, 403);
  }
});

test("reject duplicate fields and excessive JSON structure before verification", async () => {
  let calls = 0;
  const endpoint = createSellerEndpoint(withRedis(async () => { calls++; return Response.json(challenge); }));
  const duplicate = JSON.stringify(csv).replace('"file":', '"file":{},"file":');
  const duplicateContact = JSON.stringify(manual).replace('"email":', '"email":"hidden@example.test","email":');
  for (const body of [duplicate, duplicateContact, "[".repeat(100000) + "]".repeat(100000),
    "[" + "0,".repeat(100000) + "0]", '{"private-data":', '{"__proto__":{"test":1}}']) {
    const response = await endpoint(request(body, { "x-vercel-forwarded-for": "192.0.2." + (body.length % 250 + 1) }), settings);
    assert.equal(response.status, 400);
    assert.doesNotMatch(await response.text(), /private-data|hidden@example/);
  }
  assert.equal(calls, 0);
  const fifty = { ...manual, cards: Array.from({ length: 50 }, (_, index) => ({
    ...graded, id: String(index), notes: 'quoted " \\ , : { } [ ]'.repeat(20),
  })) };
  assert.deepEqual(decodeRequest(JSON.stringify(fifty)), fifty);
  assert.equal(parseSubmission(fifty).submission.type, "manual");
});

test("cell count limits dense inputs before expanding an attachment", () => {
  const row = ",".repeat(511) + "x\n";
  assert.throws(() => validateCsv("dense.csv", encode(row.repeat(977))), /500,000 cells/);
});

test("a fragmented request is decoded correctly and a provider exception cannot leak details", async () => {
  const bytes = new TextEncoder().encode(JSON.stringify(manual));
  let offset = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset === bytes.length) controller.close();
      else controller.enqueue(bytes.subarray(offset, ++offset));
    },
  });
  const incoming = new Request(request(manual), { body: stream, duplex: "half" } as RequestInit);
  const endpoint = createSellerEndpoint(verify, async () => { throw new Error("sensitive provider response"); });
  const response = await endpoint(incoming, settings);
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /sensitive|Fern|demo@example/);
});

test("rate limit is per trusted client and resets after a minute", async () => {
  let time = Date.parse(submittedAt);
  const endpoint = createSellerEndpoint(verify, async () => true, () => time);
  for (let i = 0; i < 5; i++) assert.equal((await endpoint(request(manual), settings)).status, 200);
  assert.equal((await endpoint(request(manual), settings)).status, 429);
  assert.equal((await endpoint(request(manual, { "x-vercel-forwarded-for": "192.0.2.2" }), settings)).status, 200);
  time += 60000;
  assert.equal((await endpoint(request(manual), settings)).status, 200);
});

test("separate instances share IP and aggregate limits and never send customer data to Redis", async () => {
  const counts = new Map<string, number>();
  const redis: typeof fetch = async (url, options) => {
    assert.equal(url, settings.redisUrl);
    assert.equal(new Headers(options?.headers).get("authorization"), "Bearer " + settings.redisToken);
    assert.equal(options?.redirect, "error");
    assert.ok(options?.signal);
    const body = String(options?.body);
    assert.doesNotMatch(body, /192\.0\.2\.|Fern|demo@example|synthetic|Grove/);
    const [command, script, length, ...parameters] = JSON.parse(body);
    assert.equal(command, "EVAL");
    assert.match(script, /redis.call\("EXPIRE"/);
    const keys: string[] = parameters.slice(0, length);
    const limits: number[] = parameters.slice(length, length * 2);
    if (length === 2) {
      assert.match(keys[0], /^seller:ip:[a-f0-9]{64}$/);
      assert.equal(keys[1], "seller:all");
      assert.deepEqual(limits, [5, 20]);
      assert.equal(parameters.at(-1), 60);
    } else {
      assert.match(keys[0], /^seller:delivery:\d{4}-\d{2}-\d{2}$/);
      assert.deepEqual(limits, [80]);
      assert.equal(parameters.at(-1), 172800);
    }
    if (keys.some((key, index) => (counts.get(key) ?? 0) >= limits[index])) return Response.json({ result: 0 });
    for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
    return Response.json({ result: 1 });
  };
  let deliveries = 0;
  const submit = (ip: number) => createSellerEndpoint(withRedis(verify, redis), async () => {
    deliveries++;
    return true;
  })(request(manual, { "x-vercel-forwarded-for": "192.0.2." + ip, "x-forwarded-for": "203.0.113.1" }), settings);
  const results = await Promise.all(Array.from({ length: 6 }, () => submit(1)));
  assert.deepEqual(results.map(response => response.status), [200, 200, 200, 200, 200, 429]);
  for (let ip = 2; ip <= 16; ip++) assert.equal((await submit(ip)).status, 200);
  assert.equal((await submit(17)).status, 429);
  assert.equal(deliveries, 20);
});

test("Redis quota, malformed replies and outages fail closed before verification or email", async () => {
  for (const failure of [
    () => Response.json({ error: "ERR max requests limit exceeded" }, { status: 400 }),
    () => new Response(null, { status: 429 }),
    () => Response.json({ result: 1, error: "private" }),
    () => Response.json({ result: "1" }),
    () => new Response("broken JSON"),
    () => { throw new DOMException("private timeout", "TimeoutError"); },
  ]) {
    for (const stage of [1, 2]) {
      let calls = 0;
      let challenges = 0;
      let deliveries = 0;
      const provider = withRedis(async () => {
        challenges++;
        return Response.json(challenge);
      }, async () => ++calls === stage ? failure() : Response.json({ result: 1 }));
      const endpoint = createSellerEndpoint(provider, async () => { deliveries++; return true; });
      const response = await endpoint(request(manual), settings);
      assert.equal(response.status, 503);
      assert.doesNotMatch(await response.text(), /private|reference|quota|Redis/);
      assert.equal(challenges, stage - 1);
      assert.equal(deliveries, 0);
    }
  }
});

test("the daily ceiling stops delivery and a Resend quota rejection cannot confirm a submission", async () => {
  let sends = 0;
  const provider = withRedis(async url => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json(challenge);
    sends++;
    return Response.json({ name: "daily_quota_exceeded" }, { status: 429 });
  }, async (_, options) => {
    const [, , size] = JSON.parse(String(options?.body));
    return Response.json({ result: size === 1 && sends === 0 ? 0 : 1 });
  });
  const blocked = await createSellerEndpoint(provider)(request(manual), settings);
  assert.equal(blocked.status, 503);
  assert.match(await blocked.text(), /limit/);
  assert.equal(sends, 0);
  const exhausted = await createSellerEndpoint(withRedis(async url => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json(challenge);
    sends++;
    return Response.json({ name: "monthly_quota_exceeded" }, { status: 429 });
  }))(request(manual), settings);
  assert.equal(exhausted.status, 503);
  assert.doesNotMatch(await exhausted.text(), /reference|monthly_quota_exceeded/);
  assert.equal(sends, 1);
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
  const endpoint = createSellerEndpoint(withRedis(async (url, options) => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json(challenge);
    attempts.push(new Headers(options?.headers).get("idempotency-key") + String(options?.body));
    if (attempts.length === 1) return Response.json({ error: "private data" }, { status: 500 });
    if (attempts.length === 2) return Response.json({});
    if (attempts.length === 3) throw new DOMException("private timeout", "TimeoutError");
    return Response.json({ id: "synthetic-id" });
  }));
  for (let i = 0; i < 3; i++) {
    const response = await endpoint(request({ ...manual, token: String(i) }), settings);
    assert.equal(response.status, 503);
    assert.doesNotMatch(await response.text(), /private|reference/);
  }
  assert.equal((await endpoint(request({ ...manual, token: "fresh" }), settings)).status, 200);
  assert.equal(new Set(attempts).size, 1);
});

test("separate instances retry byte-identical manual and CSV messages after an accepted send times out", async () => {
  const accepted = new Map<string, string>();
  let attempts = 0;
  const provider: typeof fetch = async (url, options) => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json(challenge);
    attempts++;
    const key = new Headers(options?.headers).get("idempotency-key")!;
    const body = String(options?.body);
    if (accepted.has(key)) {
      if (accepted.get(key) !== body) return Response.json({ name: "invalid_idempotent_request" }, { status: 409 });
      return Response.json({ id: "original-id" });
    }
    accepted.set(key, body);
    throw new DOMException("response lost after acceptance", "TimeoutError");
  };
  const time = Date.parse(submittedAt);
  const first = createSellerEndpoint(withRedis(provider), undefined, () => time);
  const second = createSellerEndpoint(withRedis(provider), undefined, () => time + 120000);
  const third = createSellerEndpoint(withRedis(provider), undefined, () => time + 180000);
  for (const [input, retry] of [
    [manual, { ...manual, cards: [{ ...raw, id: "new-ui-id" }, graded] }],
    [csv, { ...csv, file: { name: "renamed.csv", content: encode("Name,Count\r\nFern,2") } }],
  ]) {
    const lost = await first(request(input), settings);
    assert.equal(lost.status, 503);
    assert.doesNotMatch(await lost.text(), /reference|response lost/);
    const replay = await second(request({ ...retry, token: "fresh" }), settings);
    assert.equal(replay.status, 200);
    const { reference } = await replay.json();
    assert.ok([...accepted.values()].some(body => body.includes(reference)));
    const conflict = await third(request({ ...retry, token: "new", submittedAt: new Date(time + 180000).toISOString() }), settings);
    assert.equal(conflict.status, 503);
    assert.doesNotMatch(await conflict.text(), /reference|idempotent/);
  }
  assert.equal(attempts, 6);
  assert.equal(accepted.size, 2);
});

test("a timeout before acceptance and a concurrent provider conflict never cause a fresh key", async () => {
  const keys: string[] = [];
  const provider: typeof fetch = async (url, options) => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json(challenge);
    keys.push(new Headers(options?.headers).get("idempotency-key")!);
    if (keys.length === 1) throw new DOMException("network timeout", "TimeoutError");
    if (keys.length === 2) return Response.json({ name: "concurrent_idempotent_requests" }, { status: 409 });
    return Response.json({ id: "accepted" });
  };
  for (const status of [503, 503, 200]) {
    const instance = createSellerEndpoint(withRedis(provider));
    assert.equal((await instance(request({ ...manual, token: String(keys.length) }), settings)).status, status);
  }
  assert.equal(keys.length, 3);
  assert.equal(new Set(keys).size, 1);
});
