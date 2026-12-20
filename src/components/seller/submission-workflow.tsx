"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { sellerLimits, steps } from "@/lib/seller/model";
import { useSellerSubmission } from "./use-seller-submission";
import { CardEditor } from "./card-editor";
import { CardSummary } from "./card-summary";
import { ContactForm } from "./contact-form";
import { ConfirmDialog } from "./confirm-dialog";

export function SubmissionWorkflow() {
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
      <div className="seller-notice">
        <strong>Frontend demonstration only.</strong> Use fictional card and
        contact details. Nothing is submitted to Holo Market. Entries and photos
        are temporary and are lost when this page is reloaded or left.
      </div>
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
                ? "Local demonstration"
                : `Step ${state.step + 1} of 4`}
            </p>
            <h2 ref={heading} tabIndex={-1} id="seller-step-heading">
              {state.completed
                ? "Preview complete. Nothing sent."
                : steps[state.step]}
            </h2>
          </div>
          <p role="status" aria-live="polite" className="seller-status-message">
            {state.message}
          </p>
          {state.completed ? (
            <div className="seller-complete">
              <p>
                <strong>No submission was received by Holo Market.</strong> This
                was a local demonstration. No card details, contact information
                or photographs were transmitted, and no offer or tracking number
                was created.
              </p>
              <div className="seller-actions">
                <button
                  className="button button-primary"
                  type="button"
                  onClick={() => state.setCompleted(false)}
                >
                  Return to final review
                </button>
                <button
                  className="button seller-secondary"
                  type="button"
                  onClick={() => state.setConfirmation("clear")}
                >
                  Start a new preview
                </button>
              </div>
              <Link className="text-link" href="/sell">
                Back to seller information →
              </Link>
            </div>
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
                            Choose raw or graded above. Photos are optional in
                            this preview.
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
                    Check names, card attributes, quantities and temporary
                    photos. Edit or remove any entry before continuing.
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
                  errors={state.contactErrors}
                  onContinue={state.next}
                  onBack={() => state.go(1)}
                />
              )}
              {state.step === 3 && (
                <>
                  <p className="seller-step-description">
                    Review everything below. Completing this demo only changes
                    this page; it does not send a submission or request an
                    offer.
                  </p>
                  {summary}
                  <section
                    className="seller-contact-review"
                    aria-labelledby="contact-review-heading"
                  >
                    <div className="seller-section-heading">
                      <h3 id="contact-review-heading">
                        Contact information (fictional)
                      </h3>
                      <button
                        type="button"
                        className="text-link seller-text-button"
                        onClick={() => state.go(2)}
                      >
                        Edit contact information
                      </button>
                    </div>
                    <dl className="seller-attributes">
                      <div>
                        <dt>Name</dt>
                        <dd>
                          {state.contact.firstName} {state.contact.lastName}
                        </dd>
                      </div>
                      <div>
                        <dt>Email</dt>
                        <dd>{state.contact.email}</dd>
                      </div>
                      {state.contact.phone && (
                        <div>
                          <dt>Phone</dt>
                          <dd>{state.contact.phone}</dd>
                        </div>
                      )}
                    </dl>
                    {state.contact.notes && (
                      <p className="seller-notes">
                        <strong>Additional notes:</strong> {state.contact.notes}
                      </p>
                    )}
                  </section>
                  <p className="seller-notice">
                    Demonstration only. Holo Market will not receive these
                    details or photos. No business terms, acceptance or offer
                    are implied.
                  </p>
                  <div className="seller-actions">
                    <button
                      type="button"
                      className="button button-primary"
                      onClick={state.complete}
                    >
                      Complete demo preview
                    </button>
                    <button
                      type="button"
                      className="button seller-secondary"
                      onClick={() => state.go(2)}
                    >
                      Back to contact information
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
        <aside
          className="seller-session-info"
          aria-labelledby="session-heading"
        >
          <p className="eyebrow">Your local preview</p>
          <h2 id="session-heading">The collection so far.</h2>
          <p className="seller-entry-count">
            {state.cards.length}{" "}
            {state.cards.length === 1 ? "entry" : "entries"} ·{" "}
            {state.totalQuantity} {state.totalQuantity === 1 ? "card" : "cards"}
          </p>
          <p>
            Not saved or sent. Review all details before completing the
            demonstration.
          </p>
          <p className="stock-note">
            This interface supports up to {sellerLimits.cards} entries. Actual
            intake requirements and buying policies are still to be confirmed.
          </p>
          <button
            type="button"
            className="text-link seller-text-button"
            onClick={() => state.setConfirmation("clear")}
          >
            Clear submission
          </button>
        </aside>
      </div>
      {state.confirmation && (
        <ConfirmDialog
          title={
            state.confirmation === "clear"
              ? "Clear this local submission?"
              : "Remove this card?"
          }
          description={
            state.confirmation === "clear"
              ? "All saved entries, unsaved card details, temporary photos and contact information will be removed from this page. This cannot be undone."
              : "This entry and its temporary photo selections will be removed from the local preview."
          }
          confirmLabel={
            state.confirmation === "clear"
              ? "Clear local submission"
              : "Remove card"
          }
          onConfirm={state.confirm}
          onCancel={() => state.setConfirmation(null)}
        />
      )}
      <noscript>
        <p className="seller-notice">
          JavaScript is required for this local preview. No submission service
          is available.
        </p>
      </noscript>
    </div>
  );
}
