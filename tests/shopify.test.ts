import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mapProduct, selectVariant, safeImageUrl } from '../src/lib/shopify/mapping.ts';
import { createCatalog, catalogVariables, filterPage, type Execute } from '../src/lib/shopify/catalog.ts';
import { cartMessage, createCartService, publicCart, validCheckoutUrl, validateOperation } from '../src/lib/shopify/cart.ts';
import { inventory, quantityLimit } from '../src/lib/shopify/inventory.ts';
import { cartStateReducer, initialCartState } from '../src/lib/shopify/cart-state.ts';
import { variantFields, cartFields, cartCreate, cartAdd, cartUpdate, cartRemove } from '../src/lib/shopify/queries.ts';
import { storefront, validateConfig } from '../src/lib/shopify/transport.ts';
import type { ShopifyProduct, ShopifyCart } from '../src/lib/shopify/types.ts';
const pageInfo = { hasNextPage: false, endCursor: null };
const variant = { id: 'gid://shopify/ProductVariant/1', title: 'Synthetic variant', selectedOptions: [{ name: 'Finish', value: 'Holofoil' }, { name: 'Card Condition', value: 'Near Mint' }], price: { amount: '12.34', currencyCode: 'USD' }, availableForSale: true, currentlyNotInStock: false, quantityAvailable: 2, image: null };
const product: ShopifyProduct = { id: 'gid://shopify/Product/1', handle: 'synthetic-single', title: 'Synthetic single', productType: 'Card Singles', vendor: 'Synthetic Game', description: '', availableForSale: true, priceRange: { minVariantPrice: variant.price, maxVariantPrice: variant.price }, featuredImage: null, options: [{ name: 'Finish', values: ['Holofoil'] }, { name: 'Card Condition', values: ['Near Mint', 'Damaged'] }], variants: { nodes: [variant, { ...variant, id: 'gid://shopify/ProductVariant/2', availableForSale: false, quantityAvailable: 0, selectedOptions: [{ name: 'Finish', value: 'Holofoil' }, { name: 'Card Condition', value: 'Damaged' }], price: { amount: '4.50', currencyCode: 'USD' } }], pageInfo }, collections: { nodes: [{ title: 'Singles', handle: 'singles' }] } };
const cart: ShopifyCart = { id: 'gid://shopify/Cart/synthetic?key=synthetic', checkoutUrl: 'https://ja9gnx-wq.myshopify.com/cart/c/synthetic', totalQuantity: 1, cost: { subtotalAmount: variant.price, totalAmount: variant.price }, lines: { nodes: [{ id: 'gid://shopify/CartLine/1', quantity: 1, cost: { totalAmount: variant.price }, merchandise: { ...variant, product: { handle: product.handle, title: product.title, featuredImage: null } } }], pageInfo } };
const fake = (handler: (query: string, variables?: Record<string, unknown>) => unknown): Execute => async <T>(query: string, variables?: Record<string, unknown>) => handler(query, variables) as T;
test('Shopify single mapping preserves options, selling prices, unavailability and absence of metadata/media/description', () => {
    const mapped = mapProduct(product);
    assert.equal(mapped.category, 'singles');
    assert.equal(mapped.description, '');
    assert.equal(mapped.image, null);
    assert.equal(mapped.variants.nodes[1].price.amount, '4.50');
    assert.equal(mapped.variants.nodes[1].availableForSale, false);
    assert.equal(selectVariant(mapped, '2')?.selectedOptions[1].value, 'Damaged');
    assert.equal(selectVariant(mapped, 'missing'), undefined);
    assert.equal(selectVariant(mapped)?.id, variant.id);
});
test('sealed default variant and future games need no fabricated attributes', () => {
    const mapped = mapProduct({ ...product, vendor: 'Future Game', productType: 'Sealed Products', variants: { nodes: [{ ...variant, selectedOptions: [{ name: 'Title', value: 'Default Title' }] }], pageInfo } });
    assert.equal(mapped.category, 'sealed');
    assert.equal(mapped.vendor, 'Future Game');
    assert.equal(mapped.variants.nodes.length, 1);
    assert.equal(mapProduct({ ...product, productType: 'Unknown' }).category, null);
});
test('verified unplugged metadata resolves only named public references and drops raw fields', () => {
    const mapped = mapProduct({ ...product, metafields: [
            { namespace: 'unplugged', key: 'set_name', type: 'single_line_text_field', value: 'Synthetic Set' },
            { namespace: 'unplugged', key: 'language', type: 'single_line_text_field', value: 'English' },
            { namespace: 'unplugged', key: 'card_game', type: 'metaobject_reference', value: 'synthetic-id', reference: { type: 'game', handle: 'synthetic-game', name: { value: 'Synthetic Game' }, officialName: null } },
            { namespace: 'unplugged', key: 'sealed_product_type', type: 'metaobject_reference', value: 'synthetic-id', reference: null },
            null,
        ] });
    assert.equal(mapped.metadata.set, 'Synthetic Set');
    assert.equal(mapped.metadata.game?.name, 'Synthetic Game');
    assert.equal(mapped.metadata.sealedType, null);
    assert.equal(mapped.metadata.cardNumber, null);
    assert.ok(!('metafields' in mapped));
    assert.equal(filterPage([mapped], { set: 'Synthetic Set', game: 'synthetic-game' }).length, 1);
    assert.equal(filterPage([mapped], { set: 'unknown' }).length, 0);
    assert.equal(filterPage([mapped], { condition: 'Damaged', available: '1' }).length, 0);
    assert.equal(filterPage([mapped], { condition: 'Near Mint', min: '10', available: '1' }).length, 1);
    assert.equal(filterPage([mapped], { condition: 'Near Mint', max: '5' }).length, 0);
});
test('collection browsing uses verified handles and server filters with cursors', async () => {
    const adapter = createCatalog(fake((query, variables) => {
        assert.match(query, /query Collection/);
        assert.equal(variables?.handle, 'sealed');
        assert.equal(variables?.after, 'cursor');
        assert.deepEqual(variables?.filters, [{ productVendor: 'Synthetic Game' }, { available: true }, { price: { min: 10 } }]);
        return { collection: { products: { nodes: [product], pageInfo } } };
    }));
    assert.equal((await adapter.list({ vendor: 'Synthetic Game', available: '1', min: '10', after: 'cursor' }, 'sealed')).nodes.length, 1);
});
test('image allowlist excludes arbitrary remote hosts and active content', () => {
    for (const url of ['javascript:alert(1)', 'http://cdn.shopify.com/a', 'https://cdn.shopify.com.evil.test/a', 'https://user@cdn.shopify.com/a'])
        assert.equal(safeImageUrl(url), null);
    assert.ok(safeImageUrl('https://cdn.shopify.com/s/files/synthetic.jpg'));
});
test('catalog searches and sorts on Shopify and forwards bounded cursor without page-local filtering', async () => {
    const variables = catalogVariables({ q: 'card OR vendor:evil', vendor: 'Future Game', category: 'singles', min: '1.25', max: '10', sort: 'price-desc', available: '1', after: 'cursor' });
    assert.equal(variables.sortKey, 'PRICE');
    assert.equal(variables.reverse, true);
    assert.equal(variables.after, 'cursor');
    assert.match(variables.query, /product_type:"Card Singles"/);
    assert.match(variables.query, /vendor:"Future Game"/);
    assert.match(variables.query, /"OR"/);
    assert.match(variables.query, /price:>=1.25/);
    assert.equal(catalogVariables({ after: 'a'.repeat(1025) }).after, null);
    assert.equal(catalogVariables({ min: '-2', max: 'NaN' }).query, '');
    const seen: Record<string, unknown>[] = [];
    const adapter = createCatalog(fake((_q, v) => { seen.push(v ?? {}); return { products: { nodes: [product], pageInfo: { hasNextPage: true, endCursor: 'next' } } }; }));
    const page = await adapter.list({ after: 'cursor', sort: 'name' });
    assert.equal(page.nodes[0].handle, product.handle);
    assert.equal(page.pageInfo.endCursor, 'next');
    assert.equal(seen[0].after, 'cursor');
});
test('FEATURED uses verified frontpage handle; empty collections and slabs never fall back to mocks', async () => {
    const adapter = createCatalog(fake((_q, v) => { assert.equal(v?.handle, 'frontpage'); return { collection: null }; }));
    assert.equal((await adapter.featured()).nodes.length, 0);
    assert.equal((await adapter.list({}, 'graded')).nodes.length, 0);
});
test('product invalid handles, missing records, and additional variant pages', async () => {
    let calls = 0;
    const adapter = createCatalog(fake(q => { calls++; return q.includes('query Variants') ? { product: { variants: { nodes: [product.variants.nodes[1]], pageInfo } } } : { product: { ...product, variants: { nodes: [variant], pageInfo: { hasNextPage: true, endCursor: 'next' } } } }; }));
    assert.equal(await adapter.product('../bad'), null);
    assert.equal(calls, 0);
    assert.equal((await adapter.product(product.handle))?.variants.nodes.length, 2);
    assert.equal(calls, 2);
    assert.equal(await createCatalog(fake(() => ({ product: null }))).product('missing'), null);
});
test('Shopify cart creates with variant IDs and server prices, retrieves, updates and removes', async () => {
    const calls: {
        query: string;
        variables?: Record<string, unknown>;
    }[] = [];
    const service = createCartService(fake((query, variables) => { calls.push({ query, variables }); return query.includes('query Cart') ? { cart } : { result: { cart, userErrors: [] } }; }));
    assert.equal((await service(undefined, { action: 'get' })).cart, null);
    assert.equal((await service(undefined, { action: 'add', id: variant.id, quantity: 1 })).cart?.cost.subtotalAmount.amount, '12.34');
    assert.deepEqual(calls[0].variables, { input: { lines: [{ merchandiseId: variant.id, quantity: 1 }] } });
    await service(cart.id, { action: 'add', id: variant.id, quantity: 1 });
    assert.match(calls.at(-1)!.query, /cartLinesAdd/);
    await service(cart.id, { action: 'update', id: 'gid://shopify/CartLine/1', quantity: 2 });
    assert.match(calls.at(-1)!.query, /cartLinesUpdate/);
    await service(cart.id, { action: 'remove', id: 'gid://shopify/CartLine/1' });
    assert.match(calls.at(-1)!.query, /cartLinesRemove/);
});
test('cart handles expiration, rejects invalid inputs, and reports Shopify user errors', async () => {
    const service = createCartService(fake(() => ({ cart: null })));
    assert.match((await service(cart.id, { action: 'get' })).message, /expired/);
    assert.equal((await service(cart.id, { action: 'update', id: 'gid://shopify/CartLine/1', quantity: 1 })).cart, null);
    assert.throws(() => validateOperation({ action: 'add', id: 'product-1', quantity: 1 }));
    for (const quantity of [0, -1, 100, 1.5, NaN])
        assert.throws(() => validateOperation({ action: 'add', id: variant.id, quantity }));
    await assert.rejects(createCartService(fake(() => ({ result: { cart: null, userErrors: [{ code: 'OUT_OF_STOCK' }] } })))(undefined, { action: 'add', id: variant.id, quantity: 1 }), /availability/);
});
test('server cart quantity and price adjustments remain authoritative; checkout capability is withheld', async () => {
    const adjusted = { ...cart, totalQuantity: 2, cost: { subtotalAmount: { amount: '20.00', currencyCode: 'USD' }, totalAmount: { amount: '20.00', currencyCode: 'USD' } } };
    const result = await createCartService(fake(() => ({ result: { cart: adjusted, userErrors: [], warnings: [{ code: 'MERCHANDISE_NOT_ENOUGH_STOCK' }] } })))(undefined, { action: 'add', id: variant.id, quantity: 4 });
    assert.equal(result.cart?.totalQuantity, 2);
    assert.match(result.message, /adjusted/);
    const view = publicCart(adjusted);
    assert.equal(view.checkoutEnabled, false);
    assert.ok(!('id' in view));
    assert.ok(!('checkoutUrl' in view));
    assert.equal(view.cost.subtotalAmount.amount, '20.00');
    for (const url of ['https://evil.test/cart/c/x', 'javascript:alert(1)', 'http://ja9gnx-wq.myshopify.com/cart/c/x', 'https://ja9gnx-wq.myshopify.com/elsewhere'])
        assert.equal(validCheckoutUrl(url), false);
    assert.equal(publicCart(cart, true).checkoutEnabled, true);
    assert.throws(() => publicCart({ ...cart, lines: { ...cart.lines, pageInfo: { hasNextPage: true, endCursor: 'more' } } }));
});
const config = { domain: 'ja9gnx-wq.myshopify.com', token: 'synthetic-test-token', version: '2026-10' };
test('transport validates expected host and API version, serializes fixed operations, sanitizes errors', async () => {
    assert.throws(() => validateConfig({ ...config, domain: 'evil.test' }));
    assert.throws(() => validateConfig({ ...config, token: '' }));
    assert.throws(() => validateConfig({ ...config, version: '2020-01' }));
    const result = await storefront(config, 'query Test { shop { name } }', {}, { fetcher: (async (_url, init) => { assert.equal((init?.headers as Record<string, string>)['Shopify-Storefront-Private-Token'], config.token); return Response.json({ data: { ok: true } }); }) as typeof fetch });
    assert.deepEqual(result, { ok: true });
    await assert.rejects(storefront(config, 'query Test', {}, { fetcher: (async () => Response.json({ errors: [{ message: 'sensitive upstream information' }] })) as typeof fetch }), error => error instanceof Error && !error.message.includes('sensitive'));
});
test('bounded transient read retries, timeouts/network failure and no mutation replay', async () => {
    for (const response of [() => new Response('', { status: 503 }), () => new Response('', { status: 429 }), () => Response.json({ errors: [{ extensions: { code: 'THROTTLED' } }] }), () => { throw new Error('network'); }]) {
        let calls = 0;
        const fetcher = (async () => { calls++; return response(); }) as typeof fetch;
        await assert.rejects(storefront(config, 'query Test', {}, { fetcher, wait: async () => { } }));
        assert.equal(calls, 3);
        calls = 0;
        await assert.rejects(storefront(config, 'mutation Test', {}, { fetcher, mutation: true }));
        assert.equal(calls, 1);
    }
    let calls = 0;
    await assert.rejects(storefront(config, 'query Test', {}, { fetcher: (async () => { calls++; return new Response('', { status: 401 }); }) as typeof fetch }));
    assert.equal(calls, 1);
});
test('private config stays behind server-only boundary; checkout default and cookie safeguards', () => {
    const server = readFileSync('src/lib/shopify/server.ts', 'utf8');
    assert.match(server, /import 'server-only'/);
    assert.match(server, /STOREFRONT_DATA_MODE \?\? 'mock'/);
    assert.match(server, /SHOPIFY_CHECKOUT_ENABLED === 'true'/);
    const actions = readFileSync('src/app/cart/actions.ts', 'utf8');
    assert.match(actions, /httpOnly: true/);
    assert.match(actions, /sameSite: 'lax'/);
    assert.match(actions, /if \(!checkoutEnabled\(\)\)\s+return/);
    for (const path of ['src/components/cart/shopify-cart-provider.tsx', 'src/components/catalog/live-product-detail.tsx', 'src/components/home/catalog-preview.tsx'])
        assert.doesNotMatch(readFileSync(path, 'utf8'), /SHOPIFY_STOREFRONT_PRIVATE_TOKEN|NEXT_PUBLIC_/);
});

