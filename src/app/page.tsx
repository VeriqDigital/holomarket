import { Hero } from "@/components/home/hero";
import { CatalogPreview } from "@/components/home/catalog-preview";
import { SellAndVisit } from "@/components/home/sell-and-visit";
import { catalog, dataMode } from '@/lib/shopify/server';
import type { LiveProduct } from '@/lib/shopify/types';
export default async function Home() {
  const live = dataMode() === 'shopify';
  let featured: LiveProduct[] | undefined;
  let unavailable = false;
  if (live) { try { featured = (await catalog.featured()).nodes; } catch { featured = []; unavailable = true; } }
  return (
    <>
      <Hero live={live} liveProduct={featured?.find(p => p.category === 'sealed')} />
      <CatalogPreview liveProducts={featured} unavailable={unavailable} />
      <SellAndVisit />
    </>
  );
}
