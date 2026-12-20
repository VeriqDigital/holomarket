"use client";
import Link from "next/link";

import { useState } from "react";
import Image from "next/image";
import { listProducts } from "@/lib/catalog/mock";
import {
  categories,
  categoryLabels,
  type CatalogFilter,
} from "@/lib/catalog/model";
import { ProductCard } from "@/components/catalog/product-card";
import { Arrow } from "@/components/ui/arrow";
import { SectionHeading } from "@/components/ui/section-heading";

const discovery = [
  {
    category: "sealed",
    description: "Booster boxes & packs",
    image: "/catalog/moss-pack.svg",
  },
  {
    category: "singles",
    description: "Find your next binder favorite",
    image: "/catalog/orbit-single.svg",
  },
  {
    category: "graded",
    description: "Cards in protective slabs",
    image: "/catalog/lunar-slab.svg",
  },
] as const;

export function CatalogPreview() {
  const [filter, setFilter] = useState<CatalogFilter>("all");
  const visible = listProducts()
    .slice(0, 6)
    .filter((product) => filter === "all" || product.category === filter);

  return (
    <>
      <section className="discovery" aria-labelledby="discovery-heading">
        <div className="container">
          <div className="discovery-heading">
            <h2 id="discovery-heading" className="sr-only">
              Browse sample collections
            </h2>
            <p>
              Explore our proposed collections <span>· Sample catalog</span>
            </p>
          </div>
          <div className="category-grid">
            {discovery.map((item) => (
              <Link
                href={`/collections/${item.category}`}
                className={`category-tile category-${item.category}`}
                key={item.category}
                aria-label={`Browse sample ${categoryLabels[item.category].toLowerCase()}`}
              >
                <Image
                  src={item.image}
                  alt=""
                  width={480}
                  height={560}
                  sizes="(max-width: 767px) 110px, 130px"
                />
                <span className="category-copy">
                  <span className="category-title">
                    {categoryLabels[item.category]}
                  </span>
                  <span className="category-description">
                    {item.description}
                  </span>
                  <span className="category-action">
                    Explore samples <Arrow />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section
        className="catalog section-pad"
        id="catalog"
        tabIndex={-1}
        aria-labelledby="catalog-heading"
      >
        <div className="container">
          <SectionHeading
            id="catalog-heading"
            eyebrow="The sample selection"
            title="Featured products"
          >
            <Link className="text-link reset-filter" href="/shop">
              View all products <Arrow />
            </Link>
          </SectionHeading>
          <div className="catalog-toolbar">
            <div
              className="filters"
              role="group"
              aria-label="Filter sample products"
            >
              {(["all", ...categories] as const).map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={filter === category}
                  onClick={() => setFilter(category)}
                >
                  {categoryLabels[category]}
                </button>
              ))}
            </div>
            <p className="result-count" role="status" aria-live="polite">
              {visible.length} sample items
            </p>
          </div>
          <p className="demo-note">
            <strong>Demo catalog</strong> — fictional items, prices &
            availability. Try the local cart; checkout is not available.
          </p>
          <div className="product-grid">
            {visible.map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
