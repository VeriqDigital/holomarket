import { Hero } from "@/components/home/hero";
import { CatalogPreview } from "@/components/home/catalog-preview";
import { SellAndVisit } from "@/components/home/sell-and-visit";
import { catalog, dataMode, homepage } from "@/lib/shopify/server";

export default async function Home() {
  const live = dataMode() === "shopify";
  const [content, featured] = live
    ? await Promise.allSettled([homepage(), catalog.featured()])
    : [];
  const home = content?.status === "fulfilled" ? content.value : undefined;
  return (
    <>
      <Hero live={live} content={home} />
      <CatalogPreview
        categoryImages={home?.categoryImages}
        liveProducts={featured?.status === "fulfilled" ? featured.value.nodes : live ? [] : undefined}
        unavailable={featured?.status === "rejected"}
      />
      <SellAndVisit />
    </>
  );
}
