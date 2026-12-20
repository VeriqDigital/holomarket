"use client";
import { useState } from "react";
import {
  sellerConditions,
  sellerGradingCompanies,
  sellerLimits,
  type CardDraft,
  type SubmissionCard,
} from "@/lib/seller/model";
import {
  prepareCard,
  validateCard,
  type Errors,
} from "@/lib/seller/validation";
import { ErrorSummary, Field, fieldA11y } from "./form-field";
import { PhotoSlot } from "./photo-slot";

export function CardEditor({
  draft,
  onChange,
  onSave,
  onCancel,
  editing,
}: {
  draft: CardDraft;
  onChange: (draft: CardDraft) => void;
  onSave: (card: SubmissionCard) => void;
  onCancel: () => void;
  editing: boolean;
}) {
  const [errors, setErrors] = useState<Errors>({});
  function update(key: string, value: string) {
    onChange({ ...draft, [key]: value });
    setErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  function textField(
    id: "name" | "setName" | "cardNumber" | "language" | "releaseYear",
    label: string,
    hint?: string,
  ) {
    return (
      <Field key={id} id={id} label={label} hint={hint} error={errors[id]}>
        <input
          {...fieldA11y(id, errors, !!hint)}
          value={draft[id]}
          maxLength={sellerLimits.text}
          required={id !== "releaseYear"}
          inputMode={id === "releaseYear" ? "numeric" : undefined}
          autoComplete="off"
          onChange={(event) => update(id, event.target.value)}
        />
      </Field>
    );
  }
  return (
    <form
      className="seller-card-editor"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const problems = validateCard(draft);
        setErrors(problems);
        const card = prepareCard(draft);
        if (card) onSave(card);
        else
          requestAnimationFrame(() =>
            document.getElementById(Object.keys(problems)[0])?.focus(),
          );
      }}
    >
      <div className="seller-section-heading">
        <div>
          <p className="eyebrow">{editing ? "Edit entry" : "New entry"}</p>
          <h3>
            {draft.type === "raw" ? "Raw card details" : "Graded card details"}
          </h3>
        </div>
        <span className="stock-note">Required unless marked optional</span>
      </div>
      <ErrorSummary errors={errors} />
      <div className="seller-fields">
        {textField("name", "Card name")}
        {textField("setName", "Set name")}
        {textField(
          "cardNumber",
          "Card number",
          "Use the printed card number, such as 001/100. No database lookup is performed.",
        )}
        {textField(
          "releaseYear",
          "Release year (optional)",
          "Four-digit year, if known.",
        )}
        {textField(
          "language",
          "Language",
          "For example, English or Japanese. Other languages can be entered.",
        )}
        {draft.type === "raw" ? (
          <>
            <Field
              id="condition"
              label="Condition (provisional)"
              hint="Interface examples only. These are not Holo Market's confirmed buying standards."
              error={errors.condition}
            >
              <select
                {...fieldA11y("condition", errors, true)}
                value={draft.condition}
                required
                onChange={(event) => update("condition", event.target.value)}
              >
                <option value="">Choose a condition</option>
                {sellerConditions.map((condition) => (
                  <option key={condition}>{condition}</option>
                ))}
              </select>
            </Field>
            <Field
              id="finish"
              label="Finish or variant (optional)"
              hint="For example, holo, reverse holo or a known variant."
              error={errors.finish}
            >
              <input
                {...fieldA11y("finish", errors, true)}
                value={draft.finish}
                maxLength={sellerLimits.text}
                onChange={(event) => update("finish", event.target.value)}
              />
            </Field>
            <Field
              id="quantity"
              label="Quantity"
              hint={`Whole numbers from 1 to ${sellerLimits.quantity} for this preview. Not a confirmed buying limit.`}
              error={errors.quantity}
            >
              <input
                {...fieldA11y("quantity", errors, true)}
                type="number"
                min="1"
                max={sellerLimits.quantity}
                step="1"
                required
                value={draft.quantity}
                onChange={(event) => update("quantity", event.target.value)}
              />
            </Field>
          </>
        ) : (
          <>
            <Field
              id="company"
              label="Grading company"
              hint="Proposed options only; acceptance by Holo Market is not confirmed."
              error={errors.company}
            >
              <select
                {...fieldA11y("company", errors, true)}
                value={draft.company}
                required
                onChange={(event) => update("company", event.target.value)}
              >
                <option value="">Choose a company</option>
                {sellerGradingCompanies.map((company) => (
                  <option key={company}>{company}</option>
                ))}
              </select>
            </Field>
            {draft.company === "Other" && (
              <Field
                id="otherCompany"
                label="Other grading company"
                error={errors.otherCompany}
              >
                <input
                  {...fieldA11y("otherCompany", errors)}
                  required
                  value={draft.otherCompany}
                  maxLength={sellerLimits.text}
                  onChange={(event) =>
                    update("otherCompany", event.target.value)
                  }
                />
              </Field>
            )}
            <Field
              id="grade"
              label="Grade"
              hint="Enter the grade or designation printed on the label."
              error={errors.grade}
            >
              <input
                {...fieldA11y("grade", errors, true)}
                required
                value={draft.grade}
                maxLength={40}
                onChange={(event) => update("grade", event.target.value)}
              />
            </Field>
            <Field
              id="certification"
              label="Certification number"
              hint="Use a fictional value. Numbers are not verified; formats vary by company."
              error={errors.certification}
            >
              <input
                {...fieldA11y("certification", errors, true)}
                required
                value={draft.certification}
                maxLength={120}
                autoComplete="off"
                onChange={(event) =>
                  update("certification", event.target.value)
                }
              />
            </Field>
            <p className="field-hint field-wide">
              Each graded entry represents one slab. Add another entry for
              another certification.
            </p>
          </>
        )}
        <Field
          id="notes"
          label="Card notes (optional)"
          wide
          error={errors.notes}
        >
          <textarea
            {...fieldA11y("notes", errors)}
            rows={3}
            maxLength={sellerLimits.notes}
            value={draft.notes}
            onChange={(event) => update("notes", event.target.value)}
          />
        </Field>
      </div>
      <fieldset className="seller-photos">
        <legend>Photos (optional)</legend>
        <p className="stock-note">
          Images stay in temporary page memory. Nothing is uploaded or saved to
          browser storage.
        </p>
        <div className="photo-grid">
          {(["front", "back"] as const).map((side) => (
            <PhotoSlot
              key={side}
              side={side}
              cardType={draft.type}
              file={draft.photos[side]}
              onChange={(file) =>
                onChange({
                  ...draft,
                  photos: { ...draft.photos, [side]: file },
                })
              }
            />
          ))}
        </div>
      </fieldset>
      <div className="seller-actions">
        <button type="submit" className="button button-primary">
          {editing ? "Save changes" : "Save card"}
        </button>
        <button
          type="button"
          className="button seller-secondary"
          onClick={onCancel}
        >
          Cancel {editing ? "changes" : "card"}
        </button>
      </div>
    </form>
  );
}
