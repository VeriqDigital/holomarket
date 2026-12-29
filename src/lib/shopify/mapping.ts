import type { LiveProduct, Money, ShopifyProduct } from './types.ts';
import { readMerchandising } from './metafields.ts';
export function safeImageUrl(url?: string) {
    try {
        const parsed = new URL(url ?? '');
        return parsed.protocol === 'https:' && parsed.hostname === 'cdn.shopify.com' && !parsed.username && !parsed.password ? parsed.href : null;
    }
    catch {
        return null;
    }
}
export function mapProduct(product: ShopifyProduct): LiveProduct {
    const { metafields, ...publicProduct } = product;
    return { ...publicProduct, metadata: readMerchandising(metafields), category: product.productType === 'Card Singles' ? 'singles' : product.productType === 'Sealed Products' ? 'sealed' : null,
        image: safeImageUrl(product.featuredImage?.url) ? product.featuredImage : null,
        variants: { ...product.variants, nodes: product.variants.nodes.map(v => ({ ...v, image: safeImageUrl(v.image?.url) ? v.image : null })) },
    };
}
export function money(value: Money) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: value.currencyCode }).format(Number(value.amount)); }
export function selectVariant(product: LiveProduct, value?: string) {
    if (value)
        return product.variants.nodes.find(v => v.id === value || v.id.split('/').at(-1) === value);
    return product.variants.nodes.find(v => v.availableForSale) ?? product.variants.nodes[0];
}
