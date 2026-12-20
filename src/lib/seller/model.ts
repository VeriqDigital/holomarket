export const sellerConditions = ["Near mint", "Lightly played", "Moderately played", "Heavily played", "Damaged", "Not sure"] as const;
export const sellerGradingCompanies = ["PSA", "BGS", "CGC", "Other"] as const;
export const sellerLimits = { imageBytes: 10 * 1024 * 1024, quantity: 999, cards: 50, text: 120, notes: 1500 } as const;
export const imageTypes = ["image/jpeg", "image/png", "image/webp"] as const;
export type CardType = "raw" | "graded";
export type Photos = { front: File | null; back: File | null };
type CardBase = {
  id: string;
  name: string;
  setName: string;
  cardNumber: string;
  releaseYear: string;
  language: string;
  notes: string;
  photos: Photos;
};
export type SubmissionCard = CardBase & (
  | { type: "raw"; condition: string; finish: string; quantity: number }
  | { type: "graded"; company: string; otherCompany: string; grade: string; certification: string }
);
export type CardDraft = CardBase & (
  | { type: "raw"; condition: string; finish: string; quantity: string }
  | { type: "graded"; company: string; otherCompany: string; grade: string; certification: string }
);
export type SellerContact = { firstName: string; lastName: string; email: string; phone: string; notes: string };
export const emptyContact: SellerContact = { firstName: "", lastName: "", email: "", phone: "", notes: "" };
export const steps = ["Add cards", "Review cards", "Contact information", "Final review"] as const;

export function newCardDraft(type: CardType, id: string): CardDraft {
  const base = { id, name: "", setName: "", cardNumber: "", releaseYear: "", language: "English", notes: "", photos: { front: null, back: null } };
  return type === "raw" ? { ...base, type, condition: "", finish: "", quantity: "1" } : { ...base, type, company: "", otherCompany: "", grade: "", certification: "" };
}
export function editCardDraft(card: SubmissionCard): CardDraft {
  return card.type === "raw" ? { ...card, quantity: String(card.quantity) } : { ...card };
}
export function saveCard(cards: readonly SubmissionCard[], card: SubmissionCard): readonly SubmissionCard[] {
  return cards.some(item => item.id === card.id) ? cards.map(item => item.id === card.id ? card : item) : [...cards, card];
}
export function removeCard(cards: readonly SubmissionCard[], id: string): readonly SubmissionCard[] {
  return cards.filter(card => card.id !== id);
}
export function cardQuantity(card: SubmissionCard) { return card.type === "raw" ? card.quantity : 1; }
