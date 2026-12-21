import { conditions, gradingCompanies, type CatalogFilter, type Category, type Product } from "./model.ts";

// Fictional merchandise, sets, attributes, prices and stock. No real Pokémon artwork.
const seeds = [
  ["forest-box", "Sealed booster box · Sample", "sealed", 12500, 5],
  ["orbit-single", "Single card · Sample A", "singles", 1800, 1],
  ["lunar-slab", "Graded card · Sample A", "graded", 8500, 1],
  ["moss-pack", "Sealed booster pack · Sample", "sealed", 600, 12],
  ["tidal-single", "Single card · Sample B", "singles", 1250, 0],
  ["solar-slab", "Graded card · Sample B", "graded", 11000, 1],
  ["grove-box", "Collection box · Sample Grove", "sealed", 4599, 4],
  ["fern-pack", "Booster pack · Sample Fern", "sealed", 550, 8],
  ["canopy-box", "Booster box · Sample Canopy", "sealed", 13900, 0],
  ["meadow-box", "Collection box · Sample Meadow", "sealed", 3200, 3],
  ["cedar-pack", "Booster pack · Sample Cedar", "sealed", 725, 16],
  ["brook-single", "Single card · Sample Brook", "singles", 450, 1],
  ["fern-single", "Single card · Sample Fern", "singles", 2799, 1],
  ["grove-single", "Single card · Sample Grove", "singles", 950, 1],
  ["cedar-single", "Single card · Sample Cedar", "singles", 3250, 1],
  ["canopy-single", "Single card · Sample Canopy", "singles", 150, 0],
  ["brook-slab", "Graded card · Sample Brook", "graded", 6500, 1],
  ["fern-slab", "Graded card · Sample Fern", "graded", 15500, 1],
  ["grove-slab", "Graded card · Sample Grove", "graded", 7200, 0],
  ["cedar-slab", "Graded card · Sample Cedar", "graded", 9900, 1],
  ["canopy-slab", "Graded card · Sample Canopy", "graded", 21000, 1],
] as const;

const pokemonProducts: readonly Product[] = seeds.map(([key, title, category, priceCents, quantity], i): Product => {
  const art = i < 6 ? key : category === "sealed" ? (key.endsWith("pack") ? "moss-pack" : "forest-box") : category === "singles" ? "orbit-single" : "lunar-slab";
  const base = {
    game: { id: "pokemon", name: "Pokémon" },
    id: `demo-${key}`, handle: `sample-${key}`, title, category, collection: category,
    image: `/catalog/${art}.svg`, imageAlt: `${title}: original illustrated placeholder marked photo pending; not a real product`,
    description: `A fictional ${category === "sealed" ? "sealed product" : category === "singles" ? "individual card" : "graded card"} for exploring the Holo Market storefront. The illustration, set, price, stock and product details are demonstration data. Approved product photography and actual catalog information are pending.`,
    priceCents, currency: "USD" as const, quantity,
    availability: quantity > 0 ? "Sample available" as const : "Sample unavailable" as const,
    set: `Sample ${["Forest", "Orbit", "Lunar"][i % 3]} set`,
    language: i % 4 === 3 ? "Japanese" as const : "English" as const,
  };
  if (category === "sealed") return { ...base, category, format: key.endsWith("pack") ? "Booster pack" : [6, 9].includes(i) ? "Collection box" : "Booster box", packCount: key.endsWith("pack") ? 1 : [6, 9].includes(i) ? 4 : 36 };
  if (category === "singles") return { ...base, category, condition: i === 1 ? "Near mint" : i === 4 ? "Lightly played" : conditions[i % 3], cardNumber: `${String(i + 1).padStart(3, "0")}/200`, finish: i % 2 ? "Holo" : "Reverse holo" };
  return { ...base, category, cardNumber: `${String(i + 1).padStart(3, "0")}/200`, grading: { label: "Illustrative grade", company: gradingCompanies[i % 3], grade: i === 2 ? "9" : i === 5 ? "10" : ["8", "9", "10"][i % 3] } };
});

// Fictional DBZ fixtures reuse neutral illustrations, never franchise artwork.
const dragonBallProducts: readonly Product[] = ["sealed", "singles", "graded"].map(category => {
  const sample = pokemonProducts.find(p => p.category === category)!;
  return { ...sample, id: `demo-dbz-${category}`, handle: `sample-dbz-${category}`,
    ...(sample.category !== "sealed" ? { cardNumber: "DBZ-DEMO" } : {}),
    game: { id: "dragon-ball-z", name: "Dragon Ball Z" }, title: `Dragon Ball Z · Fictional Sample ${category}`,
    set: "Fictional DBZ demo set", imageAlt: "Neutral illustrated sample; not a real Dragon Ball Z product",
    description: "A fictional Dragon Ball Z fixture for demonstrating multi-game browsing. No actual inventory or pricing is represented.",
  };
});
export const products: readonly Product[] = [...pokemonProducts, ...dragonBallProducts];

export function listProducts(filter: CatalogFilter = "all"): readonly Product[] {
  return filter === "all" ? products : products.filter(product => product.category === filter);
}
export function getProduct(handle: string): Product | undefined { return products.find(product => product.handle === handle); }
export function getProductById(id: string): Product | undefined { return products.find(product => product.id === id); }
export function formatPrice(product: Pick<Product, "priceCents" | "currency">): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: product.currency }).format(product.priceCents / 100);
}
export const collections: Record<Category, { title: string; description: string }> = {
  sealed: { title: "Sealed", description: "Explore sample booster boxes, packs and collection boxes. Find a format, compare prices and try the mock cart." },
  singles: { title: "Singles", description: "Find a sample binder favorite. Browse individual cards by condition, language and set in this demonstration collection." },
  graded: { title: "Slabs", description: "Explore sample cards in protective slabs. Compare illustrative grading companies and grades; no real certifications are represented." },
};
