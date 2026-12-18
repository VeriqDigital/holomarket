// Own the direct Node child on Windows, where shell-based test-server cleanup can hang.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "node:net";

if (!existsSync(".next/BUILD_ID")) throw new Error("Run npm run build before browser QA.");
const probe = createServer();
await new Promise((resolveReady, reject) => {
  probe.once("error", () => reject(new Error("Port 3000 must be free for browser QA. Stop the local preview first.")));
  probe.listen(3000, () => probe.close(resolveReady));
});

const server = spawn(process.execPath, [resolve("node_modules/next/dist/bin/next"), "start", "--port", "3000"], { stdio: "inherit" });
let runner;
const stopChildren = () => { runner?.kill(); server.kill(); };
process.once("SIGINT", stopChildren);
process.once("SIGTERM", stopChildren);
try {
  const deadline = Date.now() + 30_000;
  let ready = false;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error("Preview server failed to start.");
    try { ready = (await fetch("http://localhost:3000", { signal: AbortSignal.timeout(1000) })).ok; } catch { /* Wait for startup. */ }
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