test('variant inventory displays known quantities without inventing unknown counts or oversell policies', () => {
    assert.equal(inventory(variant).label, 'Available · 2 in stock');
    assert.equal(inventory({ ...variant, quantityAvailable: null }).label, 'Available · Stock quantity not provided');
    assert.equal(quantityLimit({ ...variant, quantityAvailable: null }), 99);
    for (const quantityAvailable of [0, -4]) {
        const backorder = { ...variant, quantityAvailable, currentlyNotInStock: true };
        assert.equal(quantityLimit(backorder), 0);
        assert.match(inventory(backorder).label, /Currently out of stock · 0 in stock/);
    }
    assert.equal(quantityLimit({ ...variant, quantityAvailable: 0 }), 0);
    assert.equal(quantityLimit({ ...variant, quantityAvailable: null, currentlyNotInStock: true }), 0);
    assert.equal(quantityLimit({ ...variant, availableForSale: false }), 0);
    assert.match(inventory({ ...variant, availableForSale: false }).label, /Unavailable/);
    for (const quantityAvailable of [NaN, Infinity, 1.2]) assert.equal(inventory({ ...variant, quantityAvailable }).quantity, null);
});

test('quantity ceilings respect physical stock, copies already in cart and the 99 operation boundary', () => {
    assert.equal(quantityLimit(variant), 2);
    assert.equal(quantityLimit(variant, 1), 1);
    assert.equal(quantityLimit(variant, 2), 0);
    assert.equal(quantityLimit(variant, 3), 0);
    assert.equal(quantityLimit({ ...variant, quantityAvailable: 120 }), 99);
    assert.equal(quantityLimit({ ...variant, availableForSale: false }), 0);
    assert.equal(quantityLimit({ ...variant, quantityAvailable: -1 }), 0);
    assert.equal(quantityLimit({ ...variant, quantityAvailable: null }, 4), 99);
    assert.doesNotThrow(() => validateOperation({ action: 'add', id: variant.id, quantity: 99 }));
});

