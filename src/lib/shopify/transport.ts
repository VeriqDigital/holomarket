export type ShopifyConfig = {
    domain: string;
    token: string;
    version: string;
};
export class ShopifyError extends Error {
    readonly kind: 'configuration' | 'network' | 'http' | 'graphql' | 'throttled' | 'invalid';
    constructor(kind: ShopifyError['kind']) { super('Shopify is temporarily unavailable. Please try again.'); this.kind = kind; }
}
export function validateConfig(config: ShopifyConfig) {
    if (config.domain !== 'ja9gnx-wq.myshopify.com' || !config.token || config.version !== '2026-10')
        throw new ShopifyError('configuration');
    return config;
}
// Never propagate upstream messages, headers, request bodies or credentials to callers.
export async function storefront<T>(config: ShopifyConfig, query: string, variables: Record<string, unknown> = {}, options: {
    mutation?: boolean;
    fresh?: boolean;
    fetcher?: typeof fetch;
    wait?: (ms: number) => Promise<void>;
} = {}): Promise<T> {
    validateConfig(config);
    const fetcher = options.fetcher ?? fetch;
    const attempts = options.mutation ? 1 : 3; // Mutations are not idempotent: no automatic replay.
    for (let attempt = 0; attempt < attempts; attempt++) {
        let error: ShopifyError;
        try {
            const response = await fetcher(`https://${config.domain}/api/${config.version}/graphql.json`, {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'Shopify-Storefront-Private-Token': config.token },
                body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(8000),
                ...(options.mutation || options.fresh ? { cache: 'no-store' as const } : { next: { revalidate: 60 } }),
            });
            if (!response.ok)
                error = new ShopifyError(response.status === 429 ? 'throttled' : 'http');
            else {
                const result = await response.json();
                if (result.errors?.length)
                    error = new ShopifyError(result.errors.every((e: {
                        extensions?: {
                            code?: string;
                        };
                    }) => e.extensions?.code === 'THROTTLED') ? 'throttled' : 'graphql');
                else if (result.data)
                    return result.data as T;
                else
                    throw new ShopifyError('invalid');
            }
            if (!response.ok && response.status !== 429 && response.status < 500)
                throw error;
            if (error.kind === 'graphql')
                throw error;
        }
        catch (caught) {
            if (caught instanceof ShopifyError)
                throw caught;
            error = new ShopifyError('network');
        }
        if (attempt === attempts - 1)
            throw error;
        await (options.wait ?? (ms => new Promise(resolve => setTimeout(resolve, ms))))(250 * 2 ** attempt);
    }
    throw new ShopifyError('network');
}
