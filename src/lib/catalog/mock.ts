import type { CatalogFilter, Product } from "./model.ts";

export const products: readonly Product[] = [
  { id: "demo-forest-box", handle: "sample-forest-box", title: "Forest study · Sample box", category: "sealed", image: "/catalog/forest-box.svg", imageAlt: "Original green sample box illustration with a geometric sun and forest", priceCents: 12500, currency: "USD", availability: "Sample available" },
  { id: "demo-orbit-single", handle: "sample-orbit-single", title: "Orbit study · Sample single", category: "singles", image: "/catalog/orbit-single.svg", imageAlt: "Original mint sample card illustration with abstract orbit lines", priceCents: 1800, currency: "USD", condition: "Near mint", availability: "Sample available" },
  { id: "demo-lunar-slab", handle: "sample-lunar-slab", title: "Lunar study · Sample slab", category: "graded", image: "/catalog/lunar-slab.svg", imageAlt: "Original charcoal sample slab illustration with a geometric moon", priceCents: 8500, currency: "USD", grading: { label: "Illustrative grade", grade: "9" }, availability: "Sample available" },
  { id: "demo-moss-pack", handle: "sample-moss-pack", title: "Moss study · Sample pack", category: "sealed", image: "/catalog/moss-pack.svg", imageAlt: "Original green sample foil pack illustration with abstract foliage", priceCents: 600, currency: "USD", availability: "Sample available" },
  { id: "demo-tidal-single", handle: "sample-tidal-single", title: "Tidal study · Sample single", category: "singles", image: "/catalog/tidal-single.svg", imageAlt: "Original cream sample card illustration with geometric waves", priceCents: 1250, currency: "USD", condition: "Lightly played", availability: "Sample unavailable" },
  { id: "demo-solar-slab", handle: "sample-solar-slab", title: "Solar study · Sample slab", category: "graded", image: "/catalog/solar-slab.svg", imageAlt: "Original mint sample slab illustration with an abstract sun", priceCents: 11000, currency: "USD", grading: { label: "Illustrative grade", grade: "10" }, availability: "Sample available" },
];

export function listProducts(filter: CatalogFilter = "all"): readonly Product[] {
  return filter === "all" ? products : products.filter((product) => product.category === filter);
}

export function formatPrice(product: Pick<Product, "priceCents" | "currency">): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: product.currency }).format(product.priceCents / 100);
}
