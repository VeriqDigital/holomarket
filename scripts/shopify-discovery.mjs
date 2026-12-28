// Read-only; invoke with node --env-file=.env.local scripts/shopify-discovery.mjs [--details].
import { metafieldFields } from '../src/lib/shopify/metafields.ts';
import { productFields } from '../src/lib/shopify/queries.ts';
const identifiers = ['set_name', 'card_game', 'card_number', 'language', 'sealed_product_type'].map(key => ({ namespace: 'unplugged', key }));
const domain = process.env.SHOPIFY_STORE_DOMAIN;
const handle = process.argv.find(arg => arg.startsWith('--handle='))?.slice(9) ?? 'crimson-invasion-booster-pack-sm-crimson-invasion';
if (!/^[a-z0-9][a-z0-9-]{0,254}$/.test(handle)) throw new Error('Invalid product handle');
if (domain !== 'ja9gnx-wq.myshopify.com') throw new Error('Unexpected or missing Shopify domain');
try {
  const response = await fetch(`https://${domain}/api/${process.env.SHOPIFY_STOREFRONT_API_VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Shopify-Storefront-Private-Token': process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN },
    body: JSON.stringify(process.argv.includes('--details') ? {
      query: `query Detail($handle: String!, $identifiers: [HasMetafieldsIdentifier!]!) { product(handle: $handle) { ${productFields.replace(metafieldFields, '')} metafields(identifiers: $identifiers) { namespace key type value reference { ... on Metaobject { type handle fields { key type value } } } } } }`,
      variables: { handle, identifiers },
    } : {query: 'query { products(first: 5) { nodes { id handle productType vendor options { name values } variants(first: 5) { nodes { id selectedOptions { name value } price { amount currencyCode } availableForSale quantityAvailable } } } pageInfo { hasNextPage } } collections(first: 20) { nodes { title handle products(first: 1) { nodes { handle } pageInfo { hasNextPage } } } pageInfo { hasNextPage } } product(handle: "crimson-invasion-booster-pack-sm-crimson-invasion") { handle } }'}),
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json();
  console.log(JSON.stringify({status: response.status, version: response.headers.get('x-shopify-api-version'), data: result.data, errors: result.errors?.map(e => ({code: e.extensions?.code ?? 'GRAPHQL_ERROR'}))}, null, 2));
} catch { console.log('Discovery network failure or timeout'); process.exitCode = 1; }
