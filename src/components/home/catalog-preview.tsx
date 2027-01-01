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
import type { LiveProduct, ShopifyImage } from '@/lib/shopify/types';
import type { HomepageContent } from '@/lib/shopify/homepage';
import { LiveProductCard } from '@/components/catalog/live-product';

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

export function CatalogPreview({ liveProducts, unavailable = false, categoryImages }: {
  liveProducts?: LiveProduct[];
  unavailable?: boolean;
  categoryImages?: HomepageContent["categoryImages"];
}) {
  const live = liveProducts !== undefined;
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
              {live ? 'Browse collections' : 'Browse sample collections'}
            </h2>
            <p>
              {live ? 'Explore the collections' : <>Explore our proposed collections <span>· Sample catalog</span></>}
            </p>
          </div>
          <div className="category-grid">
            {discovery.map((item) => (
              <Link
                href={`/collections/${item.category}`}
                className={`category-tile category-${item.category}`}
                key={item.category}
                aria-label={`Browse ${live ? '' : 'sample '}${categoryLabels[item.category].toLowerCase()}`}
              >
                <CategoryImage photo={categoryImages?.[item.category]} fallback={item.image} />
                <span className="category-copy">
                  <span className="category-title">
                    {categoryLabels[item.category]}
                  </span>
                  <span className="category-description">
                    {item.description}
                  </span>
                  <span className="category-action">
                    {live ? 'Explore collection' : 'Explore samples'} <Arrow />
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
            eyebrow={live ? 'The featured selection' : 'The sample selection'}
            title="Featured products"
          >
            <Link className="text-link reset-filter" href="/shop">
              View all products <Arrow />
            </Link>
          </SectionHeading>
          {!live && <div className="catalog-toolbar">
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
          </div>}
          <p className="demo-note">
            {live ? 'Storefront preview · Checkout is not yet enabled.' : <><strong>Demo catalog</strong> — fictional items, prices & availability. Try the local cart; checkout is not available.</>}
          </p>
          <div className="product-grid">
            {live ? liveProducts.map(product => <LiveProductCard product={product} key={product.id} />) : visible.map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </div>
          {live && !liveProducts.length && <p role="status">{unavailable ? 'Featured products are temporarily unavailable.' : 'No featured products are currently available. Explore the full catalog.'}</p>}
        </div>
      </section>
    </>
  );
}

function CategoryImage({ photo, fallback }: { photo?: ShopifyImage; fallback: string }) {
  const [failed, setFailed] = useState<string>();
  const image = photo && failed !== photo.url ? photo : null;
  return (
    <Image
      className={image ? "category-photo" : undefined}
      src={image?.url ?? fallback}
      alt=""
      width={image?.width ?? 480}
      height={image?.height ?? 560}
      sizes="(max-width: 767px) 110px, 130px"
      onError={() => setFailed(photo?.url)}
    />
  );
}
