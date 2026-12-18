"use client";

import { useState } from "react";
import Image from "next/image";
import { listProducts } from "@/lib/catalog/mock";
import { categories, categoryLabels, type CatalogFilter } from "@/lib/catalog/model";
import { ProductCard } from "@/components/catalog/product-card";
import { Arrow } from "@/components/ui/arrow";
import { SectionHeading } from "@/components/ui/section-heading";

const discovery = [
  { category: "sealed", description: "Booster boxes & packs.", image: "/catalog/forest-box.svg" },
  { category: "singles", description: "A new favorite for your binder.", image: "/catalog/orbit-single.svg" },
  { category: "graded", description: "Cards in protective slabs.", image: "/catalog/lunar-slab.svg" },
] as const;

export function CatalogPreview() {
  const [filter, setFilter] = useState<CatalogFilter>("all");
  const visible = listProducts(filter);
  function discover(category: CatalogFilter) {
    setFilter(category);
    const catalog = document.getElementById("catalog");
    catalog?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    catalog?.focus({ preventScroll: true });
  }
  return <>
    <section className="discovery section-pad" aria-labelledby="discovery-heading"><div className="container"><div className="discovery-heading"><h2 id="discovery-heading">What’s your next find?</h2><p>A first look at our proposed collections.</p></div><div className="category-grid">{discovery.map((item) => <button type="button" className={`category-tile category-${item.category}`} key={item.category} onClick={() => discover(item.category)} aria-label={`Browse sample ${categoryLabels[item.category].toLowerCase()}`}><span className="category-copy"><span className="category-title">{categoryLabels[item.category]}</span><span className="category-description">{item.description}</span><span className="category-action">Explore samples <Arrow /></span></span><Image src={item.image} alt="" width={480} height={560} sizes="150px" /></button>)}</div></div></section>
    <section className="catalog section-pad" id="catalog" tabIndex={-1} aria-labelledby="catalog-heading"><div className="container"><SectionHeading id="catalog-heading" eyebrow="Pokémon cards & collectibles" title="Packs. Singles. Slabs."><p className="section-intro">Illustrated samples for a first look. <br />Real product photos awaiting approval.</p></SectionHeading><div className="catalog-toolbar"><div className="filters" role="group" aria-label="Filter sample products">{(["all", ...categories] as const).map((category) => <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)}>{categoryLabels[category]}</button>)}</div><p className="result-count" role="status" aria-live="polite">{visible.length} sample items</p></div><p className="demo-note"><span aria-hidden="true">✳</span> <strong>Demo catalog</strong> — fictional items, prices & availability. Online shopping is not live.</p><div className="product-grid">{visible.map((product) => <ProductCard product={product} key={product.id} />)}</div></div></section>
  </>;
}
