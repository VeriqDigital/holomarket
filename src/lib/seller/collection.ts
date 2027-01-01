export const collectionLimits = { fileBytes: 3 * 1024 * 1024 } as const;
export const compensationOptions = ["Cash", "Store credit", "No preference"] as const;
export type Compensation = typeof compensationOptions[number];
export function validateCollectionFile(file: Pick<File, "name" | "size">): string | undefined {
  if (!/\.csv$/i.test(file.name)) return "Choose a .csv file.";
  if (file.size <= 0) return "This file is empty. Choose another CSV file.";
  if (file.size > collectionLimits.fileBytes) return "Choose a CSV file no larger than 3 MiB.";
}
