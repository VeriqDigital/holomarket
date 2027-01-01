// Own the direct Node child on Windows, where shell-based test-server cleanup can hang.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "node:net";

if (!existsSync(".next/BUILD_ID")) throw new Error("Run npm run build before browser QA.");
const port = Number(process.env.QA_PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("QA_PORT must be a valid port number.");
const probe = createServer();
await new Promise((resolveReady, reject) => {
  probe.once("error", () => reject(new Error(`Port ${port} must be free for browser QA. Choose another QA_PORT or stop the local preview first.`)));
  probe.listen(port, () => probe.close(resolveReady));
});

const fixtures = process.env.QA_SHOPIFY_FIXTURES === '1';
const sellers = process.env.QA_SELLER_FIXTURES === '1';
if (sellers && (fixtures || process.env.QA_SHOPIFY_MODE === '1')) throw new Error('Run seller QA separately.');
if (fixtures && process.env.QA_SHOPIFY_MODE === '1') throw new Error('Fixture QA and read-only live QA must run separately.');
const serverEnv = fixtures ? { ...process.env, STOREFRONT_DATA_MODE: 'shopify', SHOPIFY_CHECKOUT_ENABLED: 'false', SHOPIFY_STORE_DOMAIN: 'ja9gnx-wq.myshopify.com', SHOPIFY_STOREFRONT_API_VERSION: '2026-10', SHOPIFY_STOREFRONT_PRIVATE_TOKEN: 'synthetic-qa-token' } : process.env;
// The fetch cache includes request headers. Isolate the failing collection
// fixture from prior successful reads without touching the local Next cache.
if (fixtures && process.env.QA_HOMEPAGE_CONTENT === 'featured-error') {
  serverEnv.SHOPIFY_STOREFRONT_PRIVATE_TOKEN = 'synthetic-qa-token-featured-error';
}
// Always override inherited seller settings, including values in local Next env files.
serverEnv.SELLER_ENABLED = 'false';
if (sellers) Object.assign(serverEnv, {
  STOREFRONT_DATA_MODE: 'mock', SHOPIFY_CHECKOUT_ENABLED: 'false', SELLER_ENABLED: 'true',
  VERCEL: '1', VERCEL_ENV: 'production', SELLER_ZERO_COST_CONFIRMED: 'true',
  SELLER_ORIGIN: 'https://seller.example.test', SELLER_FROM: 'sender@example.test',
  SELLER_TO: 'merchant@example.test', RESEND_API_KEY: 're_synthetic_qa',
  TURNSTILE_SITE_KEY: 'synthetic_site', TURNSTILE_SECRET_KEY: 'synthetic_secret',
  UPSTASH_REDIS_REST_URL: 'https://synthetic-qa.upstash.io', UPSTASH_REDIS_REST_TOKEN: 'synthetic_redis_token',
  SELLER_DIGEST_KEY: 'b'.repeat(64),
});
const preload = sellers ? 'scripts/seller-qa-fixture.mjs' : fixtures ? 'scripts/shopify-qa-fixture.mjs' : null;
const server = spawn(process.execPath, [...(preload ? ['--import', pathToFileURL(resolve(preload)).href] : []), resolve("node_modules/next/dist/bin/next"), "start", "--port", String(port)], { stdio: "inherit", env: serverEnv });
let runner;
const stopChildren = () => { runner?.kill(); server.kill(); };
process.once("SIGINT", stopChildren);
process.once("SIGTERM", stopChildren);
try {
  const deadline = Date.now() + 30_000;
  let ready = false;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error("Preview server failed to start.");
    try { ready = (await fetch(`http://localhost:${port}`, { signal: AbortSignal.timeout(1000) })).ok; } catch { /* Wait for startup. */ }
    if (ready) break;
    await delay(150);
  }
  if (!ready) throw new Error("Preview server did not respond within 30 seconds.");
  runner = spawn(process.execPath, [resolve("node_modules/@playwright/test/cli.js"), "test", ...process.argv.slice(2)], { stdio: "inherit" });
  const [code] = await once(runner, "exit");
  process.exitCode = code ?? 1;
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (server.exitCode === null && server.signalCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
  process.removeListener("SIGINT", stopChildren);
  process.removeListener("SIGTERM", stopChildren);
}
