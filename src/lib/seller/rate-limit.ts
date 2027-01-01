import type { SellerSettings } from "./config.ts";

// Check all counters before spending any slots. A single Redis script keeps
// concurrent instances from racing between the check and the increment.
const reserve = `
for i, key in ipairs(KEYS) do
  local count = tonumber(redis.call("GET", key) or "0")
  if count >= tonumber(ARGV[i]) then return 0 end
end
for _, key in ipairs(KEYS) do
  if redis.call("INCR", key) == 1 then
    redis.call("EXPIRE", key, tonumber(ARGV[#ARGV]))
  end
end
return 1
`;

async function reserveSlots(settings: SellerSettings, send: typeof fetch, keys: string[], limits: number[], ttl: number) {
  const response = await send(settings.redisUrl, {
    method: "POST",
    headers: { Authorization: "Bearer " + settings.redisToken, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", reserve, keys.length, ...keys, ...limits, ttl]),
    signal: AbortSignal.timeout(2000),
    cache: "no-store",
    redirect: "error",
  });
  if (!response.ok) throw new Error("Seller limiter unavailable");
  const data = await response.json();
  if (!data || Object.keys(data).length !== 1 || (data.result !== 0 && data.result !== 1)) {
    throw new Error("Invalid seller limiter response");
  }
  return data.result === 1;
}

export function reserveAttempt(settings: SellerSettings, send: typeof fetch, ipKey: string) {
  return reserveSlots(settings, send, ["seller:ip:" + ipKey, "seller:all"], [5, 20], 60);
}

export function reserveDelivery(settings: SellerSettings, send: typeof fetch, now: number) {
  // Count attempted sends, including ambiguous failures. Reserve below the
  // provider's daily ceiling and leave room for a 31-day billing period.
  const day = new Date(now).toISOString().slice(0, 10);
  return reserveSlots(settings, send, ["seller:delivery:" + day], [80], 172800);
}
