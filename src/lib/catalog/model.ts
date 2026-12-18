export const categories = ["sealed", "singles", "graded"] as const;
export type Category = (typeof categories)[number];
export type CatalogFilter = Category | "all";
export type Product = Readonly<{
  id: string;
  handle: string;
  title: string;
  category: Category;
  image: string;
  imageAlt: string;
  priceCents: number;
  currency: "USD";
  condition?: "Near mint" | "Lightly played";
  grading?: Readonly<{ label: "Illustrative grade"; grade: string }>;
  availability: "Sample available" | "Sample unavailable";
}>;
export const categoryLabels: Record<CatalogFilter, string> = {
  all: "All samples", sealed: "Sealed products", singles: "Singles", graded: "Graded slabs",
};
