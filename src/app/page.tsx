import { Hero } from "@/components/home/hero";
import { CatalogPreview } from "@/components/home/catalog-preview";
import { SellAndVisit } from "@/components/home/sell-and-visit";
export default function Home() {
  return (
    <>
      <Hero />
      <CatalogPreview />
      <SellAndVisit />
    </>
  );
}
