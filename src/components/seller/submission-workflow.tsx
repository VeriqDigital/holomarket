"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { sellerLimits, steps } from "@/lib/seller/model";
import { useSellerSubmission } from "./use-seller-submission";
import { CardEditor } from "./card-editor";
import { CardSummary } from "./card-summary";
import { ContactForm } from "./contact-form";
import { ConfirmDialog } from "./confirm-dialog";
import { Completion, Review, SellerNotice } from "./review";

export function SubmissionWorkflow({ siteKey }: { siteKey: string | null }) {
  const state = useSellerSubmission();
  const heading = useRef<HTMLHeadingElement>(null);
  const signature = `${state.step}-${state.completed}-${state.draft?.id ?? ""}`;
  const previousSignature = useRef(signature);
  useEffect(() => {
    if (previousSignature.current !== signature) {
      heading.current?.focus();
      previousSignature.current = signature;
    }
  }, [signature]);
  const summary = (
    <div className="seller-card-list">
      {state.cards.map((card, index) => (
        <CardSummary
          key={card.id}
          card={card}
          index={index}
          onEdit={() => state.edit(card)}
          onRemove={() => state.setConfirmation({ removeId: card.id })}
        />
      ))}
    </div>
  );
  return (
    <div className="seller-workflow">
      {!state.completed && <SellerNotice siteKey={siteKey} />}
      <ol className="seller-steps" aria-label="Submission progress">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={
              !state.completed && state.step === index ? "step" : undefined
            }
          >
            <span className="step-number" aria-hidden="true">
              {index + 1}
            </span>
            <span>
              {label}
              {!state.completed && state.step === index && (
                <span className="sr-only"> (current step)</span>
              )}
            </span>
          </li>
        ))}
      </ol>
      <div className="seller-workspace">
        <div className="seller-workspace-main">
          <div className="seller-step-intro">
            <p className="eyebrow">
              {state.completed
                ? "Seller portal"
                : `Step ${state.step + 1} of 4`}
            </p>
            <h2 ref={heading} tabIndex={-1} id="seller-step-heading">
              {state.completed
                ? state.reference ? "Submission accepted" : "Local preview complete"
                : steps[state.step]}
            </h2>
          </div>
          <p role="status" aria-live="polite" className="seller-status-message">
            {state.message}
          </p>
          {state.completed ? (
            <Completion reference={state.reference ?? ""} onReset={state.clear} />
          ) : (
            <>
              {state.step === 0 && (
                <>
                  {state.draft ? (
                    <CardEditor
                      key={state.draft.id}
                      draft={state.draft}
                      onChange={state.setDraft}
                      onSave={state.save}
                      onCancel={state.cancel}
                      editing={state.cards.some(
                        (card) => card.id === state.draft?.id,
                      )}
                    />
                  ) : (
                    <>
                      <p className="seller-step-description">
                        Add an individual card, or build a collection with
                        multiple entries. Raw copies can share an entry when
                        their details match. Add each graded slab separately.
                      </p>
                      <div className="seller-add-actions">
                        <button
                          type="button"
                          className="button button-primary"
                          onClick={() => state.add("raw")}
                        >
                          Add a raw card +
                        </button>
                        <button
                          type="button"
                          className="button seller-secondary"
                          onClick={() => state.add("graded")}
                        >
                          Add a graded card +
                        </button>
                      </div>
                      {state.cards.length ? (
                        summary
                      ) : (
                        <div className="seller-empty">
                          <h3>Your card list starts here.</h3>
                          <p>
                            Choose raw or graded above.
                          </p>
                        </div>
                      )}
                      <div className="seller-actions">
                        <button
                          type="button"
                          className="button button-primary"
                          onClick={state.next}
                        >
                          Continue to review cards →
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}
              {state.step === 1 && (
                <>
                  <p className="seller-step-description">
                    Check names, card attributes, and quantities. Edit or remove any entry before continuing.
                  </p>
                  {summary}
                  <div className="seller-actions">
                    <button
                      className="button button-primary"
                      type="button"
                      onClick={state.next}
                    >
                      Continue to contact information →
                    </button>
                    <button
                      className="button seller-secondary"
                      type="button"
                      onClick={() => state.go(0)}
                    >
                      Back to add cards
                    </button>
                  </div>
                </>
              )}
              {state.step === 2 && (
                <ContactForm
                  contact={state.contact}
                  onChange={state.setContact}
                  compensation={state.compensation}
                  onCompensation={state.setCompensation}
                  errors={state.contactErrors}
                  onContinue={state.next}
                  onBack={() => state.go(1)}
                />
              )}
              {state.step === 3 && (
                <Review siteKey={siteKey} contact={state.contact} compensation={state.compensation}
                  collection={{ type: "manual", cards: state.cards }}
                  onComplete={state.complete} onEditContact={() => state.go(2)}>
                  {summary}
                </Review>
              )}
            </>
          )}
        </div>
        {!state.completed && <aside
          className="seller-session-info"
          aria-labelledby="session-heading"
        >
          <p className="eyebrow">Your draft</p>
          <h2 id="session-heading">The collection so far.</h2>
          <p className="seller-entry-count">
            {state.cards.length}{" "}
            {state.cards.length === 1 ? "entry" : "entries"} ·{" "}
            {state.totalQuantity} {state.totalQuantity === 1 ? "card" : "cards"}
          </p>
          <p>
            Review your entries before continuing.
          </p>
          <p className="stock-note">
            For more than {sellerLimits.cards} entries, <Link href="/sell/submit" className="text-link">use a CSV</Link>.
          </p>
          {state.step !== 3 && <button
            type="button"
            className="text-link seller-text-button"
            onClick={() => state.setConfirmation("clear")}
          >
            Clear submission
          </button>}
        </aside>}
      </div>
      {state.confirmation && (
        <ConfirmDialog
          title={
            state.confirmation === "clear"
              ? "Clear this draft?"
              : "Remove this card?"
          }
          description={
            state.confirmation === "clear"
              ? "All saved entries, unsaved card details and contact information will be removed from this page. This cannot be undone."
              : "This entry will be removed from your draft."
          }
          confirmLabel={
            state.confirmation === "clear"
              ? "Clear draft"
              : "Remove card"
          }
          onConfirm={state.confirm}
          onCancel={() => state.setConfirmation(null)}
        />
      )}
    </div>
  );
}
