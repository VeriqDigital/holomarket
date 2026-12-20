import { getProductById } from "../catalog/mock.ts";

export const CART_KEY = "holo-market-demo-cart-v1";
export type CartLine = Readonly<{ id: string; quantity: number }>;
export const EMPTY_CART: readonly CartLine[] = [];

// Persist IDs and quantities only. Current catalog prices and inventory always win.
export function normalizeCart(value: unknown): readonly CartLine[] {
  if (!Array.isArray(value)) return EMPTY_CART;
  const lines = new Map<string, number>();
  for (const item of value.slice(0, 100)) {
    if (!item || typeof item !== "object" || typeof item.id !== "string" || !Number.isSafeInteger(item.quantity) || item.quantity < 1) continue;
    const product = getProductById(item.id);
    if (!product || product.quantity < 1) continue;
    lines.set(item.id, Math.min(product.quantity, (lines.get(item.id) ?? 0) + item.quantity));
  }
  return Array.from(lines, ([id, quantity]) => ({ id, quantity }));
}
export function parseCart(raw: string | null): readonly CartLine[] {
  try { const data = JSON.parse(raw ?? "null"); return data?.version === 1 ? normalizeCart(data.lines) : EMPTY_CART; }
  catch { return EMPTY_CART; }
}
export function serializeCart(lines: readonly CartLine[]) { return JSON.stringify({ version: 1, lines: normalizeCart(lines) }); }
export function updateQuantity(lines: readonly CartLine[], id: string, quantity: number): readonly CartLine[] {
  if (!Number.isSafeInteger(quantity) || quantity < 0 || !getProductById(id)) return lines;
  return normalizeCart([...lines.filter(line => line.id !== id), { id, quantity }]);
}
export function addToCart(lines: readonly CartLine[], id: string, quantity: number): readonly CartLine[] {
  if (!Number.isSafeInteger(quantity) || quantity < 1) return lines;
  return updateQuantity(lines, id, (lines.find(line => line.id === id)?.quantity ?? 0) + quantity);
}
export function cartTotals(lines: readonly CartLine[]) {
  return normalizeCart(lines).reduce((total, line) => ({ count: total.count + line.quantity, subtotalCents: total.subtotalCents + getProductById(line.id)!.priceCents * line.quantity }), { count: 0, subtotalCents: 0 });
}
