import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import type { SearchParams } from "@/lib/catalog/query";
export const metadata: Metadata = {
  title: "Shop Cards & Collectibles | Holo Market Demo",
  description:
    "Browse, search and filter fictional sealed products, singles and graded slabs in the Holo Market storefront preview. Checkout unavailable.",
};
export default async function Shop({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="container storefront-page">
      <p className="eyebrow">The sample selection</p>
      <h1>Shop cards & collectibles.</h1>
      <p className="page-intro">
        Sealed products. Binder favorites. Graded finds. Explore the mock
        storefront.
      </p>
      <CatalogBrowser params={await searchParams} />
    </div>
  );
}
