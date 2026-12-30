import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { categories } from "@/lib/catalog/model";
import { collections } from "@/lib/catalog/mock";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import type { SearchParams } from "@/lib/catalog/query";
import { dataMode } from '@/lib/shopify/server';
function collectionHandle(handle: string) {
  const category = categories.find((c) => c === handle);
  if (!category) notFound();
  return category;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const category = collectionHandle((await params).handle);
  return {
    title: `${collections[category].title} | Holo Market${dataMode() === 'mock' ? ' Demo' : ''}`,
    description: dataMode() === 'mock' ? collections[category].description : `Explore ${collections[category].title.toLowerCase()} from Shopify inventory. Checkout is not yet enabled.`,
  };
}
export default async function Collection({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const category = collectionHandle((await params).handle);
  return (
    <div className="container storefront-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/shop">Shop</Link>
        <span>/</span>
        <span aria-current="page">{collections[category].title}</span>
      </nav>
      <p className="eyebrow">Explore the collection</p>
      <h1>{collections[category].title}.</h1>
      <p className="page-intro">{dataMode() === 'mock' ? collections[category].description : `Browse ${collections[category].title.toLowerCase()} and find your next collectible.`}</p>
      <CatalogBrowser params={await searchParams} collection={category} />
    </div>
  );
}
