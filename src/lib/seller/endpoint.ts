import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import type { SellerSettings } from "./config.ts";
import { resendDelivery, type Delivery } from "./delivery.ts";
import { decodeRequest, maxBodyBytes, parseSubmission, type Submission } from "./request.ts";
import { invalidRequest, SubmissionError } from "./errors.ts";
import { reserveAttempt, reserveDelivery } from "./rate-limit.ts";

const unavailable = "Online submissions are currently unavailable. Your draft is still here.";
const retry = "We couldn’t confirm delivery. Keep your draft and try again shortly.";
const tooLarge = "The submission is too large. Use a CSV up to 3 MiB or shorten your notes.";
const limited = "Too many attempts. Wait a minute before trying again.";

function reply(status: number, error: string) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store", ...(status === 429 ? { "Retry-After": "60" } : {}) } });
}

function trustedClient(request: Request, settings: SellerSettings) {
  const headers = request.headers;
  // sellerSettings only enables this route on direct production Vercel.
  // Never fall back to a caller-provided forwarding chain.
  const ip = headers.get("x-vercel-forwarded-for") ?? "";
  if (headers.get("origin") !== settings.origin || headers.get("sec-fetch-site") !== "same-origin" ||
      headers.get("host") !== new URL(settings.origin).host || !isIP(ip)) return null;
  return ip;
}

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error(invalidRequest);
  // Coalesce tiny chunks so a fragmented request cannot retain millions of views.
  let buffer = Buffer.allocUnsafe(16384);
  let size = 0;
  const timeout = AbortSignal.timeout(10000);
  const cancel = () => { void reader.cancel().catch(() => {}); };
  timeout.addEventListener("abort", cancel);
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (timeout.aborted) throw new Error(invalidRequest);
      if (done) break;
      size += value.length;
      if (size > maxBodyBytes) {
        cancel();
        return null;
      }
      if (size > buffer.length) {
        const next = Buffer.allocUnsafe(Math.min(maxBodyBytes, Math.max(size, buffer.length * 2)));
        buffer.copy(next, 0, 0, size - value.length);
        buffer = next;
      }
      buffer.set(value, size - value.length);
    }
    return decodeRequest(new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, size)));
  } finally {
    timeout.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}

async function verified(settings: SellerSettings, token: string, ip: string, send: typeof fetch) {
  const response = await send("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret: settings.secret, response: token, remoteip: ip }),
    signal: AbortSignal.timeout(4000),
    redirect: "error",
    cache: "no-store",
  });
  if (!response.ok) throw new Error(unavailable);
  const result = await response.json();
  return result?.success === true && result.hostname === new URL(settings.origin).hostname && result.action === "seller_submit";
}

function digest(secret: string, submission: Submission) {
  const { type, contact, compensation } = submission;
  const hash = createHmac("sha256", secret).update(JSON.stringify([type, contact, compensation]));
  if (type === "csv") hash.update(submission.attachment);
  else hash.update(JSON.stringify(submission.cards.map(card => ({ ...card, id: undefined }))));
  return hash.digest("hex");
}

// Redis enforces the distributed limit. These bounded process-local maps
// reduce repeat work and retain only keyed digests, counters and expiry times.
export function createSellerEndpoint(send: typeof fetch = fetch, delivery?: Delivery, now = Date.now) {
  const attempts = new Map<string, { expires: number; count: number }>();
  const receipts = new Map<string, { expires: number; pending: boolean; accepted: boolean }>();
  let active = 0;

  return async (request: Request, settings: SellerSettings | null): Promise<Response> => {
    if (!settings) return reply(503, unavailable);
    const client = trustedClient(request, settings);
    if (!client) return reply(403, invalidRequest);
    if (request.headers.get("content-type") !== "application/json" || request.headers.has("content-encoding")) return reply(415, invalidRequest);
    const length = request.headers.get("content-length");
    if (length !== null && !/^\d+$/.test(length)) return reply(400, invalidRequest);
    if (Number(length) > maxBodyBytes) return reply(413, tooLarge);

    const time = now();
    const ipKey = createHmac("sha256", settings.digestKey).update(client).digest("hex");
    for (const [key, item] of attempts) if (item.expires <= time) attempts.delete(key);
    if (active >= 8 || (attempts.size >= 4096 && !attempts.has(ipKey))) return reply(429, limited);
    const rate = attempts.get(ipKey) ?? { expires: time + 60000, count: 0 };
    if (rate.count >= 5) return reply(429, limited);
    rate.count++;
    attempts.set(ipKey, rate);

    active++;
    try {
      if (!await reserveAttempt(settings, send, ipKey)) return reply(429, limited);
      let body;
      try {
        body = await readBody(request);
      } catch {
        return reply(400, invalidRequest);
      }
      if (body === null) return reply(413, tooLarge);
      let parsed;
      try {
        parsed = parseSubmission(body, time);
      } catch (error) {
        return reply(400, error instanceof SubmissionError ? error.message : invalidRequest);
      }
      if (!await verified(settings, parsed.token, client, send)) return reply(403, "Complete the security check again.");
      const key = digest(settings.digestKey, parsed.submission);
      const reference = "HM-" + key.slice(0, 16).toUpperCase();
      for (const [id, item] of receipts) if (item.expires <= time && !item.pending) receipts.delete(id);
      const receipt = receipts.get(key) ?? {
        expires: time + 86400000, pending: false, accepted: false,
      };
      if (receipt.pending) return reply(409, "Your submission is being processed. Wait before trying again.");
      if (!receipt.accepted) {
        if (receipts.size >= 4096) return reply(429, limited);
        receipts.set(key, receipt);
        receipt.pending = true;
        try {
          if (!await reserveDelivery(settings, send, now())) {
            return reply(503, "Today’s submission limit has been reached. Please try again tomorrow.");
          }
          const deliver = delivery ?? resendDelivery(settings, send);
          receipt.accepted = await deliver(parsed.submission, reference, parsed.submittedAt, key);
        } finally {
          receipt.pending = false;
          if (!receipt.accepted) receipts.delete(key);
        }
      }
      if (!receipt.accepted) return reply(503, retry);
      return Response.json({ reference }, { headers: { "Cache-Control": "no-store" } });
    } catch {
      return reply(503, retry);
    } finally {
      active--;
    }
  };
}
