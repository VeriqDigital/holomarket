export const categories = ["sealed", "singles", "graded"] as const;
export type Category = (typeof categories)[number];
export type CatalogFilter = Category | "all";
export const conditions = ["Near mint", "Lightly played", "Moderately played", "Heavily played", "Damaged"] as const;
export const gradingCompanies = ["PSA", "CGC", "BGS"] as const;
export type TradingCardGame = Readonly<{ id: string; name: string }>;
export const conditionLabels: Record<(typeof conditions)[number], string> = { "Near mint": "NM", "Lightly played": "LP", "Moderately played": "MP", "Heavily played": "HP", Damaged: "DMG" };
type ProductBase = Readonly<{
  game: TradingCardGame;
  id: string;
  handle: string;
  title: string;
  category: Category;
  image: string;
  imageAlt: string;
  priceCents: number;
  currency: "USD";
  description: string;
  collection: Category;
  set: string;
  language: "English" | "Japanese";
  quantity: number;
  availability: "Sample available" | "Sample unavailable";
}>;
export type Product = ProductBase & (
  | { category: "sealed"; format: "Booster box" | "Booster pack" | "Collection box"; packCount: number }
  | { category: "singles"; condition: (typeof conditions)[number]; cardNumber: string; finish: "Holo" | "Reverse holo" | "Standard" }
  | { category: "graded"; cardNumber: string; grading: Readonly<{ label: "Illustrative grade"; company: (typeof gradingCompanies)[number]; grade: string }> }
);
export const categoryLabels: Record<CatalogFilter, string> = {
  all: "All samples", sealed: "Sealed", singles: "Singles", graded: "Slabs",
};
