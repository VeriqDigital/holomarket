import type { Variant } from './types.ts';

// Storefront does not expose inventoryPolicy. A positive count is a browsing
// limit, not proof that Shopify will reject a larger request.
export function inventory(variant: Pick<Variant, 'availableForSale' | 'currentlyNotInStock' | 'quantityAvailable'>) {
    const quantity = Number.isSafeInteger(variant.quantityAvailable) && variant.quantityAvailable !== null
        ? Math.max(0, variant.quantityAvailable) : null;
    const stock = quantity === null ? 'Stock quantity not provided' : `${quantity} in stock`;
    if (!variant.availableForSale)
        return { quantity, limit: 0, label: `Unavailable · ${stock}` };
    if (variant.currentlyNotInStock)
        return { quantity, limit: null, label: `Available to order · Currently out of stock${quantity === null ? '' : ` · ${stock}`}` };
    // Zero with availableForSale can also represent untracked/oversellable stock.
    return { quantity, limit: quantity && quantity > 0 ? quantity : null, label: `Available · ${stock}` };
}

export function quantityLimit(variant: Parameters<typeof inventory>[0], inCart = 0, requestMore = false) {
    const { limit } = inventory(variant);
    if (limit === 0) return 0;
    return Math.min(99, limit === null || requestMore ? 99 : Math.max(0, limit - inCart));
}
