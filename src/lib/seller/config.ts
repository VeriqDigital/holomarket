import { validEmail } from "./validation.ts";
import type { DeliverySettings } from "./delivery.ts";

export type SellerSettings = DeliverySettings & {
  origin: string;
  siteKey: string;
  secret: string;
  gatewayKey: string;
  digestKey: string;
};

export function sellerSettings(env: Record<string, string | undefined>): SellerSettings | null {
  const { SELLER_ORIGIN: origin, SELLER_FROM: from, SELLER_TO: to, RESEND_API_KEY: apiKey,
    TURNSTILE_SITE_KEY: siteKey, TURNSTILE_SECRET_KEY: secret, SELLER_GATEWAY_KEY: gatewayKey,
    SELLER_DIGEST_KEY: digestKey } = env;
  if (env.SELLER_ENABLED !== "true" || !origin || !from || !to || !apiKey || !siteKey || !secret || !gatewayKey || !digestKey) return null;
  if (!validEmail(from) || !validEmail(to) || !/^re_[a-zA-Z0-9_-]+$/.test(apiKey) ||
      !/^[a-zA-Z0-9_-]{10,100}$/.test(siteKey) || !/^[a-zA-Z0-9_-]{10,100}$/.test(secret) ||
      !/^[a-f0-9]{64}$/.test(gatewayKey) || !/^[a-f0-9]{64}$/.test(digestKey) || gatewayKey === digestKey) return null;
  try {
    const url = new URL(origin);
    if (url.origin !== origin || url.protocol !== "https:") return null;
  } catch {
    return null;
  }
  return { origin, from, to, apiKey, siteKey, secret, gatewayKey, digestKey };
}
