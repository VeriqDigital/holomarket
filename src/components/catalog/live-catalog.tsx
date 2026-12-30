import Link from 'next/link';
import { catalog } from '@/lib/shopify/server';
import { scalar, filterKeys, CatalogCursorError } from '@/lib/shopify/catalog-selection';
import type { SearchParams } from '@/lib/catalog/query';
import type { Category } from '@/lib/catalog/model';
import { categoryLabels } from '@/lib/catalog/model';
import { sorts } from '@/lib/catalog/query';
import { FilterPanel } from './filter-panel';
import { LiveProductCard } from './live-product';
import { SearchableSelect } from './searchable-select';

export async function LiveCatalog({ params, collection }: { params: SearchParams; collection?: Category }) {
    const base = collection ? `/collections/${collection}` : '/shop';
    const query = new URLSearchParams();
    for (const key of filterKeys) if (scalar(params, key)) query.set(key, scalar(params, key));
    const href = (after?: string | null, remove?: string) => {
        const next = new URLSearchParams(query);
        if (remove) next.delete(remove);
        if (after) next.set('after', after);
        return `${base}${next.size ? `?${next}` : ''}`;
    };
    let page;
    try { page = await catalog.list(params, collection); }
    catch (error) {
        const cursor = error instanceof CatalogCursorError;
        return <div className="empty-state" role="status"><h2>{cursor ? 'This selection has changed.' : 'Catalog temporarily unavailable.'}</h2>
            <p>{cursor ? 'Return to the first page to continue browsing your selection.' : 'We couldn’t load this selection. Please try again or narrow your search.'}</p>
            <Link className="text-link" href={href()}>{cursor ? 'Return to first page' : 'Try again'}</Link></div>;
    }
    const active = filterKeys.filter(k => k !== 'sort' && scalar(params, k) && !(collection && k === 'category'));
    const labels: Record<string, string> = { q: 'Search', category: 'Category', vendor: 'Vendor', game: 'Game', set: 'Set', condition: 'Condition', min: 'Min price', max: 'Max price', available: 'In stock' };
    // Keep the existing URL key and order semantics; FEATURED is a collection,
    // not the catalog's default sorting contract.
    const liveSorts = { ...sorts, featured: scalar(params, 'q') ? 'Relevance' : 'Catalog order' };
    return <><p className="demo-note">Storefront preview · Checkout is not yet enabled.</p>
        <div className="browse-layout"><FilterPanel><form action={base} method="get" className="filter-form" key={JSON.stringify(params)}>
            <label>Search products<input name="q" type="search" maxLength={160} defaultValue={scalar(params, 'q')}/></label>
            {!collection && <label>Category<select name="category" defaultValue={scalar(params, 'category')}><option value="">All products</option>{page.options.categories.map(c => <option key={c} value={c}>{categoryLabels[c as Category]}</option>)}</select></label>}
            {page.options.games.length > 0 && <SearchableSelect name="game" label="Game" options={page.options.games} value={scalar(params, 'game')}/>}
            {page.options.sets.length > 0 && <SearchableSelect name="set" label="Set" options={page.options.sets} value={scalar(params, 'set')}/>}
            {page.options.conditions.length > 0 && <SearchableSelect name="condition" label="Condition" options={page.options.conditions} value={scalar(params, 'condition')}/>}
            {scalar(params, 'vendor') && <input name="vendor" type="hidden" value={scalar(params, 'vendor')}/>}
            <fieldset><legend>Price range</legend><div className="price-fields"><label>Min<input name="min" type="number" min="0" max="9999999" step="0.01" defaultValue={scalar(params, 'min')}/></label><label>Max<input name="max" type="number" min="0" max="9999999" step="0.01" defaultValue={scalar(params, 'max')}/></label></div></fieldset>
            <label className="checkbox-label"><input name="available" type="checkbox" value="1" defaultChecked={scalar(params, 'available') === '1'}/> In stock only</label>
            <label>Sort by<select name="sort" defaultValue={scalar(params, 'sort') || 'featured'}>{Object.entries(liveSorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <button className="button button-primary">Apply filters</button><Link href={base} className="text-link">Clear all filters</Link>
        </form></FilterPanel>
        <section className="browse-results" aria-label="Catalog results">
            <div className="results-heading"><p role="status">{page.total ? `${page.start}–${page.end} of ${page.total} products` : '0 products'}</p></div>
            {active.length > 0 && <nav className="active-filters" aria-label="Active filters">{active.map(key => <Link key={key} href={href(null, key)} aria-label={`Remove ${labels[key]} filter`}>{labels[key]}{key !== 'available' ? `: ${key === 'category' ? categoryLabels[scalar(params, key) as Category] ?? scalar(params, key) : scalar(params, key)}` : ''} <span aria-hidden="true">×</span></Link>)}<Link href={base}>Clear all</Link></nav>}
            {page.nodes.length ? <div className="product-grid">{page.nodes.map(product => <LiveProductCard key={product.id} product={product}/>)}</div> : <div className="empty-state"><h2>{collection === 'graded' ? 'No slabs available.' : 'No products available.'}</h2><p>Try another selection or clear your filters.</p><Link className="text-link" href={base}>Clear all filters</Link></div>}
            {(page.previous !== null || page.pageInfo.hasNextPage) && <nav className="catalog-pagination" aria-label="Catalog pagination">
                {page.previous !== null ? <Link className="button button-secondary" href={href(page.previous)}>← Previous page</Link> : <span/>}
                {page.pageInfo.hasNextPage && <Link className="button button-primary" href={href(page.pageInfo.endCursor)}>Next page →</Link>}
            </nav>}
        </section></div></>;
}
