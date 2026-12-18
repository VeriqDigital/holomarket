import type { CatalogFilter, Product } from "./model.ts";

export const products: readonly Product[] = [
  { id: "demo-forest-box", handle: "sample-forest-box", title: "Sealed booster box · Sample", category: "sealed", image: "/catalog/forest-box.svg", imageAlt: "Booster display box placeholder marked photo pending; not a real product", priceCents: 12500, currency: "USD", availability: "Sample available" },
  { id: "demo-orbit-single", handle: "sample-orbit-single", title: "Single card · Sample A", category: "singles", image: "/catalog/orbit-single.svg", imageAlt: "Sleeved single card placeholder with an empty photo area", priceCents: 1800, currency: "USD", condition: "Near mint", availability: "Sample available" },
  { id: "demo-lunar-slab", handle: "sample-lunar-slab", title: "Graded card · Sample A", category: "graded", image: "/catalog/lunar-slab.svg", imageAlt: "Graded card placeholder marked photo pending and no certification", priceCents: 8500, currency: "USD", grading: { label: "Illustrative grade", grade: "9" }, availability: "Sample available" },
  { id: "demo-moss-pack", handle: "sample-moss-pack", title: "Sealed booster pack · Sample", category: "sealed", image: "/catalog/moss-pack.svg", imageAlt: "Foil booster pack placeholder marked photo pending; not a real product", priceCents: 600, currency: "USD", availability: "Sample available" },
  { id: "demo-tidal-single", handle: "sample-tidal-single", title: "Single card · Sample B", category: "singles", image: "/catalog/tidal-single.svg", imageAlt: "Alternate sleeved single card placeholder with an empty photo area", priceCents: 1250, currency: "USD", condition: "Lightly played", availability: "Sample unavailable" },
  { id: "demo-solar-slab", handle: "sample-solar-slab", title: "Graded card · Sample B", category: "graded", image: "/catalog/solar-slab.svg", imageAlt: "Alternate graded card placeholder without certification or franchise artwork", priceCents: 11000, currency: "USD", grading: { label: "Illustrative grade", grade: "10" }, availability: "Sample available" },
];

export function listProducts(filter: CatalogFilter = "all"): readonly Product[] {
  return filter === "all" ? products : products.filter((product) => product.category === filter);
}

export function formatPrice(product: Pick<Product, "priceCents" | "currency">): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: product.currency }).format(product.priceCents / 100);
}
