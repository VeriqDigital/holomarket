// Provisional UI limits only; this does not inspect or parse CSV contents.
export const collectionLimits = { fileBytes: 10 * 1024 * 1024 } as const;
export const compensationOptions = ["Cash", "Store credit", "No preference"] as const;
export type Compensation = typeof compensationOptions[number];
export function validateCollectionFile(file: Pick<File, "name" | "size">): string | undefined {
  if (!/\.csv$/i.test(file.name)) return "Choose a .csv export from DeckTradr or Collectr.";
  if (file.size <= 0) return "This file is empty. Choose another CSV file.";
  if (file.size > collectionLimits.fileBytes) return "Choose a CSV file no larger than 10 MB (provisional preview limit).";
}
