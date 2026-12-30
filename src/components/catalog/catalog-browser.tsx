import Link from "next/link";
import {
  categories,
  categoryLabels,
  conditions,
  conditionLabels,
  gradingCompanies,
  type Category,
} from "@/lib/catalog/model";
import { products } from "@/lib/catalog/mock";
import {
  catalogOptions,
  queryProducts,
  readCatalogState,
  sorts,
  type SearchParams,
} from "@/lib/catalog/query";
import { ProductCard } from "./product-card";
import { FilterPanel } from "./filter-panel";
import { dataMode } from '@/lib/shopify/server';
import { LiveCatalog } from './live-catalog';
import { Suspense } from 'react';
import { CatalogLoading } from './catalog-loading';

export function CatalogBrowser({
  params,
  collection,
}: {
  params: SearchParams;
  collection?: Category;
}) {
  if (dataMode() === 'shopify') return <Suspense key={JSON.stringify([params, collection])} fallback={<CatalogLoading />}><LiveCatalog params={params} collection={collection} /></Suspense>;
  const state = readCatalogState(params, collection);
  const options = catalogOptions(products, state);
  const visible = queryProducts(products, state);
  const base = collection ? `/collections/${collection}` : "/shop";
  return (
    <>
      <p className="demo-note">
        <strong>Demo catalog</strong> · All products, sets, prices, grades and
        availability are fictional. Product photography pending. Checkout is not
        yet available.
      </p>
      <div className="browse-layout">
        <FilterPanel>
          <form
            action={base}
            method="get"
            className="filter-form"
            key={JSON.stringify(state)}
          >
            <label>
              Search products
              <input
                type="search"
                name="q"
                defaultValue={state.q}
                placeholder="Name, set, language, card no…"
              />
            </label>
            {!collection && (
              <label>
                Category
                <select name="category" defaultValue={state.category}>
                  <option value="all">All products</option>
                  {categories.map((c) => (
                    <option value={c} key={c}>
                      {categoryLabels[c]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>Game<select name="game" defaultValue={state.game}><option value="">All games</option>{options.games.map(game => <option key={game.id} value={game.id}>{game.name}</option>)}</select></label>
            {(state.category === "singles" || state.category === "graded") && <label>Set<select name="set" defaultValue={state.set}><option value="">Any set</option>{options.sets.map(set => <option key={set}>{set}</option>)}</select></label>}
            <fieldset>
              <legend>Demo price (USD)</legend>
              <div className="price-fields">
                <label>
                  Min
                  <input
                    name="min"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={
                      state.min === undefined ? "" : state.min / 100
                    }
                    placeholder="0"
                  />
                </label>
                <label>
                  Max
                  <input
                    name="max"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={
                      state.max === undefined ? "" : state.max / 100
                    }
                    placeholder="Any"
                  />
                </label>
              </div>
            </fieldset>
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="available"
                value="1"
                defaultChecked={state.available}
              />{" "}
              Available samples only
            </label>
            {state.category === "singles" && (
              <label>
                Condition
                <select name="condition" defaultValue={state.condition}>
                  <option value="">Any condition</option>
                  {conditions.map((c) => (
                    <option key={c} value={c}>{conditionLabels[c]}</option>
                  ))}
                </select>
              </label>
            )}
            {state.category === "graded" && (
              <>
                <label>
                  Grading company (demo)
                  <select name="company" defaultValue={state.company}>
                    <option value="">Any company</option>
                    {gradingCompanies.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Illustrative grade
                  <select name="grade" defaultValue={state.grade}>
                    <option value="">Any grade</option>
                    {options.grades.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <label>
              Sort by
              <select name="sort" defaultValue={state.sort}>
                {Object.entries(sorts).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <button className="button button-primary" type="submit">
              Apply filters
            </button>
            <Link className="text-link" href={base}>
              Clear all filters
            </Link>
            {!collection && (
              <p className="stock-note">
                Select a category and apply to see its condition or grading
                filters.
              </p>
            )}
          </form>
        </FilterPanel>
        <section className="browse-results" aria-labelledby="results-title">
          <h2 id="results-title" className="sr-only">
            Catalog results
          </h2>
          <div className="results-heading">
            <p role="status">
              {visible.length} {visible.length === 1 ? "product" : "products"}
              {state.q ? ` matching “${state.q}”` : ""}
            </p>
            <span>Demonstration data</span>
          </div>
          {visible.length ? (
            <div className="product-grid">
              {visible.map((p) => (
                <ProductCard product={p} key={p.id} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No samples found.</h2>
              <p>
                Try a different name or set, widen your price range, or clear
                your filters.
              </p>
              <Link href={base} className="button button-primary">
                Clear all filters
              </Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
