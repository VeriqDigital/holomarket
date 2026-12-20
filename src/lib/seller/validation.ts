import { imageTypes, sellerConditions, sellerGradingCompanies, sellerLimits, type CardDraft, type SellerContact, type SubmissionCard } from "./model.ts";

export type Errors = Record<string, string>;
export function validateImage(file: Pick<File, "type" | "size">, limit: number = sellerLimits.imageBytes): string | undefined {
  if (!(imageTypes as readonly string[]).includes(file.type)) return "Choose a JPEG, PNG or WebP image.";
  if (file.size <= 0) return "This image is empty. Choose another file.";
  if (file.size > limit) return `Choose an image no larger than ${limit / (1024 * 1024)} MB.`;
}
function textError(value: string, label: string, required = true, max: number = sellerLimits.text) {
  if (required && !value.trim()) return `Enter ${label}.`;
  if (value.trim().length > max) return `Keep ${label} to ${max} characters or fewer.`;
}
export function validateCard(draft: CardDraft): Errors {
  const errors: Errors = {};
  for (const [key, label] of [["name", "a card name"], ["setName", "a set name"], ["cardNumber", "a card number"], ["language", "a language"]] as const) {
    const error = textError(draft[key], label); if (error) errors[key] = error;
  }
  if (draft.releaseYear && !/^\d{4}$/.test(draft.releaseYear.trim())) errors.releaseYear = "Enter a four-digit year or leave it blank.";
  const notesError = textError(draft.notes, "notes", false, sellerLimits.notes); if (notesError) errors.notes = notesError;
  if (draft.type === "raw") {
    if (!(sellerConditions as readonly string[]).includes(draft.condition)) errors.condition = "Choose a provisional condition or Not sure.";
    if (!/^\d+$/.test(draft.quantity) || !Number.isSafeInteger(Number(draft.quantity)) || Number(draft.quantity) < 1 || Number(draft.quantity) > sellerLimits.quantity) errors.quantity = `Enter a whole quantity from 1 to ${sellerLimits.quantity}.`;
    const finishError = textError(draft.finish, "finish or variant", false); if (finishError) errors.finish = finishError;
  } else {
    if (!(sellerGradingCompanies as readonly string[]).includes(draft.company)) errors.company = "Choose a grading company.";
    if (draft.company === "Other") { const error = textError(draft.otherCompany, "the grading company name"); if (error) errors.otherCompany = error; }
    const gradeError = textError(draft.grade, "the grade shown on the label", true, 40); if (gradeError) errors.grade = gradeError;
    const certError = textError(draft.certification, "a certification number", true, 120); if (certError) errors.certification = certError;
  }
  for (const side of ["front", "back"] as const) { const file = draft.photos[side]; const error = file && validateImage(file); if (error) errors[side] = error; }
  return errors;
}
export function prepareCard(draft: CardDraft): SubmissionCard | null {
  if (Object.keys(validateCard(draft)).length) return null;
  const common = { ...draft, name: draft.name.trim(), setName: draft.setName.trim(), cardNumber: draft.cardNumber.trim(), releaseYear: draft.releaseYear.trim(), language: draft.language.trim(), notes: draft.notes.trim() };
  return common.type === "raw" ? { ...common, quantity: Number(common.quantity), finish: common.finish.trim() } : { ...common, grade: common.grade.trim(), certification: common.certification.trim(), otherCompany: common.company === "Other" ? common.otherCompany.trim() : "" };
}
export function validateContact(contact: SellerContact): Errors {
  const errors: Errors = {};
  for (const key of ["firstName", "lastName"] as const) { const error = textError(contact[key], key === "firstName" ? "a first name" : "a last name"); if (error) errors[key] = error; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim()) || contact.email.trim().length > 254) errors.email = "Enter an email address, such as seller@example.com. Use fictional details in this preview.";
  if (contact.phone.trim().length > 60) errors.phone = "Keep the optional phone number to 60 characters or fewer.";
  const notesError = textError(contact.notes, "additional notes", false, sellerLimits.notes); if (notesError) errors.notes = notesError;
  return errors;
}
export function submissionReadiness(cards: readonly SubmissionCard[], contact: SellerContact): { ready: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!cards.length) errors.push("Add at least one card before continuing.");
  if (cards.length > sellerLimits.cards) errors.push(`This preview supports up to ${sellerLimits.cards} card entries.`);
  if (new Set(cards.map(card => card.id)).size !== cards.length || cards.some(card => !card.id.trim())) errors.push("Card identifiers must be present and unique.");
  for (const card of cards) {
    const draft: CardDraft = card.type === "raw" ? { ...card, quantity: String(card.quantity) } : card;
    if (Object.keys(validateCard(draft)).length) errors.push(`Review the details for ${card.name || "an unnamed card"}.`);
  }
  if (Object.keys(validateContact(contact)).length) errors.push("Review the contact information.");
  return { ready: errors.length === 0, errors };
}
