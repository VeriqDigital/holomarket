import { sellerLimits, type SellerContact } from "@/lib/seller/model";
import { compensationOptions, type Compensation } from "@/lib/seller/collection";
import type { Errors } from "@/lib/seller/validation";
import { ErrorSummary, Field, fieldA11y } from "./form-field";

type Props = {
  contact: SellerContact;
  onChange: (contact: SellerContact) => void;
  compensation: Compensation;
  onCompensation: (value: Compensation) => void;
  errors: Errors;
  onContinue: () => void;
  onBack: () => void;
  backLabel?: string;
};

export function ContactForm({ contact, onChange, compensation, onCompensation, errors, onContinue, onBack, backLabel = "Back to cards" }: Props) {
  const fields = [
    ["firstName", "First name", "text", "given-name", sellerLimits.text],
    ["lastName", "Last name", "text", "family-name", sellerLimits.text],
    ["email", "Email address", "email", "email", 254],
    ["phone", "Phone number", "tel", "tel", 40],
  ] as const;
  return <form noValidate onSubmit={event => { event.preventDefault(); onContinue(); }} className="seller-contact-form">
    <p className="seller-step-description">Enter your name and at least one contact method. You can provide both.</p>
    <ErrorSummary errors={errors} />
    <div className="seller-fields">
      {fields.map(([id, label, type, autocomplete, maxLength]) =>
        <Field key={id} id={id} label={label} error={errors[id]}>
          <input {...fieldA11y(id, errors)} type={type} autoComplete={autocomplete}
            required={id === "firstName" || id === "lastName"} maxLength={maxLength}
            value={contact[id]} onChange={event => onChange({ ...contact, [id]: event.target.value })} />
        </Field>
      )}
      {contact.email && contact.phone && <Field id="preferred" label="Preferred contact method" error={errors.preferred}>
        <select {...fieldA11y("preferred", errors)} value={contact.preferred} onChange={event => onChange({ ...contact, preferred: event.target.value as SellerContact["preferred"] })}>
          <option value="">Either</option>
          <option>Email</option>
          <option>Phone</option>
        </select>
      </Field>}
      <Field id="compensation" label="Compensation preference">
        <select id="compensation" value={compensation} onChange={event => onCompensation(event.target.value as Compensation)}>
          {compensationOptions.map(option => <option key={option}>{option}</option>)}
        </select>
      </Field>
      <Field id="notes" label="Additional notes (optional)" wide hint="Leave out payment details, banking information and identity documents." error={errors.notes}>
        <textarea {...fieldA11y("notes", errors, true)} rows={4} maxLength={sellerLimits.notes}
          value={contact.notes} onChange={event => onChange({ ...contact, notes: event.target.value })} />
      </Field>
    </div>
    <div className="seller-actions">
      <button type="submit" className="button button-primary">Continue to final review →</button>
      <button type="button" className="button seller-secondary" onClick={onBack}>{backLabel}</button>
    </div>
  </form>;
}
