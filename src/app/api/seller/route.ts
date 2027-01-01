import { createSellerEndpoint } from "@/lib/seller/endpoint";
import { sellerConfig } from "@/lib/seller/server";

export const runtime = "nodejs";
const submit = createSellerEndpoint();

export function POST(request: Request) {
  return submit(request, sellerConfig());
}
