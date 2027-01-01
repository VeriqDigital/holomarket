"use client";
import type { Compensation } from "@/lib/seller/collection";
import { useState } from "react";
import { cardQuantity, editCardDraft, emptyContact, newCardDraft, removeCard, saveCard, sellerLimits, type CardDraft, type CardType, type SellerContact, type SubmissionCard } from "@/lib/seller/model";
import { validateContact, type Errors } from "@/lib/seller/validation";

export function useSellerSubmission() {
  const [cards, setCards] = useState<readonly SubmissionCard[]>([]);
  const [draft, setDraft] = useState<CardDraft | null>(null);
  const [contact, setContact] = useState<SellerContact>({ ...emptyContact });
  const [step, setStep] = useState(0);
  const [returnStep, setReturnStep] = useState(0);
  const [contactErrors, setContactErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [compensation, setCompensation] = useState<Compensation>("No preference");
  const [confirmation, setConfirmation] = useState<"clear" | { removeId: string } | null>(null);
  function add(type: CardType) {
    if (cards.length >= sellerLimits.cards) { setMessage(`For more than ${sellerLimits.cards} entries, use a CSV.`); return; }
    setReturnStep(0); setDraft(newCardDraft(type, crypto.randomUUID())); setMessage("");
  }
  function edit(card: SubmissionCard) { setReturnStep(step); setDraft(editCardDraft(card)); setStep(0); setMessage(""); }
  function save(card: SubmissionCard) { setCards(previous => saveCard(previous, card)); setDraft(null); setStep(returnStep); setMessage(`${card.name} added to your list.`); }
  function cancel() { setDraft(null); setStep(returnStep); setMessage("Card editing cancelled. Saved entries are unchanged."); }
  function go(next: number) { setStep(next); setMessage(""); }
  function next() {
    if (draft) { setMessage("Save or cancel the card before continuing. Your entered details are still here."); return; }
    if (!cards.length) { setMessage("Add and save at least one card before continuing."); return; }
    if (step === 2) {
      const errors = validateContact(contact); setContactErrors(errors);
      if (Object.keys(errors).length) { requestAnimationFrame(() => document.getElementById(Object.keys(errors)[0])?.focus()); return; }
    }
    go(Math.min(step + 1, 3));
  }
  function clear() {
    setCards([]);
    setDraft(null);
    setContact(emptyContact);
    setCompensation("No preference");
    setContactErrors({});
    setStep(0);
    setReturnStep(0);
    setReference(null);
    setMessage("");
  }
  function complete(value: string) {
    clear();
    setReference(value);
  }
  function confirm() {
    if (confirmation === "clear") {
      clear();
      setMessage("Your draft has been cleared.");
    } else if (confirmation) {
      const removed = cards.find(card => card.id === confirmation.removeId);
      setCards(previous => removeCard(previous, confirmation.removeId));
      setMessage(`${removed?.name ?? "Card"} removed from your list.`);
      if (cards.length === 1) setStep(0);
    }
    setConfirmation(null);
    requestAnimationFrame(() => document.getElementById("seller-step-heading")?.focus());
  }
  return { cards, draft, setDraft, contact, setContact: (nextContact: SellerContact) => { setContact({ ...nextContact, preferred: nextContact.email && nextContact.phone ? nextContact.preferred : "" }); setContactErrors({}); }, step, go, contactErrors, message, completed: reference !== null, reference, compensation, setCompensation, clear, confirmation, setConfirmation, add, edit, save, cancel, next, complete, confirm, totalQuantity: cards.reduce((total, card) => total + cardQuantity(card), 0) };
}
