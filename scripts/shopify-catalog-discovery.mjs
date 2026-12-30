// Read-only, public merchandising discovery. Never prints credentials or raw errors.
import { productFields } from '../src/lib/shopify/queries.ts';
const domain = process.env.SHOPIFY_STORE_DOMAIN;
if (domain !== 'ja9gnx-wq.myshopify.com' || process.env.SHOPIFY_STOREFRONT_API_VERSION !== '2026-10') throw new Error('Unexpected Shopify configuration');
let requests = 0;
async function read(query, variables = {}) {
  requests++;
  const response = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Shopify-Storefront-Private-Token': process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN },
    body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(15000),
  });
  const result = await response.json();
  if (!response.ok || result.errors || !result.data) throw new Error('Read-only discovery failed');
  return result.data;
}
try {
  const started = performance.now();
  const capabilities = await read(`query { collection(handle: "singles") { products(first: 1) { filters { id label type values { label count input } } } } featured: collection(handle: "frontpage") { products(first: 24) { nodes { handle } pageInfo { hasNextPage } } } }`);
  console.log(JSON.stringify({ filters: capabilities.collection?.products.filters.map(f => ({ id: f.id, label: f.label, values: f.values.length, sample: f.values.slice(0, 2) })), featured: capabilities.featured }));
  const products = [];
  let after = null;
  for (let page = 0; page < 40; page++) {
    const data = await read(`query Discovery($after: String) { products(first: 100, after: $after, sortKey: ID) { nodes { ${productFields} } pageInfo { hasNextPage endCursor } } }`, { after });
    products.push(...data.products.nodes);
    if (!data.products.pageInfo.hasNextPage) break;
    if (!data.products.pageInfo.endCursor || data.products.pageInfo.endCursor === after || page === 39) throw new Error('Discovery bound exceeded');
    after = data.products.pageInfo.endCursor;
  }
  const counts = key => Object.fromEntries([...new Set(products.map(p => p[key]))].map(v => [v, products.filter(p => p[key] === v).length]));
  const samples = [...new Set([products.find(p => p.productType === 'Card Singles'), products.find(p => p.productType === 'Sealed Products'), products.find(p => p.variants.nodes.length > 1), products.find(p => /grad|slab/i.test(p.productType))].filter(Boolean))];
  console.log(JSON.stringify({ accessibleProducts: products.length, types: counts('productType'), vendors: counts('vendor'), multivariant: products.filter(p => p.variants.nodes.length > 1).length, incompleteVariants: products.filter(p => p.variants.pageInfo.hasNextPage).length, missingImages: products.filter(p => !p.featuredImage).length, sets: [...new Set(products.flatMap(p => p.metafields.filter(f => f?.key === 'set_name').map(f => f.value)))].length, samples: samples.map(p => ({ handle: p.handle, type: p.productType, options: p.variants.nodes.map(v => ({ options: v.selectedOptions, stock: v.quantityAvailable, price: v.price.amount })) })), requests, milliseconds: Math.round(performance.now() - started) }, null, 2));
  const native = await read(`query { search(query: "*", first: 1, types: [PRODUCT], productFilters: [{productMetafield: {namespace: "unplugged", key: "set_name", value: "EX Deoxys"}}]) { totalCount productFilters { id label } nodes { ... on Product { handle } } } }`);
  console.log(JSON.stringify({ nativeSearch: native }));
} catch { console.error('Read-only catalog discovery failed or exceeded its bounds.'); process.exitCode = 1; }