test('an unresolved cart becomes empty only after a successful retrieval, including no prior cart', () => {
    assert.equal(initialCartState.phase, 'loading');
    assert.equal(initialCartState.pending, true);
    const absent = cartStateReducer(initialCartState, { type: 'success', cart: null, message: '' });
    assert.equal(absent.phase, 'ready');
    assert.equal(absent.pending, false);
    assert.equal(absent.cart, null);
    const empty = publicCart({ ...cart, lines: { nodes: [], pageInfo } });
    const loaded = cartStateReducer(initialCartState, { type: 'success', cart: empty, message: '' });
    assert.equal(loaded.phase, 'ready');
    assert.equal(loaded.cart?.lines.nodes.length, 0);
});

test('initial retrieval failure stays distinct from empty and retry restores loading until resolved', () => {
    const failed = cartStateReducer(initialCartState, { type: 'failure', message: 'Please refresh.' });
    assert.equal(failed.phase, 'error');
    assert.equal(failed.cart, null);
    assert.equal(failed.pending, false);
    const retry = cartStateReducer(failed, { type: 'start' });
    assert.equal(retry.phase, 'loading');
    assert.equal(retry.pending, true);
    const loaded = cartStateReducer(retry, { type: 'success', cart: publicCart(cart), message: '' });
    assert.equal(loaded.phase, 'ready');
    assert.equal(loaded.cart?.totalQuantity, 1);
});

