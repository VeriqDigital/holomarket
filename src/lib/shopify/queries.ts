import { metafieldFields } from './metafields.ts';
export const moneyFields = 'amount currencyCode';
export const imageFields = 'url altText width height';
export const variantFields = `id title selectedOptions { name value } price { ${moneyFields} } availableForSale currentlyNotInStock quantityAvailable image { ${imageFields} }`;
export const productFields = `id handle title productType vendor description ${metafieldFields} availableForSale priceRange { minVariantPrice { ${moneyFields} } maxVariantPrice { ${moneyFields} } } featuredImage { ${imageFields} } options { name values } collections(first: 20) { nodes { handle title } } variants(first: 100) { nodes { ${variantFields} } pageInfo { hasNextPage endCursor } }`;
export const productsQuery = `query Catalog($after: String, $query: String, $sortKey: ProductSortKeys, $reverse: Boolean) { products(first: 24, after: $after, query: $query, sortKey: $sortKey, reverse: $reverse) { nodes { ${productFields} } pageInfo { hasNextPage endCursor } } }`;
// Cache merchandising only; descriptions are fetched on product pages.
export const indexQuery = `query CatalogIndex($after: String) { products(first: 100, after: $after, sortKey: ID) { nodes { ${productFields.replace('description ', '')} } pageInfo { hasNextPage endCursor } } }`;
export const searchQuery = `query CatalogSearch($after: String, $query: String!, $filters: [ProductFilter!]) { search(first: 250, after: $after, query: $query, types: [PRODUCT], unavailableProducts: SHOW, productFilters: $filters, sortKey: RELEVANCE) { totalCount nodes { ... on Product { id } } pageInfo { hasNextPage endCursor } } }`;
export const collectionQuery = `query Collection($handle: String!, $after: String, $filters: [ProductFilter!], $sortKey: ProductCollectionSortKeys, $reverse: Boolean) { collection(handle: $handle) { products(first: 24, after: $after, filters: $filters, sortKey: $sortKey, reverse: $reverse) { nodes { ${productFields} } pageInfo { hasNextPage endCursor } } } }`;
export const productQuery = `query Product($handle: String!) { product(handle: $handle) { ${productFields} } }`;
export const variantsQuery = `query Variants($handle: String!, $after: String) { product(handle: $handle) { variants(first: 100, after: $after) { nodes { ${variantFields} } pageInfo { hasNextPage endCursor } } } }`;
export const cartFields = `id checkoutUrl totalQuantity cost { subtotalAmount { ${moneyFields} } totalAmount { ${moneyFields} } } lines(first: 100) { nodes { id quantity cost { totalAmount { ${moneyFields} } } merchandise { ... on ProductVariant { ${variantFields} product { handle title featuredImage { ${imageFields} } } } } } pageInfo { hasNextPage endCursor } }`;
export const cartQuery = `query Cart($id: ID!) { cart(id: $id) { ${cartFields} } }`;
export const cartCreate = `mutation Create($input: CartInput!) { cartCreate(input: $input) { cart { ${cartFields} } userErrors { code message } warnings { code target } } }`;
export const cartAdd = `mutation Add($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${cartFields} } userErrors { code message } warnings { code target } } }`;
export const cartUpdate = `mutation Update($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${cartFields} } userErrors { code message } warnings { code target } } }`;
export const cartRemove = `mutation Remove($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${cartFields} } userErrors { code message } warnings { code target } } }`;
