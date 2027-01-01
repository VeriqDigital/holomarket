import { sellerConditions, sellerGradingCompanies, sellerLimits, type CardDraft, type SellerContact, type SubmissionCard } from "./model.ts";

export type Errors = Record<string, string>;

function textError(value: string, label: string, required = false, max: number = sellerLimits.text) {
  if (required && !/[^\s\p{Cf}]/u.test(value)) return "Enter " + label + ".";
  if (value.length > max) return "Keep " + label + " to " + max + " characters or fewer.";
  if (/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(value)) return "Remove control characters from " + label + ".";
}

function notesError(value: string) {
  return textError(value.replace(/[\r\n\t]/g, " "), "notes", false, sellerLimits.notes);
}

export function validateCard(draft: CardDraft): Errors {
  const errors: Errors = {};
  for (const [key, label] of [["name", "a card name"], ["game", "the game"], ["setName", "the set"], ["cardNumber", "the card number"], ["language", "the language"]] as const) {
    const error = textError(draft[key], label, key === "name");
    if (error) errors[key] = error;
  }
  if (draft.releaseYear && !/^\d{4}$/.test(draft.releaseYear)) errors.releaseYear = "Enter a four-digit year or leave it blank.";
  const notes = notesError(draft.notes);
  if (notes) errors.notes = notes;
  if (draft.type === "raw") {
    if (!(sellerConditions as readonly string[]).includes(draft.condition)) errors.condition = "Choose a condition or Not sure.";
    if (!/^[1-9]\d{0,2}$/.test(draft.quantity) || Number(draft.quantity) > sellerLimits.quantity) errors.quantity = "Enter a whole quantity from 1 to " + sellerLimits.quantity + ".";
    const finish = textError(draft.finish, "finish or variant");
    if (finish) errors.finish = finish;
  } else {
    if (!(sellerGradingCompanies as readonly string[]).includes(draft.company)) errors.company = "Choose a grading company.";
    const company = textError(draft.otherCompany, "the grading company name", draft.company === "Other");
    if (company) errors.otherCompany = company;
    const grade = textError(draft.grade, "the grade shown on the label", true, 40);
    if (grade) errors.grade = grade;
    const cert = textError(draft.certification, "the certification number");
    if (cert) errors.certification = cert;
  }
  return errors;
}

export function prepareCard(draft: CardDraft): SubmissionCard | null {
  if (Object.keys(validateCard(draft)).length) return null;
  const common = {
    ...draft, name: draft.name.trim(), game: draft.game.trim(), setName: draft.setName.trim(),
    cardNumber: draft.cardNumber.trim(), language: draft.language.trim(), notes: draft.notes.trim(),
  };
  return common.type === "raw"
    ? { ...common, quantity: Number(common.quantity), finish: common.finish.trim() }
    : { ...common, grade: common.grade.trim(), certification: common.certification.trim(), otherCompany: common.company === "Other" ? common.otherCompany.trim() : "" };
}

export function validEmail(value: string) {
  if (value.length > 254 || /[\s\x00-\x1f\x7f]/.test(value)) return false;
  const [local, domain, extra] = value.split("@");
  return extra === undefined && !!local && local.length <= 64 &&
    /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*$/i.test(local) &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain);
}

export function validateContact(contact: SellerContact): Errors {
  const errors: Errors = {};
  for (const key of ["firstName", "lastName"] as const) {
    const error = textError(contact[key], key === "firstName" ? "a first name" : "a last name", true);
    if (error) errors[key] = error;
  }
  const { email, phone, preferred } = contact;
  if (!email.trim() && !phone.trim()) errors.email = "Enter an email address or a phone number.";
  if (email && !validEmail(email)) errors.email = "Enter a valid email address or leave it blank.";
  const digits = phone.replace(/\D/g, "").length;
  if (phone && (phone.length > 40 || !/^\+?[\d ().-]+$/.test(phone) || digits < 7 || digits > 15)) {
    errors.phone = "Enter a phone number with 7 to 15 digits or leave it blank.";
  }
  if (!["", "Phone", "Email"].includes(preferred) || (preferred === "Phone" && !phone) || (preferred === "Email" && !email)) {
    errors.preferred = "Choose a contact method you provided.";
  }
  const notes = notesError(contact.notes);
  if (notes) errors.notes = notes;
  return errors;
}

export function submissionReadiness(cards: readonly SubmissionCard[], contact: SellerContact) {
  const errors: string[] = [];
  if (!cards.length) errors.push("Add at least one card before continuing.");
  if (cards.length > sellerLimits.cards) errors.push("Use a CSV for more than 50 entries.");
  if (new Set(cards.map(card => card.id)).size !== cards.length || cards.some(card => !card.id.trim())) errors.push("Card identifiers must be present and unique.");
  for (const card of cards) {
    const draft: CardDraft = card.type === "raw" ? { ...card, quantity: String(card.quantity) } : card;
    if (Object.keys(validateCard(draft)).length) errors.push("Review the card details.");
  }
  if (Object.keys(validateContact(contact)).length) errors.push("Review the contact information.");
  return { ready: errors.length === 0, errors };
}
