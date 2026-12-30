// Read-only performance/correctness smoke; no cart operations or secret output.
import { createCatalog } from '../src/lib/shopify/catalog.ts';
import { storefront } from '../src/lib/shopify/transport.ts';
const config = { domain: process.env.SHOPIFY_STORE_DOMAIN, version: process.env.SHOPIFY_STOREFRONT_API_VERSION, token: process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN };
let requests = 0;
const catalog = createCatalog((query, variables, options) => { requests++; return storefront(config, query, variables, options); });
async function measure(label, params, collection) {
    const before = requests, started = performance.now();
    const result = await catalog.list(params, collection);
    console.log(JSON.stringify({ label, total: result.total, shown: result.nodes.length, sets: result.options.sets.length, games: result.options.games, conditions: result.options.conditions, requests: requests - before, milliseconds: Math.round(performance.now() - started) }));
    return result;
}
try {
    const first = await measure('cold catalog', {});
    const second = await measure('warm second page', { after: first.pageInfo.endCursor });
    if (second.start !== 25 || first.nodes.some(p => second.nodes.some(s => s.id === p.id))) throw new Error();
    await measure('native set + same-variant condition/price/stock', { set: 'EX Deoxys', condition: 'Lightly Played', min: '10', max: '25', available: '1', sort: 'price-asc' });
    await measure('warm combined filter', { set: 'EX Deoxys', condition: 'Lightly Played', min: '10', max: '25', available: '1', sort: 'price-asc' });
    await measure('native keyword relevance', { q: 'Mightyena' });
    await measure('sealed collection', {}, 'sealed');
    await measure('singles collection', {}, 'singles');
    const featured = await catalog.featured();
    console.log(JSON.stringify({ featured: featured.nodes.length, totalRequests: requests }));
} catch { console.error('Read-only catalog smoke failed.'); process.exitCode = 1; }
