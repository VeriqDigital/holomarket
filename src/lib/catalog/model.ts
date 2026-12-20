export const categories = ["sealed", "singles", "graded"] as const;
export type Category = (typeof categories)[number];
export type CatalogFilter = Category | "all";
export const conditions = ["Near mint", "Lightly played", "Moderately played"] as const;
export const gradingCompanies = ["PSA", "CGC", "BGS"] as const;
type ProductBase = Readonly<{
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
  all: "All samples", sealed: "Sealed products", singles: "Singles", graded: "Graded slabs",
};
