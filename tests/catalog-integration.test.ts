import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog, type Execute } from '../src/lib/shopify/catalog.ts';
import { catalogOptions, filterProducts, selectCatalog, CatalogCursorError } from '../src/lib/shopify/catalog-selection.ts';
import { createReadCache } from '../src/lib/shopify/cache.ts';
import { mapProduct } from '../src/lib/shopify/mapping.ts';
import type { ShopifyProduct, Variant } from '../src/lib/shopify/types.ts';
const pageInfo = { hasNextPage: false, endCursor: null };
const v = (id: number, condition = 'Near Mint', amount = '10', quantity: number | null = 1): Variant => ({ id: `gid://shopify/ProductVariant/${id}`, title: condition, selectedOptions: [{ name: 'Card Condition', value: condition }], price: { amount, currencyCode: 'USD' }, availableForSale: quantity !== 0, currentlyNotInStock: false, quantityAvailable: quantity, image: null });
const p = (id: number): ShopifyProduct => ({ id: `gid://shopify/Product/${id}`, handle: `synthetic-${id}`, title: `Synthetic ${String(id).padStart(3, '0')}`, productType: 'Card Singles', vendor: 'Synthetic', description: '', availableForSale: true, priceRange: { minVariantPrice: v(id).price, maxVariantPrice: v(id).price }, featuredImage: null, options: [], variants: { nodes: [v(id)], pageInfo }, collections: { nodes: [] }, metafields: [{ namespace: 'unplugged', key: 'set_name', type: 'single_line_text_field', value: id > 100 ? 'Later Set' : 'Early Set' }] });
const products = Array.from({ length: 130 }, (_, i) => p(i + 1));
function fixture(onCall?: (query: string, vars: Record<string, unknown>) => void): Execute {
    return async <T>(query: string, vars: Record<string, unknown> = {}) => {
        onCall?.(query, vars);
        if (query.includes('query CatalogSearch')) return { search: { nodes: products.filter(p => p.metafields?.[0]?.value === 'Later Set').map(({ id }) => ({ id })), totalCount: 30, pageInfo } } as T;
        const offset = vars.after ? Number(vars.after) : 0;
        return { products: { nodes: products.slice(offset, offset + 100), pageInfo: { hasNextPage: offset === 0, endCursor: offset === 0 ? '100' : null } } } as T;
    };
}
test('whole-catalog filters find products beyond the first upstream and customer pages', async () => {
    let calls = 0;
    const catalog = createCatalog(fixture(() => calls++));
    const result = await catalog.list({ set: 'Later Set', condition: 'Near Mint', min: '9', max: '11', available: '1', sort: 'name' });
    assert.equal(result.total, 30);
    assert.equal(result.nodes[0].id, products[100].id);
    assert.equal(result.nodes.length, 24);
    assert.equal(calls, 3);
    const next = await catalog.list({ set: 'Later Set', condition: 'Near Mint', min: '9', max: '11', available: '1', sort: 'name', after: result.pageInfo.endCursor });
    assert.equal(next.nodes.length, 6);
    assert.equal(next.start, 25);
    assert.equal(next.previous, '');
    assert.equal(calls, 3, 'warm browsing makes no Shopify requests');
    assert.equal((await catalog.list({}, 'graded')).total, 0);
});
test('condition, price and availability must match the same physically purchasable variant', () => {
    const mixed = mapProduct({ ...p(1), variants: { nodes: [v(1, 'Near Mint', '40'), v(2, 'Damaged', '5', 0), v(3, 'Lightly Played', '10')], pageInfo } });
    assert.equal(filterProducts([mixed], { condition: 'Near Mint', max: '15' }).length, 0);
    assert.equal(filterProducts([mixed], { condition: 'Damaged' }).length, 0);
    assert.equal(filterProducts([mixed], { condition: 'Lightly Played', min: '8', max: '15', available: '1' }).length, 1);
    const backorder = mapProduct({ ...p(2), variants: { nodes: [{ ...v(4), currentlyNotInStock: true }], pageInfo } });
    assert.equal(filterProducts([backorder], { available: '1' }).length, 0);
    const unknown = mapProduct({ ...p(3), variants: { nodes: [v(5, 'Near Mint', '10', null)], pageInfo } });
    assert.equal(filterProducts([unknown], { available: '1' }).length, 1);
});
test('options use real mapped metadata and purchasable options, never product-level possible values', () => {
    const mapped = mapProduct({ ...p(1), options: [{ name: 'Card Condition', values: ['Invented', 'Damaged'] }], variants: { nodes: [v(1), v(2, 'Damaged', '5', 0)], pageInfo } });
    assert.deepEqual(catalogOptions([mapped]).conditions, ['Near Mint']);
    assert.deepEqual(catalogOptions([mapped]).sets, ['Early Set']);
    assert.deepEqual(catalogOptions([mapped]).games, []);
    assert.equal(mapped.image, null);
    assert.equal(filterProducts([mapped], { game: 'unknown' }).length, 0);
});
test('sorting is deterministic across pages and cursors reject other selections or changed inventory', () => {
    const mapped = products.map(mapProduct);
    for (const sort of ['name', 'name-desc', 'price-asc', 'price-desc', 'featured']) {
        const first = selectCatalog(mapped, { sort });
        const next = selectCatalog(mapped, { sort, after: first.pageInfo.endCursor });
        assert.equal(new Set([...first.nodes, ...next.nodes].map(p => p.id)).size, 48);
        assert.throws(() => selectCatalog(mapped, { sort, game: 'changed', after: first.pageInfo.endCursor }), CatalogCursorError);
        assert.throws(() => selectCatalog(mapped.slice(1), { sort, after: first.pageInfo.endCursor }), CatalogCursorError);
    }
    for (const after of ['invalid', 'a'.repeat(1025), Buffer.from('["x",-24]').toString('base64url')]) assert.throws(() => selectCatalog(mapped, { after }), CatalogCursorError);
    assert.equal(selectCatalog(mapped, { min: '20', max: '10' }).total, 0);
    assert.equal(selectCatalog(mapped, {}, undefined, [mapped[9].id, mapped[0].id]).nodes[0].id, mapped[9].id);
});
test('cache coalesces readers, expires without stale fallback, limits keys and recovers after failures', async () => {
    let now = 0, calls = 0;
    const cache = createReadCache<number>(60, 2, () => now);
    const read = async () => ++calls;
    assert.deepEqual(await Promise.all([cache('one', read), cache('one', read)]), [1, 1]);
    assert.equal(await cache('one', read), 1);
    now = 61;
    await assert.rejects(cache('one', async () => { throw new Error('upstream'); }));
    await assert.rejects(cache('one', read));
    now += 5001;
    assert.equal(await cache('one', read), 2);
    await cache('two', read); await cache('three', read);
    assert.equal(await cache('one', read), 5, 'capacity evicts oldest settled entry');
});
test('catalog refresh discovers additions and deletions without a rebuild, and coalesces calls', async () => {
    let now = 0, reads = 0;
    let items = [p(1)];
    const execute: Execute = async <T>() => { reads++; return { products: { nodes: items, pageInfo } } as T; };
    const catalog = createCatalog(execute, () => now);
    await Promise.all([catalog.list({}), catalog.list({})]);
    assert.equal(reads, 1);
    items = [p(2), p(3)]; now = 60_001;
    assert.equal((await catalog.list({})).total, 2);
    assert.equal(reads, 2);
});
test('broken pagination, upstream failures and native search limits fail closed', async () => {
    const broken: Execute = async <T>() => ({ products: { nodes: [p(1)], pageInfo: { hasNextPage: true, endCursor: 'repeat' } } }) as T;
    await assert.rejects(createCatalog(broken).list({}));
    const errors: Execute = async () => { throw new Error('upstream'); };
    await assert.rejects(createCatalog(errors).list({}));
    const over: Execute = async <T>(query: string) => (query.includes('CatalogSearch') ? { search: { nodes: [], totalCount: 1001, pageInfo } } : { products: { nodes: [], pageInfo } }) as T;
    await assert.rejects(createCatalog(over).list({ q: 'broad' }));
});
test('discovery stops at its page and request budgets instead of publishing partial results', async () => {
    let pages = 0;
    const many: Execute = async <T>() => ({ products: { nodes: [p(++pages)], pageInfo: { hasNextPage: true, endCursor: String(pages) } } }) as T;
    await assert.rejects(createCatalog(many).list({}));
    assert.equal(pages, 40);
    let calls = 0;
    const variants: Execute = async <T>(query: string) => {
        calls++;
        if (query.includes('query Variants')) return { product: { variants: { nodes: [v(calls)], pageInfo } } } as T;
        return { products: { nodes: Array.from({ length: 100 }, (_, i) => ({ ...p(calls * 100 + i), variants: { nodes: [v(i)], pageInfo: { hasNextPage: true, endCursor: 'variants' } } })), pageInfo: { hasNextPage: true, endCursor: String(calls) } } } as T;
    };
    await assert.rejects(createCatalog(variants).list({}));
    assert.equal(calls, 120);
});
test('price ordering uses the selected condition variant; category options omit unrelated conditions', () => {
    const first = mapProduct({ ...p(1), variants: { nodes: [v(1, 'Near Mint', '50'), v(2, 'Damaged', '1')], pageInfo } });
    const second = mapProduct({ ...p(2), variants: { nodes: [v(3, 'Near Mint', '20')], pageInfo } });
    assert.equal(selectCatalog([first, second], { condition: 'Near Mint', sort: 'price-asc' }).nodes[0].id, second.id);
    assert.equal(selectCatalog([first, second], { condition: 'Near Mint', sort: 'price-desc' }).nodes[0].id, first.id);
    const sealed = mapProduct({ ...p(3), productType: 'Sealed Products', variants: { nodes: [{ ...v(4), selectedOptions: [] }], pageInfo } });
    assert.deepEqual(selectCatalog([first, sealed], {}, 'sealed').options.conditions, []);
});
test('native keyword candidates paginate completely and retain relevance before customer pagination', async () => {
    const items = Array.from({ length: 310 }, (_, i) => p(i + 1));
    const ranked = [...items].reverse();
    let searchCalls = 0;
    const execute: Execute = async <T>(query: string, variables: Record<string, unknown> = {}) => {
        const offset = Number(variables.after || 0);
        if (query.includes('CatalogSearch')) {
            searchCalls++;
            return { search: { nodes: ranked.slice(offset, offset + 250).map(({ id }) => ({ id })), totalCount: 310, pageInfo: { hasNextPage: !offset, endCursor: '250' } } } as T;
        }
        return { products: { nodes: items.slice(offset, offset + 100), pageInfo: { hasNextPage: offset + 100 < items.length, endCursor: String(offset + 100) } } } as T;
    };
    const catalog = createCatalog(execute);
    const first = await catalog.list({ q: 'Synthetic' });
    assert.equal(first.total, 310);
    assert.equal(first.nodes[0].id, ranked[0].id);
    const second = await catalog.list({ q: 'Synthetic', after: first.pageInfo.endCursor });
    assert.equal(second.nodes[0].id, ranked[24].id);
    assert.equal(searchCalls, 2);
});
