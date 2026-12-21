import { sellerLimits, type SellerContact } from "@/lib/seller/model";
import type { Errors } from "@/lib/seller/validation";
import { ErrorSummary, Field, fieldA11y } from "./form-field";

export function ContactForm({ contact, onChange, errors, onContinue, onBack, backLabel = "Back to cards" }: { contact: SellerContact; onChange: (contact: SellerContact) => void; errors: Errors; onContinue: () => void; onBack: () => void; backLabel?: string }) {
  const fields = [
    ["firstName", "First name", "text", "given-name"], ["lastName", "Last name", "text", "family-name"], ["email", "Email address", "email", "email"], ["phone", "Phone number (optional)", "tel", "tel"],
  ] as const;
  return <form noValidate onSubmit={event => { event.preventDefault(); onContinue(); }} className="seller-contact-form">
    <p className="seller-notice"><strong>Use fictional contact information.</strong> These details stay in temporary page state and are not sent or saved. All fields are required unless marked optional.</p>
    <ErrorSummary errors={Object.fromEntries(Object.entries(errors).map(([key, value]) => [key === "notes" ? "contactNotes" : key, value]))} />
    <div className="seller-fields">{fields.map(([id, label, type, autocomplete]) => <Field key={id} id={id} label={label} error={errors[id]}><input {...fieldA11y(id, errors)} type={type} autoComplete={autocomplete} required={id !== "phone"} maxLength={id === "email" ? 254 : id === "phone" ? 60 : sellerLimits.text} value={contact[id]} onChange={event => onChange({ ...contact, [id]: event.target.value })} /></Field>)}<Field id="contactNotes" label="Additional notes (optional)" wide hint="Do not include banking information, payment details or identity documents." error={errors.notes}><textarea id="contactNotes" aria-describedby={`contactNotes-hint${errors.notes ? " contactNotes-error" : ""}`} aria-invalid={errors.notes ? true : undefined} rows={4} maxLength={sellerLimits.notes} value={contact.notes} onChange={event => onChange({ ...contact, notes: event.target.value })} /></Field></div>
    <div className="seller-actions"><button type="submit" className="button button-primary">Continue to final review →</button><button type="button" className="button seller-secondary" onClick={onBack}>{backLabel}</button></div>
  </form>;
}
