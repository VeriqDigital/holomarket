import Link from 'next/link';
import { catalog } from '@/lib/shopify/server';
import { scalar, filterPage } from '@/lib/shopify/catalog';
import type { SearchParams } from '@/lib/catalog/query';
import type { Category } from '@/lib/catalog/model';
import { sorts } from '@/lib/catalog/query';
import { FilterPanel } from './filter-panel';
import { LiveProductCard } from './live-product';
export async function LiveCatalog({ params, collection }: {
    params: SearchParams;
    collection?: Category;
}) {
    const base = collection ? `/collections/${collection}` : '/shop';
    let page;
    try {
        page = await catalog.list(params, collection);
    }
    catch {
        return <div className="empty-state" role="status"><h2>Catalog temporarily unavailable.</h2><p>We couldn’t load Shopify inventory. Please try again shortly.</p><Link href={base}>Try again</Link></div>;
    }
    const next = new URLSearchParams();
    for (const key of ['q', 'vendor', 'category', 'game', 'set', 'condition', 'min', 'max', 'available', 'sort'])
        if (scalar(params, key))
            next.set(key, scalar(params, key));
    const firstPage = `${base}?${next}`;
    if (page.pageInfo.endCursor)
        next.set('after', page.pageInfo.endCursor);
    const visible = filterPage(page.nodes, params);
    return <><p className="demo-note">Shopify catalog preview · Checkout is not yet enabled. Product visibility is awaiting merchant review.</p><div className="browse-layout"><FilterPanel><form action={base} method="get" className="filter-form" key={JSON.stringify(params)}>
    <label>Search products<input name="q" type="search" maxLength={160} defaultValue={scalar(params, 'q')}/></label>
    {!collection && <label>Category<select name="category" defaultValue={scalar(params, 'category')}><option value="">All products</option><option value="singles">Singles</option><option value="sealed">Sealed</option><option value="graded">Slabs</option></select></label>}
    <label>Vendor<input name="vendor" maxLength={160} defaultValue={scalar(params, 'vendor')}/></label>
    <fieldset><legend>Filter this page only</legend>
      <label>Game<input name="game" maxLength={160} defaultValue={scalar(params, 'game')} list="live-games"/></label><datalist id="live-games">{[...new Set(page.nodes.flatMap(p => p.metadata.game ? [p.metadata.game.name] : []))].map(g => <option key={g} value={g}/>)}</datalist>
      <label>Set<input name="set" maxLength={160} defaultValue={scalar(params, 'set')} list="live-sets"/></label><datalist id="live-sets">{[...new Set(page.nodes.flatMap(p => p.metadata.set ? [p.metadata.set] : []))].map(s => <option key={s} value={s}/>)}</datalist>
      <label>Condition<input name="condition" maxLength={160} defaultValue={scalar(params, 'condition')} list="live-conditions"/></label><datalist id="live-conditions">{[...new Set(page.nodes.flatMap(p => p.variants.nodes.flatMap(v => v.selectedOptions.filter(o => /^(card condition|condition)$/i.test(o.name)).map(o => o.value))))].map(c => <option key={c} value={c}/>)}</datalist>
      <p className="stock-note">These three filters narrow this page of up to 24 products. Use Next page to check more inventory. Missing metadata does not match a selected filter. Grade filtering awaits real graded inventory.</p>
    </fieldset>
    <fieldset><legend>Product price range</legend><div className="price-fields"><label>Min<input name="min" type="number" min="0" step="0.01" defaultValue={scalar(params, 'min')}/></label><label>Max<input name="max" type="number" min="0" step="0.01" defaultValue={scalar(params, 'max')}/></label></div></fieldset>
    <label className="checkbox-label"><input name="available" type="checkbox" value="1" defaultChecked={scalar(params, 'available') === '1'}/> Available products only</label>
    <label>Sort by<select name="sort" defaultValue={scalar(params, 'sort')}>{Object.entries(sorts).map(([value, label]) => <option key={value} value={value}>{value === 'featured' ? 'Catalog order' : label}</option>)}</select></label>
    <p className="stock-note">Search, vendor, price and availability apply across Shopify inventory. Prices and availability are filtered by product; select a variant to see its exact details.</p>
    <button className="button button-primary">Apply filters</button><Link href={base} className="text-link">Clear all filters</Link>
  </form></FilterPanel><section className="browse-results" aria-label="Catalog results"><p role="status">{visible.length} matches among {page.nodes.length} products on this page</p>{visible.length ? <div className="product-grid">{visible.map(product => <LiveProductCard key={product.id} product={product}/>)}</div> : <div className="empty-state"><h2>{collection === 'graded' ? 'No slabs available.' : 'No products available.'}</h2><p>{collection === 'graded' ? 'Graded inventory has not been verified for this storefront.' : 'No Shopify products are visible for this selection. Try clearing filters or check back after inventory publication is reviewed.'}</p></div>}
    <nav aria-label="Catalog pagination"><Link className="text-link" href={firstPage}>First page</Link>{page.pageInfo.hasNextPage && <Link className="button button-primary" href={`${base}?${next}`}>Next page →</Link>}</nav>
  </section></div></>;
}