test('refreshes and mutations retain the last successful quantities and costs until Shopify returns a replacement', () => {
    const snapshot = publicCart(cart);
    const loaded = cartStateReducer(initialCartState, { type: 'success', cart: snapshot, message: '' });
    const pending = cartStateReducer(loaded, { type: 'start' });
    assert.equal(pending.cart, snapshot);
    assert.equal(pending.phase, 'ready');
    assert.equal(pending.pending, true);
    const failed = cartStateReducer(pending, { type: 'failure', message: 'Refresh before retrying.' });
    assert.equal(failed.cart, snapshot);
    assert.equal(failed.phase, 'error');
    assert.equal(failed.cart?.cost.subtotalAmount.amount, cart.cost.subtotalAmount.amount);
    const retry = cartStateReducer(failed, { type: 'start' });
    assert.equal(retry.cart, snapshot);
    const expired = cartStateReducer(retry, { type: 'success', cart: null, message: 'Cart expired.' });
    assert.equal(expired.phase, 'ready');
    assert.equal(expired.cart, null);
});

test('cart quantity reconciliation compares requested totals with returned line quantities even without warnings', async () => {
    const service = createCartService(fake(query => query.includes('query Cart') ? { cart } : { result: { cart, userErrors: [] } }));
    const result = await service(cart.id, { action: 'add', id: variant.id, quantity: 2 });
    assert.match(result.message, /requested 3 total; 1 in your cart/);
    assert.doesNotMatch(result.message, /insufficient|out of stock/);
    const update = await service(cart.id, { action: 'update', id: cart.lines.nodes[0].id, quantity: 4 });
    assert.match(update.message, /requested 4 total; 1 in your cart/);
    const removed = { ...cart, lines: { nodes: [], pageInfo } };
    assert.match(cartMessage(cart, removed, { action: 'update', id: cart.lines.nodes[0].id, quantity: 4 }), /0 in your cart/);
});

