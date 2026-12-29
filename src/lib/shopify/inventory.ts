import type { Variant } from './types.ts';

// Physical stock caps the UI even when Shopify permits overselling. Unknown
// counts remain unknown; Shopify still validates every mutation.
export function inventory(variant: Pick<Variant, 'availableForSale' | 'currentlyNotInStock' | 'quantityAvailable'>) {
    const quantity = Number.isSafeInteger(variant.quantityAvailable) && variant.quantityAvailable !== null
        ? Math.max(0, variant.quantityAvailable) : null;
    const stock = quantity === null ? 'Stock quantity not provided' : `${quantity} in stock`;
    if (!variant.availableForSale)
        return { quantity, limit: 0, label: `Unavailable · ${stock}` };
    if (variant.currentlyNotInStock || quantity === 0)
        return { quantity, limit: 0, label: `Currently out of stock · ${stock}` };
    return { quantity, limit: quantity, label: `Available · ${stock}` };
}

export function quantityLimit(variant: Parameters<typeof inventory>[0], inCart = 0) {
    const { limit } = inventory(variant);
    if (limit === 0) return 0;
    return Math.min(99, limit === null ? 99 : Math.max(0, limit - inCart));
}
