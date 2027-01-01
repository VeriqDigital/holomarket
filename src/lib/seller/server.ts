import "server-only";
import { sellerSettings } from "./config";

export function sellerConfig() {
  return sellerSettings(process.env);
}

export function sellerSiteKey() {
  return sellerConfig()?.siteKey ?? null;
}
