import 'server-only';
import { storefront } from './transport';
import { createCatalog } from './catalog';
import { createHomepage } from './homepage';
export function dataMode(): 'mock' | 'shopify' {
    const mode = process.env.STOREFRONT_DATA_MODE ?? 'mock';
    if (mode !== 'mock' && mode !== 'shopify')
        throw new Error('Invalid storefront data mode');
    return mode;
}
export function checkoutEnabled() { return dataMode() === 'shopify' && process.env.SHOPIFY_CHECKOUT_ENABLED === 'true'; }
export const execute = <T>(query: string, variables?: Record<string, unknown>, options?: {
    mutation?: boolean;
    fresh?: boolean;
}) => storefront<T>({ domain: process.env.SHOPIFY_STORE_DOMAIN ?? '', token: process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN ?? '', version: process.env.SHOPIFY_STOREFRONT_API_VERSION ?? '' }, query, variables, options);
export const catalog = createCatalog(execute);
export const homepage = createHomepage(execute);
