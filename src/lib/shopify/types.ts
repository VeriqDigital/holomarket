export type Money = {
    amount: string;
    currencyCode: string;
};
export type PageInfo = {
    hasNextPage: boolean;
    endCursor: string | null;
};
export type Connection<T> = {
    nodes: T[];
    pageInfo: PageInfo;
};
export type ShopifyImage = {
    url: string;
    altText: string | null;
    width: number | null;
    height: number | null;
};
export type Variant = {
    id: string;
    title: string;
    selectedOptions: {
        name: string;
        value: string;
    }[];
    price: Money;
    availableForSale: boolean;
    currentlyNotInStock: boolean;
    quantityAvailable: number | null;
    image: ShopifyImage | null;
};
export type ShopifyProduct = {
    id: string;
    handle: string;
    title: string;
    productType: string;
    vendor: string;
    description: string;
    availableForSale: boolean;
    priceRange: {
        minVariantPrice: Money;
        maxVariantPrice: Money;
    };
    featuredImage: ShopifyImage | null;
    options: {
        name: string;
        values: string[];
    }[];
    variants: Connection<Variant>;
    collections: {
        nodes: {
            handle: string;
            title: string;
        }[];
    };
    metafields?: (import('./metafields.ts').PublicMetafield | null)[];
};
export type LiveProduct = Omit<ShopifyProduct, 'featuredImage' | 'metafields'> & {
    image: ShopifyImage | null;
    category: 'singles' | 'sealed' | null;
    metadata: ReturnType<typeof import('./metafields.ts').readMerchandising>;
};
export type ShopifyCart = {
    id: string;
    checkoutUrl: string;
    totalQuantity: number;
    cost: {
        subtotalAmount: Money;
        totalAmount: Money;
    };
    lines: Connection<{
        id: string;
        quantity: number;
        cost: {
            totalAmount: Money;
        };
        merchandise: Variant & {
            product: {
                handle: string;
                title: string;
                featuredImage: ShopifyImage | null;
            };
        };
    }>;
};
export type CartViewData = Omit<ShopifyCart, 'id' | 'checkoutUrl'> & {
    checkoutEnabled: boolean;
};
