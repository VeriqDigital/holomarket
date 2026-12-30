import type { SearchParams } from '../catalog/query.ts';
import type { Connection, LiveProduct, ShopifyProduct, Variant } from './types.ts';
import { mapProduct } from './mapping.ts';
import { collectionQuery, indexQuery, productQuery, searchQuery, variantsQuery } from './queries.ts';
import { ShopifyError } from './transport.ts';
import { createReadCache } from './cache.ts';
import { scalar, selectCatalog } from './catalog-selection.ts';
export { scalar } from './catalog-selection.ts';
export type Execute = <T>(query: string, variables?: Record<string, unknown>, options?: { mutation?: boolean; fresh?: boolean }) => Promise<T>;

export function createCatalog(execute: Execute, now = Date.now) {
    const snapshot = createReadCache<LiveProduct[]>(60_000, 1, now);
    const searches = createReadCache<string[]>(60_000, 64, now);
    async function completeVariants(product: ShopifyProduct, fresh = false, read: Execute = execute) {
        let pages = 1;
        const cursors = new Set<string>();
        while (product.variants.pageInfo.hasNextPage) {
            const after = product.variants.pageInfo.endCursor;
            if (++pages > 20 || !after || cursors.has(after)) throw new ShopifyError('invalid');
            cursors.add(after);
            const more = await read<{ product: { variants: Connection<Variant> } | null }>(variantsQuery, { handle: product.handle, after }, { fresh });
            if (!more.product || !more.product.variants.nodes.length) throw new ShopifyError('invalid');
            product = { ...product, variants: { nodes: [...product.variants.nodes, ...more.product.variants.nodes], pageInfo: more.product.variants.pageInfo } };
        }
        return mapProduct(product);
    }
    async function loadIndex() {
        const started = now();
        let requests = 0;
        const read: Execute = async <T>(query: string, variables?: Record<string, unknown>) => {
            if (++requests > 120 || now() - started > 30_000) throw new ShopifyError('invalid');
            return execute<T>(query, variables, { fresh: true });
        };
        const nodes: LiveProduct[] = [];
        const cursors = new Set<string>();
        const ids = new Set<string>();
        let after: string | null = null;
        for (let page = 0; page < 40; page++) {
            if (now() - started > 30_000) throw new ShopifyError('invalid');
            const data: { products: Connection<ShopifyProduct> } = await read(indexQuery, { after });
            const connection = data.products;
            for (const p of connection.nodes) {
                if (ids.has(p.id)) throw new ShopifyError('invalid');
                ids.add(p.id);
            }
            for (let i = 0; i < connection.nodes.length; i += 4) {
                if (now() - started > 30_000) throw new ShopifyError('invalid');
                nodes.push(...await Promise.all(connection.nodes.slice(i, i + 4).map(p => completeVariants(p, true, read))));
            }
            if (!connection.pageInfo.hasNextPage) return nodes;
            after = connection.pageInfo.endCursor;
            if (!connection.nodes.length || !after || cursors.has(after)) throw new ShopifyError('invalid');
            cursors.add(after);
        }
        throw new ShopifyError('invalid');
    }
    async function nativeMatches(params: SearchParams) {
        const q = scalar(params, 'q').trim();
        const set = scalar(params, 'set');
        if (!q && !set) return undefined;
        return searches(JSON.stringify([q, set]), async () => {
            const ids: string[] = [];
            const cursors = new Set<string>();
            let after: string | null = null;
            for (let page = 0; page < 4; page++) {
                const data: { search: Connection<{ id: string }> & { totalCount: number } } = await execute(searchQuery, {
                    after, query: q ? q.split(/\s+/).slice(0, 12).map(word => JSON.stringify(word.replace(/[\u0000-\u001f]/g, ' '))).join(' AND ') : '*',
                    filters: set ? [{ productMetafield: { namespace: 'unplugged', key: 'set_name', value: set } }] : [],
                }, { fresh: true });
                if (data.search.totalCount > 1000) throw new ShopifyError('invalid');
                ids.push(...data.search.nodes.map(p => p.id));
                if (!data.search.pageInfo.hasNextPage) {
                    if (ids.length !== data.search.totalCount || new Set(ids).size !== ids.length) throw new ShopifyError('invalid');
                    return ids;
                }
                after = data.search.pageInfo.endCursor;
                if (!after || cursors.has(after) || !data.search.nodes.length) throw new ShopifyError('invalid');
                cursors.add(after);
            }
            throw new ShopifyError('invalid');
        });
    }
    return {
        async list(params: SearchParams, category?: string) {
            const [products, ranked] = await Promise.all([snapshot('published', loadIndex), nativeMatches(params)]);
            return selectCatalog(products, params, category, ranked);
        },
        async featured(): Promise<Connection<LiveProduct>> {
            const data = await execute<{ collection: { products: Connection<ShopifyProduct> } | null }>(collectionQuery, { handle: 'frontpage' });
            const products = data.collection?.products;
            const nodes: LiveProduct[] = [];
            for (let i = 0; i < (products?.nodes.length ?? 0); i += 4) nodes.push(...await Promise.all(products!.nodes.slice(i, i + 4).map(p => completeVariants(p))));
            return { nodes, pageInfo: products?.pageInfo ?? { hasNextPage: false, endCursor: null } };
        },
        async product(handle: string) {
            if (!/^[a-z0-9][a-z0-9-]{0,254}$/.test(handle)) return null;
            const data = await execute<{ product: ShopifyProduct | null }>(productQuery, { handle });
            return data.product ? completeVariants(data.product) : null;
        },
    };
}
