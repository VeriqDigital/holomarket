import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import type { SearchParams } from "@/lib/catalog/query";
import { dataMode } from '@/lib/shopify/server';
export const metadata: Metadata = {
  title: dataMode() === 'mock' ? "Shop Cards & Collectibles | Holo Market Demo" : 'Shop Cards & Collectibles | Holo Market',
  description:
    dataMode() === 'mock' ? "Browse, search and filter fictional sealed products, singles and graded slabs in the Holo Market storefront preview. Checkout unavailable." : 'Browse Shopify cards and collectibles. Explore options, prices and availability. Checkout is not yet enabled.',
};
export default async function Shop({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="container storefront-page">
      <p className="eyebrow">{dataMode() === 'mock' ? 'The sample selection' : 'Explore the catalog'}</p>
      <h1>Shop cards & collectibles.</h1>
      <p className="page-intro">
        {dataMode() === 'mock' ? 'Sealed products. Binder favorites. Graded finds. Explore the mock storefront.' : 'Browse cards and collectibles. Select a product to see its options and availability.'}
      </p>
      <CatalogBrowser params={await searchParams} />
    </div>
  );
}
