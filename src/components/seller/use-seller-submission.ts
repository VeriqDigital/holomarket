"use client";
import { useState } from "react";
import { cardQuantity, editCardDraft, emptyContact, newCardDraft, removeCard, saveCard, sellerLimits, type CardDraft, type CardType, type SellerContact, type SubmissionCard } from "@/lib/seller/model";
import { submissionReadiness, validateContact, type Errors } from "@/lib/seller/validation";

export function useSellerSubmission() {
  const [cards, setCards] = useState<readonly SubmissionCard[]>([]);
  const [draft, setDraft] = useState<CardDraft | null>(null);
  const [contact, setContact] = useState<SellerContact>({ ...emptyContact });
  const [step, setStep] = useState(0);
  const [returnStep, setReturnStep] = useState(0);
  const [contactErrors, setContactErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);
  const [confirmation, setConfirmation] = useState<"clear" | { removeId: string } | null>(null);
  function add(type: CardType) {
    if (cards.length >= sellerLimits.cards) { setMessage(`This preview supports up to ${sellerLimits.cards} entries. Edit or remove an entry to continue.`); return; }
    setReturnStep(0); setDraft(newCardDraft(type, crypto.randomUUID())); setMessage("");
  }
  function edit(card: SubmissionCard) { setReturnStep(step); setDraft(editCardDraft(card)); setStep(0); setMessage(""); }
  function save(card: SubmissionCard) { setCards(previous => saveCard(previous, card)); setDraft(null); setStep(returnStep); setMessage(`${card.name} saved to this local preview.`); }
  function cancel() { setDraft(null); setStep(returnStep); setMessage("Card editing cancelled. Saved entries are unchanged."); }
  function go(next: number) { setStep(next); setMessage(""); }
  function next() {
    if (draft) { setMessage("Save or cancel the card before continuing. Your entered details are still here."); return; }
    if (!cards.length) { setMessage("Add and save at least one card before continuing."); return; }
    if (step === 2) {
      const errors = validateContact(contact); setContactErrors(errors);
      if (Object.keys(errors).length) { requestAnimationFrame(() => document.getElementById(Object.keys(errors)[0] === "notes" ? "contactNotes" : Object.keys(errors)[0])?.focus()); return; }
    }
    go(Math.min(step + 1, 3));
  }
  function complete() {
    const readiness = submissionReadiness(cards, contact);
    if (!readiness.ready) { setMessage(readiness.errors.join(" ")); return; }
    setCompleted(true); setMessage("");
  }
  function confirm() {
    if (confirmation === "clear") {
      setCards([]); setDraft(null); setContact({ ...emptyContact }); setContactErrors({}); setStep(0); setReturnStep(0); setCompleted(false); setMessage("The local preview has been cleared, including contact information and photos.");
    } else if (confirmation) {
      const removed = cards.find(card => card.id === confirmation.removeId);
      setCards(previous => removeCard(previous, confirmation.removeId));
      setMessage(`${removed?.name ?? "Card"} removed from this local preview.`);
      if (cards.length === 1) setStep(0);
    }
    setConfirmation(null);
    requestAnimationFrame(() => document.getElementById("seller-step-heading")?.focus());
  }
  return { cards, draft, setDraft, contact, setContact: (nextContact: SellerContact) => { setContact(nextContact); setContactErrors({}); }, step, go, contactErrors, message, completed, setCompleted, confirmation, setConfirmation, add, edit, save, cancel, next, complete, confirm, totalQuantity: cards.reduce((total, card) => total + cardQuantity(card), 0) };
}
