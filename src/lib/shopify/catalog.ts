import type { SearchParams } from '../catalog/query.ts';
import type { Connection, LiveProduct, ShopifyProduct, Variant } from './types.ts';
import { mapProduct } from './mapping.ts';
import { collectionQuery, productsQuery, productQuery, variantsQuery } from './queries.ts';
import { ShopifyError } from './transport.ts';
export type Execute = <T>(query: string, variables?: Record<string, unknown>, options?: {
    mutation?: boolean;
}) => Promise<T>;
export const scalar = (params: SearchParams, name: string) => typeof params[name] === 'string' ? params[name].slice(0, 160) : '';
const quote = (value: string) => JSON.stringify(value.replace(/[\u0000-\u001f]/g, ' '));
export function catalogVariables(params: SearchParams, category?: string) {
    const terms: string[] = [];
    const q = scalar(params, 'q').trim();
    if (q)
        terms.push(...q.split(/\s+/).slice(0, 12).map(quote));
    const type = (category ?? scalar(params, 'category'));
    if (type === 'singles')
        terms.push('product_type:"Card Singles"');
    if (type === 'sealed')
        terms.push('product_type:"Sealed Products"');
    const vendor = scalar(params, 'vendor');
    if (vendor)
        terms.push(`vendor:${quote(vendor)}`);
    if (scalar(params, 'available') === '1')
        terms.push('available_for_sale:true');
    // Product search price is product-level; condition/variant price filtering is not claimed.
    for (const [name, operator] of [['min', '>='], ['max', '<=']]) {
        const value = scalar(params, name);
        if (/^\d{1,7}(\.\d{1,2})?$/.test(value))
            terms.push(`price:${operator}${value}`);
    }
    const sort = scalar(params, 'sort');
    return { after: typeof params.after === 'string' && params.after.length <= 1024 ? params.after : null, query: terms.join(' AND '), sortKey: sort.startsWith('price-') ? 'PRICE' : sort === 'name' || sort === 'name-desc' ? 'TITLE' : 'ID', reverse: sort === 'price-desc' || sort === 'name-desc' };
}
export function createCatalog(execute: Execute) {
    async function completeVariants(product: ShopifyProduct) {
        let pages = 1;
        const cursors = new Set<string>();
        while (product.variants.pageInfo.hasNextPage) {
            const after = product.variants.pageInfo.endCursor;
            if (++pages > 20 || !after || cursors.has(after))
                throw new ShopifyError('invalid');
            cursors.add(after);
            const more = await execute<{
                product: {
                    variants: Connection<Variant>;
                } | null;
            }>(variantsQuery, { handle: product.handle, after });
            if (!more.product || !more.product.variants.nodes.length)
                throw new ShopifyError('invalid');
            product = { ...product, variants: { nodes: [...product.variants.nodes, ...more.product.variants.nodes], pageInfo: more.product.variants.pageInfo } };
        }
        return mapProduct(product);
    }
    async function mappedPage(connection: Connection<ShopifyProduct>): Promise<Connection<LiveProduct>> {
        const nodes: LiveProduct[] = [];
        // Bound concurrent variant pagination while preserving Shopify's product order.
        for (let i = 0; i < connection.nodes.length; i += 4)
            nodes.push(...await Promise.all(connection.nodes.slice(i, i + 4).map(completeVariants)));
        return { nodes, pageInfo: connection.pageInfo };
    }
    return {
        async list(params: SearchParams, category?: string): Promise<Connection<LiveProduct>> {
            if ((category ?? scalar(params, 'category')) === 'graded')
                return { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } };
            const scope = category ?? scalar(params, 'category');
            if ((scope === 'singles' || scope === 'sealed') && !scalar(params, 'q').trim()) {
                const variables = catalogVariables(params, scope);
                const filters: Record<string, unknown>[] = [];
                if (scalar(params, 'vendor'))
                    filters.push({ productVendor: scalar(params, 'vendor') });
                if (scalar(params, 'available') === '1')
                    filters.push({ available: true });
                const price: Record<string, number> = {};
                for (const name of ['min', 'max'])
                    if (/^\d{1,7}(\.\d{1,2})?$/.test(scalar(params, name)))
                        price[name] = Number(scalar(params, name));
                if (Object.keys(price).length)
                    filters.push({ price });
                const data = await execute<{
                    collection: {
                        products: Connection<ShopifyProduct>;
                    } | null;
                }>(collectionQuery, { handle: scope, after: variables.after, filters, sortKey: variables.sortKey === 'ID' ? 'COLLECTION_DEFAULT' : variables.sortKey, reverse: variables.reverse });
                return mappedPage(data.collection?.products ?? { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } });
            }
            const data = await execute<{
                products: Connection<ShopifyProduct>;
            }>(productsQuery, catalogVariables(params, category));
            return mappedPage(data.products);
        },
        async featured(): Promise<Connection<LiveProduct>> {
            const data = await execute<{
                collection: {
                    products: Connection<ShopifyProduct>;
                } | null;
            }>(collectionQuery, { handle: 'frontpage' });
            return { nodes: data.collection?.products.nodes.map(mapProduct) ?? [], pageInfo: data.collection?.products.pageInfo ?? { hasNextPage: false, endCursor: null } };
        },
        async product(handle: string) {
            if (!/^[a-z0-9][a-z0-9-]{0,254}$/.test(handle))
                return null;
            const data = await execute<{
                product: ShopifyProduct | null;
            }>(productQuery, { handle });
            if (!data.product)
                return null;
            return completeVariants(data.product);
        },
    };
}
// These filters are deliberately scoped to a single Shopify cursor page, not a
// false whole-catalog count. They require no Search & Discovery configuration.
export function filterPage(products: LiveProduct[], params: SearchParams) {
    const match = (a: string | null | undefined, b: string) => !b || a?.toLocaleLowerCase() === b.toLocaleLowerCase();
    return products.filter(product => match(product.metadata.set, scalar(params, 'set'))
        && (!scalar(params, 'game') || match(product.metadata.game?.id, scalar(params, 'game')) || match(product.metadata.game?.name, scalar(params, 'game')))
        && (!scalar(params, 'condition') || product.variants.nodes.some(variant => {
            const condition = variant.selectedOptions.find(o => /^(card condition|condition)$/i.test(o.name))?.value;
            return match(condition, scalar(params, 'condition'))
                && (scalar(params, 'available') !== '1' || variant.availableForSale)
                && (!/^\d{1,7}(\.\d{1,2})?$/.test(scalar(params, 'min')) || Number(variant.price.amount) >= Number(scalar(params, 'min')))
                && (!/^\d{1,7}(\.\d{1,2})?$/.test(scalar(params, 'max')) || Number(variant.price.amount) <= Number(scalar(params, 'max')));
        })));
}
