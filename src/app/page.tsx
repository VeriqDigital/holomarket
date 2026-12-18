import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/home/hero";
import { CatalogPreview } from "@/components/home/catalog-preview";
import { SellAndVisit } from "@/components/home/sell-and-visit";
export default function Home() {
  return <div id="top"><Header /><main id="main" tabIndex={-1}><Hero /><CatalogPreview /><SellAndVisit /></main><Footer /></div>;
}
