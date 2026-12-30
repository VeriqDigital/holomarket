export function CatalogLoading() {
    return <div className="catalog-loading-region" role="status" aria-busy="true"><p>Loading products…</p><div className="product-grid catalog-loading" aria-hidden="true">{[1, 2, 3, 4].map(i => <div key={i} className="product-card"><div className="product-media"/><div className="product-meta"/></div>)}</div></div>;
}
