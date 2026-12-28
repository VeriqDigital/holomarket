import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { dataMode } from '@/lib/shopify/server';
import { getProduct, listProducts, formatPrice } from "@/lib/catalog/mock";
import { categoryLabels } from "@/lib/catalog/model";
import { ProductCard } from "@/components/catalog/product-card";
import { AddToCart } from "@/components/cart/add-to-cart";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  if (dataMode() === 'shopify') return { title: 'Product | Holo Market' };
  const product = getProduct((await params).handle);
  if (!product) notFound();
  return {
    title: `${product.title} | Holo Market Demo`,
    description: product.description,
  };
}
export default async function ProductDetail({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  if (dataMode() === 'shopify') {
    const variant = (await searchParams).variant;
    redirect(`/products/${encodeURIComponent((await params).handle)}${typeof variant === 'string' && /^\d{1,30}$/.test(variant) ? `?variant=${variant}` : ''}`);
  }
  const product = getProduct((await params).handle);
  if (!product) notFound();
  const attributes = [
    ["Collection", categoryLabels[product.category]],
    ["Game", product.game.name],
    ["Set (demo)", product.set],
    ["Language", product.language],
    ...(product.category === "sealed"
      ? [
          ["Format", product.format],
          ["Packs (demo)", String(product.packCount)],
        ]
      : [["Card number (demo)", product.cardNumber]]),
    ...(product.category === "singles"
      ? [
          ["Raw condition (demo)", product.condition],
          ["Finish (demo)", product.finish],
        ]
      : []),
    ...(product.category === "graded"
      ? [
          ["Grading company (demo)", product.grading.company],
          ["Illustrative grade", product.grading.grade],
        ]
      : []),
  ];
  return (
    <div className="container storefront-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/shop">Shop</Link>
        <span>/</span>
        <Link href={`/collections/${product.category}`}>
          {categoryLabels[product.category]}
        </Link>
        <span>/</span>
        <span aria-current="page">{product.title}</span>
      </nav>
      <p className="demo-note">
        <strong>Demonstration product</strong> · Fictional price, stock and
        attributes. Illustrated placeholder; approved photography pending. No
        live purchases.
      </p>
      <div className="product-detail">
        <figure className="detail-media">
          <Image
            src={product.image}
            alt={product.imageAlt}
            width={480}
            height={560}
            sizes="(max-width: 767px) 100vw, 50vw"
            priority
          />
          <figcaption>Illustrated placeholder · Photo pending</figcaption>
        </figure>
        <div className="detail-copy">
          <p className="eyebrow">{categoryLabels[product.category]}</p>
          <h1>{product.title}</h1>
          <p className="detail-price">
            {formatPrice(product)} <span>Demo price · USD</span>
          </p>
          <p className="availability">{product.availability}</p>
          <AddToCart product={product} />
          <p className="product-description">{product.description}</p>
          <dl className="product-attributes">
            {attributes.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <section className="related-products" aria-labelledby="related-heading">
        <div className="section-heading">
          <h2 id="related-heading">More to explore</h2>
        </div>
        <div className="product-grid">
          {listProducts(product.category)
            .filter((p) => p.id !== product.id)
            .slice(0, 4)
            .map((p) => (
              <ProductCard product={p} key={p.id} />
            ))}
        </div>
      </section>
    </div>
  );
}
