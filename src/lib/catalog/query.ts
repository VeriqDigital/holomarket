import { categories, categoryLabels, conditions, gradingCompanies, type CatalogFilter, type Product } from "./model.ts";

export type SearchParams = Record<string, string | string[] | undefined>;
export const sorts = { featured: "Featured", "price-asc": "Price: low to high", "price-desc": "Price: high to low", name: "Name: A–Z", "name-desc": "Name: Z–A" } as const;
export function readCatalogState(params: SearchParams, collection?: CatalogFilter) {
  const value = (key: string) => typeof params[key] === "string" ? params[key].trim().slice(0, 160) : "";
  const category: CatalogFilter = collection ?? (categories.find(c => c === value("category")) || "all");
  const price = (key: string) => { const raw = value(key); return /^\d{1,7}(\.\d{1,2})?$/.test(raw) ? Math.round(Number(raw) * 100) : undefined; };
  const sort = value("sort");
  return {
    q: value("q"), game: value("game"), set: category === "singles" || category === "graded" ? value("set") : "", category, min: price("min"), max: price("max"),
    available: value("available") === "1",
    condition: category === "singles" ? conditions.find(c => c === value("condition")) ?? "" : "",
    company: category === "graded" ? gradingCompanies.find(c => c === value("company")) ?? "" : "",
    grade: category === "graded" ? value("grade") : "",
    sort: Object.hasOwn(sorts, sort) ? sort as keyof typeof sorts : "featured" as const,
  };
}
export function queryProducts(products: readonly Product[], state: ReturnType<typeof readCatalogState>): Product[] {
  const words = state.q.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const result = products.filter(p => {
    const attributes = p.category === "singles" ? `${p.cardNumber} ${p.condition} ${p.finish}` : p.category === "graded" ? `${p.cardNumber} ${p.grading.company} ${p.grading.grade}` : p.format;
    const text = `${p.game.name} ${p.title} ${p.set} ${p.language} ${categoryLabels[p.category]} ${attributes}`.toLocaleLowerCase();
    return (state.category === "all" || p.category === state.category)
      && (!state.game || p.game.id === state.game)
      && (!state.set || p.set === state.set)
      && words.every(word => text.includes(word))
      && (state.min === undefined || p.priceCents >= state.min)
      && (state.max === undefined || p.priceCents <= state.max)
      && (!state.available || p.quantity > 0)
      && (!state.condition || p.category === "singles" && p.condition === state.condition)
      && (!state.company || p.category === "graded" && p.grading.company === state.company)
      && (!state.grade || p.category === "graded" && p.grading.grade === state.grade);
  });
  if (state.sort === "price-asc") result.sort((a, b) => a.priceCents - b.priceCents);
  if (state.sort === "price-desc") result.sort((a, b) => b.priceCents - a.priceCents);
  if (state.sort === "name") result.sort((a, b) => a.title.localeCompare(b.title));
  if (state.sort === "name-desc") result.sort((a, b) => b.title.localeCompare(a.title));
  return result;
}

export function catalogOptions(products: readonly Product[], state: ReturnType<typeof readCatalogState>) {
  const scoped = products.filter(p => (state.category === "all" || p.category === state.category) && (!state.game || p.game.id === state.game));
  return {
    games: [...new Map(products.map(p => [p.game.id, p.game])).values()],
    sets: [...new Set(scoped.map(p => p.set))].sort(),
    grades: [...new Set(scoped.flatMap(p => p.category === "graded" ? [p.grading.grade] : []))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
  };
}
