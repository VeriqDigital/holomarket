import { createHash } from 'node:crypto';
import type { SearchParams } from '../catalog/query.ts';
import type { LiveProduct, Variant } from './types.ts';
import { inventory } from './inventory.ts';

export const filterKeys = ['q', 'category', 'vendor', 'game', 'set', 'condition', 'min', 'max', 'available', 'sort'] as const;
export const scalar = (params: SearchParams, name: string) => typeof params[name] === 'string' ? params[name].slice(0, 160) : '';
export const optionValue = (variant: Variant, name: 'condition' | 'finish') => variant.selectedOptions.find(o => (name === 'condition' ? /^(card condition|condition)$/i : /^finish$/i).test(o.name))?.value;
export const purchasable = (variant: Variant) => inventory(variant).limit !== 0;
const equal = (a: string | null | undefined, b: string) => !b || a?.toLocaleLowerCase() === b.toLocaleLowerCase();
const price = (params: SearchParams, key: string) => /^\d{1,7}(\.\d{1,2})?$/.test(scalar(params, key)) ? Number(scalar(params, key)) : undefined;

export function matchingVariants(product: LiveProduct, params: SearchParams) {
    const min = price(params, 'min'), max = price(params, 'max');
    return product.variants.nodes.filter(v => equal(optionValue(v, 'condition'), scalar(params, 'condition'))
        && (!scalar(params, 'condition') || purchasable(v))
        && (scalar(params, 'available') !== '1' || purchasable(v))
        && (min === undefined || Number(v.price.amount) >= min)
        && (max === undefined || Number(v.price.amount) <= max));
}

export function filterProducts(products: LiveProduct[], params: SearchParams, category?: string) {
    return products.filter(p => (!(category || scalar(params, 'category')) || p.category === (category || scalar(params, 'category')))
        && equal(p.vendor, scalar(params, 'vendor'))
        && equal(p.metadata.set, scalar(params, 'set'))
        && (!scalar(params, 'game') || equal(p.metadata.game?.id, scalar(params, 'game')) || equal(p.metadata.game?.name, scalar(params, 'game')))
        && matchingVariants(p, params).length > 0);
}

export function catalogOptions(products: LiveProduct[]) {
    const unique = (values: (string | null | undefined)[]) => [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b));
    return {
        categories: unique(products.map(p => p.category)),
        games: unique(products.map(p => p.metadata.game?.name)),
        sets: unique(products.map(p => p.metadata.set)),
        conditions: unique(products.flatMap(p => p.variants.nodes.filter(purchasable).map(v => optionValue(v, 'condition')))),
        vendors: unique(products.map(p => p.vendor)),
    };
}

export class CatalogCursorError extends Error {}
export function selectCatalog(products: LiveProduct[], params: SearchParams, category?: string, rankedIds?: string[]) {
    const rank = rankedIds ? new Map(rankedIds.map((id, index) => [id, index])) : undefined;
    const matches = filterProducts(products, params, category).filter(p => !rank || rank.has(p.id));
    const sort = scalar(params, 'sort');
    const productPrice = (p: LiveProduct) => Math.min(...matchingVariants(p, params).map(v => Number(v.price.amount)));
    matches.sort((a, b) => {
        const tie = a.id.localeCompare(b.id, 'en', { numeric: true });
        if (sort === 'name' || sort === 'name-desc') return (sort === 'name-desc' ? -1 : 1) * a.title.localeCompare(b.title) || tie;
        if (sort === 'price-asc' || sort === 'price-desc') return (sort === 'price-desc' ? -1 : 1) * (productPrice(a) - productPrice(b)) || tie;
        return rank ? rank.get(a.id)! - rank.get(b.id)! : tie;
    });
    // Bind cursors to both the matching order and filters. Changes to inventory
    // cannot silently skip/repeat products under a stale cursor.
    const signature = createHash('sha256').update(JSON.stringify([category, filterKeys.map(k => scalar(params, k)), matches.map(p => p.id)])).digest('hex').slice(0, 24);
    const cursor = (offset: number) => Buffer.from(JSON.stringify([signature, offset])).toString('base64url');
    let offset = 0;
    if (params.after) {
        try {
            if (typeof params.after !== 'string' || params.after.length > 256) throw new Error();
            const [version, value] = JSON.parse(Buffer.from(params.after, 'base64url').toString());
            if (version !== signature || !Number.isSafeInteger(value) || value < 0 || value % 24 || value >= matches.length) throw new Error();
            offset = value;
        } catch { throw new CatalogCursorError('This selection has changed. Return to the first page.'); }
    }
    const scope = category || scalar(params, 'category');
    const scoped = products.filter(p => (!scope || p.category === scope)
        && (!scalar(params, 'game') || equal(p.metadata.game?.id, scalar(params, 'game')) || equal(p.metadata.game?.name, scalar(params, 'game'))));
    const options = catalogOptions(scoped);
    options.categories = catalogOptions(products).categories;
    options.games = catalogOptions(products.filter(p => !scope || p.category === scope)).games;
    return {
        nodes: matches.slice(offset, offset + 24), total: matches.length, start: matches.length ? offset + 1 : 0, end: Math.min(offset + 24, matches.length),
        options, previous: offset ? (offset === 24 ? '' : cursor(offset - 24)) : null,
        pageInfo: { hasNextPage: offset + 24 < matches.length, endCursor: cursor(offset + 24) },
    };
}
