import { validEmail } from "./validation.ts";
import type { DeliverySettings } from "./delivery.ts";

export type SellerSettings = DeliverySettings & {
  origin: string;
  siteKey: string;
  secret: string;
  redisUrl: string;
  redisToken: string;
  digestKey: string;
};

export function sellerSettings(env: Record<string, string | undefined>): SellerSettings | null {
  const { SELLER_ORIGIN: origin, SELLER_FROM: from, SELLER_TO: to, RESEND_API_KEY: apiKey,
    TURNSTILE_SITE_KEY: siteKey, TURNSTILE_SECRET_KEY: secret,
    UPSTASH_REDIS_REST_URL: redisUrl, UPSTASH_REDIS_REST_TOKEN: redisToken,
    SELLER_DIGEST_KEY: digestKey } = env;
  // Only direct production Vercel requests have the platform IP guarantee.
  if (env.VERCEL !== "1" || env.VERCEL_ENV !== "production" ||
      env.SELLER_ENABLED !== "true" || env.SELLER_ZERO_COST_CONFIRMED !== "true") return null;
  if (!origin || !from || !to || !apiKey || !siteKey || !secret || !redisUrl || !redisToken || !digestKey) return null;
  if (!validEmail(from) || !validEmail(to) || !/^re_[a-zA-Z0-9_-]+$/.test(apiKey) ||
      !/^[a-zA-Z0-9_-]{10,100}$/.test(siteKey) || !/^[a-zA-Z0-9_-]{10,100}$/.test(secret) ||
      !/^https:\/\/[a-z0-9-]+\.upstash\.io\/?$/.test(redisUrl) || !/^[\x21-\x7e]{1,2048}$/.test(redisToken) ||
      !/^[a-f0-9]{64}$/.test(digestKey)) return null;
  try {
    const url = new URL(origin);
    if (url.origin !== origin || url.protocol !== "https:") return null;
  } catch {
    return null;
  }
  return { origin, from, to, apiKey, siteKey, secret, redisUrl, redisToken, digestKey };
}
