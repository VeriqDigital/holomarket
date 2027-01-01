import { compensationOptions, type Compensation } from "./collection.ts";
import { sellerLimits, type SellerContact, type SubmissionCard } from "./model.ts";
import { submissionReadiness, validateContact } from "./validation.ts";
import { validateCsv } from "./csv.ts";

export const invalidRequest = "Check the submission details and try again.";
export const maxBodyBytes = 4250000;
export type Submission = {
  contact: SellerContact;
  compensation: Compensation;
} & ({ type: "manual"; cards: SubmissionCard[] } | { type: "csv"; attachment: Buffer });

function record(value: unknown, keys: string[], numeric?: string) {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).length !== keys.length) throw new Error(invalidRequest);
  const data = value as Record<string, unknown>;
  for (const key of keys) {
    if (!Object.hasOwn(data, key) || typeof data[key] !== (key === numeric ? "number" : "string")) throw new Error(invalidRequest);
    const field = data[key];
    if (typeof field === "string" && !field.isWellFormed()) throw new Error(invalidRequest);
  }
  return Object.fromEntries(keys.map(key => [key, data[key]]));
}

function card(value: unknown): SubmissionCard {
  const common = ["type", "id", "name", "game", "setName", "cardNumber", "releaseYear", "language", "notes"];
  const raw = (value as { type?: string } | null)?.type === "raw";
  const fields = raw ? ["condition", "finish", "quantity"] : ["company", "otherCompany", "grade", "certification"];
  const data = record(value, [...common, ...fields], raw ? "quantity" : undefined) as SubmissionCard;
  if (!/^[a-zA-Z0-9-]{1,64}$/.test(data.id) || (data.type !== "raw" && data.type !== "graded")) throw new Error(invalidRequest);
  if (data.type === "graded" && data.company !== "Other" && data.otherCompany) throw new Error(invalidRequest);
  return data;
}

export function parseSubmission(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(invalidRequest);
  const data = value as Record<string, unknown>;
  const { type, token, website, compensation } = data;
  const keys = ["type", "token", "website", "compensation", "contact", type === "csv" ? "file" : "cards"];
  if (Object.keys(data).length !== keys.length || !keys.every(key => Object.hasOwn(data, key)) ||
      website !== "" || typeof token !== "string" || !token.trim() || token.length > 2048 ||
      typeof compensation !== "string" || !(compensationOptions as readonly string[]).includes(compensation)) throw new Error(invalidRequest);
  const contact = record(data.contact, ["firstName", "lastName", "email", "phone", "preferred", "notes"]) as SellerContact;
  if (Object.keys(validateContact(contact)).length) throw new Error("Check your contact information.");
  const shared = { contact, compensation: compensation as Compensation };
  let submission: Submission;
  if (type === "csv") {
    const file = record(data.file, ["name", "content"]);
    const name = file.name as string;
    if (name.length > 255 || /[\\/\x00-\x1f]/.test(name)) throw new Error(invalidRequest);
    submission = { ...shared, type, attachment: validateCsv(name, file.content as string) };
  } else if (type === "manual" && Array.isArray(data.cards) && data.cards.length <= sellerLimits.cards) {
    const cards = data.cards.map(card);
    if (!submissionReadiness(cards, contact).ready) throw new Error("Check your card details and entry count.");
    submission = { ...shared, type, cards };
  } else throw new Error(invalidRequest);
  return { token, submission };
}