test('only verified inventory warnings establish reasons and target the affected item', () => {
    const operation = { action: 'add' as const, id: variant.id, quantity: 1 };
    for (const [code, reason] of [['MERCHANDISE_NOT_ENOUGH_STOCK', /insufficient stock/], ['MERCHANDISE_OUT_OF_STOCK', /is out of stock/]] as const) {
        const message = cartMessage(null, cart, operation, [{ code, target: cart.lines.nodes[0].id }]);
        assert.match(message, reason);
        assert.match(message, /Synthetic single/);
        assert.doesNotMatch(message, /adjusted|gid:\/\//);
    }
    const otherLine = { ...cart.lines.nodes[0], id: 'gid://shopify/CartLine/2', merchandise: { ...cart.lines.nodes[0].merchandise, id: 'gid://shopify/ProductVariant/2', product: { ...cart.lines.nodes[0].merchandise.product, title: 'Other item' } } };
    const before = { ...cart, lines: { nodes: [...cart.lines.nodes, otherLine], pageInfo } };
    const message = cartMessage(before, cart, operation, [{ code: 'MERCHANDISE_OUT_OF_STOCK', target: otherLine.id }]);
    assert.match(message, /Other item is out of stock/);
    const unknown = cartMessage(null, cart, operation, [{ code: 'NEW_WARNING', target: 'unknown' }]);
    assert.match(unknown, /returned a cart warning/);
    assert.doesNotMatch(unknown, /adjusted|insufficient|out of stock|NEW_WARNING|unknown/);
});

test('cart snapshots allow only Shopify CDN thumbnails, including product fallback, without exposing capabilities', () => {
    const image = { url: 'https://cdn.shopify.com/s/files/synthetic.png', altText: null, width: 100, height: 120 };
    const withImage = { ...cart, lines: { nodes: [{ ...cart.lines.nodes[0], merchandise: { ...cart.lines.nodes[0].merchandise, image, product: { ...cart.lines.nodes[0].merchandise.product, featuredImage: image } } }], pageInfo } };
    assert.equal(publicCart(withImage).lines.nodes[0].merchandise.image?.url, image.url);
    const unsafe = structuredClone(withImage);
    unsafe.lines.nodes[0].merchandise.image = { ...image, url: 'https://evil.test/image.png' };
    assert.equal(publicCart(unsafe).lines.nodes[0].merchandise.image, null);
    assert.equal(publicCart(unsafe).lines.nodes[0].merchandise.product.featuredImage?.url, image.url);
});

test('product and cart queries request stock signals, thumbnail fallback and warning targets without private fields', () => {
    assert.match(variantFields, /currentlyNotInStock quantityAvailable/);
    assert.match(cartFields, /product \{ handle title featuredImage/);
    for (const query of [cartCreate, cartAdd, cartUpdate, cartRemove]) {
        assert.match(query, /warnings \{ code target \}/);
        assert.doesNotMatch(query, /inventoryPolicy|extended_data/);
    }
});
