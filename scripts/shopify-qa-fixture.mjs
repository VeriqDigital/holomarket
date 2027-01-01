// Node preload used ONLY by run-browser-qa.mjs's explicit fixture invocation.
// The application has no test endpoint, environment bypass or alternate transport.
// Every Shopify request is intercepted, including unrecognized operations.
import { randomUUID } from 'node:crypto';
const fixtureToken = process.env.QA_HOMEPAGE_CONTENT === 'featured-error' ? 'synthetic-qa-token-featured-error' : 'synthetic-qa-token';
if (process.env.QA_SHOPIFY_FIXTURES !== '1' || process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN !== fixtureToken || process.env.SHOPIFY_CHECKOUT_ENABLED !== 'false')
    throw new Error('Shopify fixture preload requires isolated synthetic configuration.');

const pageInfo = { hasNextPage: false, endCursor: null };
const money = amount => ({ amount: Number(amount).toFixed(2), currencyCode: 'USD' });
const image = { url: 'https://cdn.shopify.com/s/files/synthetic-qa.png', altText: 'Synthetic product illustration', width: 400, height: 450 };
const variant = (id, quantityAvailable, extras = {}) => ({
    id: `gid://shopify/ProductVariant/${id}`, title: 'Synthetic variant',
    selectedOptions: [{ name: 'Finish', value: 'Holofoil' }, { name: 'Card Condition', value: 'Near Mint' }],
    price: money(12), availableForSale: true, currentlyNotInStock: false, quantityAvailable, image, ...extras,
});
const product = (handle, title, variants) => ({
    id: `gid://shopify/Product/${variants[0].id.split('/').at(-1)}`, handle, title,
    productType: 'Card Singles', vendor: 'Synthetic QA', description: 'Synthetic fixture, never live inventory.',
    availableForSale: variants.some(v => v.availableForSale), priceRange: { minVariantPrice: variants[0].price, maxVariantPrice: variants[0].price },
    featuredImage: image, options: [], variants: { nodes: variants, pageInfo }, collections: { nodes: [] }, metafields: [],
});
const products = [
    product('qa-single', 'Synthetic single with a longer collectible product name', [variant(101, 4)]),
    product('qa-default', 'Synthetic sealed pack', [variant(102, 1, { selectedOptions: [{ name: 'Title', value: 'Default Title' }], price: money(25), image: null })]),
    product('qa-unknown', 'Synthetic unknown inventory', [variant(103, null)]),
    product('qa-oversell', 'Synthetic available to order', [variant(104, -2, { currentlyNotInStock: true })]),
    product('qa-multiple', 'Synthetic multiple variants', [variant(105, 5), variant(106, 1, { price: money(6), selectedOptions: [{ name: 'Card Condition', value: 'Damaged' }] }), variant(107, 0, { availableForSale: false })]),
    product('qa-no-image', 'Synthetic missing image', [variant(108, 3, { image: null })]),
    product('qa-stale-stock', 'Synthetic stock changed before validation', [variant(110, 4)]),
    product('qa-zero-stock', 'Synthetic zero stock', [variant(111, 0)]),
    product('qa-read-error', 'Synthetic retrieval failure', [variant(112, 4)]),
];
products.find(p => p.handle === 'qa-no-image').featuredImage = null;
const featuredSealed = { ...products.find(p => p.handle === 'qa-default'), productType: 'Sealed Products', featuredImage: { ...image, url: 'https://cdn.shopify.com/s/files/synthetic-featured.png', width: 1200, height: 800 } };
const homeScenario = process.env.QA_HOMEPAGE_CONTENT || 'complete';
const field = value => ({ type: 'single_line_text_field', value });
const photo = (name, altText) => ({
    type: 'file_reference',
    reference: { __typename: 'MediaImage', image: { ...image, url: 'https://cdn.shopify.com/s/files/synthetic-home-' + name + '.png', altText } },
});
const home = {
    type: 'homepage_content', handle: 'homepage',
    eyebrow: field('Collector spotlight'),
    headline: field('Find your next favorite.'),
    description: { type: 'multi_line_text_field', value: 'Explore singles from across the catalog.\nChoose a card for your collection.' },
    ctaLabel: field('Browse singles'), ctaDestination: field('/collections/singles'),
    heroImage: photo('hero', 'Synthetic collection display'),
    singlesImage: photo('singles', 'Synthetic single'),
    slabsImage: photo('slabs', 'Synthetic slab'),
    sealedImage: photo('sealed', 'Synthetic pack'),
};
function homepageFixture() {
    if (homeScenario === 'missing') return null;
    if (homeScenario === 'partial') return { type: home.type, handle: home.handle, headline: home.headline, singlesImage: home.singlesImage, ctaLabel: home.ctaLabel };
    if (homeScenario === 'malformed') return {
        ...home, headline: field('<img src=x onerror=alert(1)>'), eyebrow: field('  '),
        description: field('Wrong type'), ctaDestination: field('javascript:alert(1)'),
        heroImage: photo('hero', null), singlesImage: { type: 'file_reference', reference: { __typename: 'GenericFile' } },
        slabsImage: null, sealedImage: { type: 'file_reference', reference: { __typename: 'MediaImage', image: { url: 'https://example.test/a.jpg' } } },
    };
    return home;
}
// Catalog mutation fixtures are isolated in this preload, never merchant data.
for (let i = 0; i < 55; i++) {
    const item = product(`qa-catalog-${i}`, `Synthetic catalog ${String(i).padStart(3, '0')}${i === 52 ? ' with a very long descriptive collectible title that remains completely readable on small screens' : ''}`, [variant(200 + i, i === 54 ? 0 : 2, { availableForSale: i !== 54, price: money(i + 1) })]);
    item.metafields = [{ namespace: 'unplugged', key: 'set_name', type: 'single_line_text_field', value: i >= 25 ? 'Later Set' : 'Early Set' }, { namespace: 'unplugged', key: 'card_game', type: 'metaobject_reference', value: 'synthetic', reference: { type: 'game', handle: 'synthetic', name: { value: 'Synthetic Game' } } }];
    products.push(item);
}
const carts = new Map();
const failedRetrievals = new Set();
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
    // A prefetched image must never leave the synthetic test environment.
    if (url.hostname === 'cdn.shopify.com') return new Response(null, { status: 404 });
    if (!url.hostname.endsWith('.myshopify.com')) return originalFetch(input, init);
    if (url.href !== 'https://ja9gnx-wq.myshopify.com/api/2026-10/graphql.json') throw new Error('Unexpected synthetic Shopify URL');
    if (new Headers(init.headers).get('Shopify-Storefront-Private-Token') !== fixtureToken) throw new Error('Expected synthetic token');
    const { query, variables = {} } = JSON.parse(init.body);
    const connection = nodes => ({ nodes, pageInfo });
    let data;
    if (query.startsWith('query HomepageContent(')) {
        if (variables.handle?.type !== home.type || variables.handle?.handle !== home.handle) throw new Error('Unexpected homepage handle');
        if (homeScenario === 'error') return Response.json({ errors: [{ message: 'Synthetic homepage access error' }] });
        data = { metaobject: homepageFixture() };
    }
    else if (query.startsWith('query Product(')) data = { product: products.find(p => p.handle === variables.handle) ?? null };
    else if (query.startsWith('query CatalogIndex(')) {
        const offset = Number(variables.after || 0);
        data = { products: { nodes: products.slice(offset, offset + 30), pageInfo: { hasNextPage: offset + 30 < products.length, endCursor: String(offset + 30) } } };
    }
    else if (query.startsWith('query CatalogSearch(')) {
        if (variables.query.includes('loading-fixture')) await new Promise(resolve => setTimeout(resolve, 1000));
        if (variables.query.includes('fixture-error')) return Response.json({ errors: [{ message: 'Synthetic catalog failure' }] });
        const set = variables.filters?.find(f => f.productMetafield)?.productMetafield.value;
        const words = variables.query === '*' ? [] : (variables.query.match(/"(?:[^"\\]|\\.)*"/g) || []).map(w => JSON.parse(w).toLowerCase());
        const matching = products.filter(p => (!set || p.metafields.some(f => f.key === 'set_name' && f.value === set)) && words.every(w => p.title.toLowerCase().includes(w)));
        data = { search: { ...connection(matching.map(({ id }) => ({ id }))), totalCount: matching.length } };
    }
    else if (query.startsWith('query Collection(')) {
        if (homeScenario === 'featured-error') return Response.json({ errors: [{ message: 'Synthetic collection failure' }] });
        data = { collection: { products: connection(variables.handle === 'frontpage' ? [products[0], featuredSealed] : []) } };
    }
    else if (query.startsWith('query Cart(')) {
        const cart = carts.get(variables.id) ?? null;
        if (cart?.lines.nodes.some(line => line.merchandise.product.handle === 'qa-read-error') && !failedRetrievals.has(cart.id)) {
            failedRetrievals.add(cart.id);
            return Response.json({ errors: [{ message: 'Synthetic retrieval failure' }] });
        }
        data = { cart };
    }
    else if (/^mutation (Create|Add|Update|Remove)\(/.test(query)) {
        let cart = carts.get(variables.cartId);
        if (!cart && query.startsWith('mutation Create(')) {
            cart = { id: `gid://shopify/Cart/${randomUUID()}?key=synthetic`, checkoutUrl: 'https://ja9gnx-wq.myshopify.com/cart/c/synthetic', totalQuantity: 0, cost: {}, lines: connection([]) };
        }
        if (!cart) throw new Error('Unknown synthetic cart');
        const warnings = [];
        if (variables.lineIds) cart.lines.nodes = cart.lines.nodes.filter(line => !variables.lineIds.includes(line.id));
        for (const inputLine of variables.lines ?? variables.input?.lines ?? []) {
            let line = cart.lines.nodes.find(line => inputLine.id ? line.id === inputLine.id : line.merchandise.id === inputLine.merchandiseId);
            if (!line) {
                const parent = products.find(p => p.variants.nodes.some(v => v.id === inputLine.merchandiseId));
                if (!parent) throw new Error('Unknown synthetic variant');
                line = { id: `gid://shopify/CartLine/${randomUUID()}`, quantity: 0, cost: {}, merchandise: { ...parent.variants.nodes.find(v => v.id === inputLine.merchandiseId), product: { handle: parent.handle, title: parent.title, featuredImage: parent.featuredImage } } };
                cart.lines.nodes.push(line);
            }
            const requested = inputLine.quantity + (inputLine.merchandiseId ? line.quantity : 0);
            const v = line.merchandise;
            // Model a stale catalog read without changing any live Shopify data.
            if (v.id.endsWith('/110')) v.quantityAvailable = 2;
            line.quantity = v.quantityAvailable === null || v.currentlyNotInStock ? requested : Math.min(requested, v.quantityAvailable);
            if (line.quantity !== requested) warnings.push({ code: 'MERCHANDISE_NOT_ENOUGH_STOCK', target: line.id });
            line.cost.totalAmount = money(line.quantity * Number(v.price.amount));
        }
        cart.totalQuantity = cart.lines.nodes.reduce((sum, line) => sum + line.quantity, 0);
        cart.cost = { subtotalAmount: money(cart.lines.nodes.reduce((sum, line) => sum + Number(line.cost.totalAmount.amount), 0)), totalAmount: money(cart.lines.nodes.reduce((sum, line) => sum + Number(line.cost.totalAmount.amount), 0)) };
        carts.set(cart.id, cart);
        data = { result: { cart, warnings, userErrors: [] } };
    } else throw new Error('Unrecognized synthetic Shopify operation');
    return Response.json({ data });
};
