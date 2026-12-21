"use client";
import { useRef, useState } from "react";
import { emptyContact, type SellerContact } from "@/lib/seller/model";
import { compensationOptions, validateCollectionFile, type Compensation } from "@/lib/seller/collection";
import { validateContact, type Errors } from "@/lib/seller/validation";
import { ContactForm } from "./contact-form";

export function CollectionWorkflow() {
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [contact, setContact] = useState<SellerContact>({ ...emptyContact });
  const [errors, setErrors] = useState<Errors>({});
  const [compensation, setCompensation] = useState<Compensation>("No preference");
  const [step, setStep] = useState<"collection" | "contact" | "review" | "complete">("collection");
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  function move(next: typeof step) { setStep(next); requestAnimationFrame(() => heading.current?.focus()); }
  function reset() { setFile(null); setContact({ ...emptyContact }); setErrors({}); setFileError(""); setCompensation("No preference"); if (input.current) input.current.value = ""; move("collection"); }
  return <section className="seller-workflow collection-workflow" aria-labelledby="collection-step">
    <p className="seller-notice"><strong>Local demonstration only.</strong> Use a fictional sample export and fictional contact details. Files and details stay temporarily in this page’s memory. Nothing is uploaded, sent or saved; reloading or leaving clears the draft.</p>
    <h2 id="collection-step" ref={heading} tabIndex={-1}>{step === "collection" ? "1. Select a collection CSV" : step === "contact" ? "2. Contact information" : step === "review" ? "3. Review your collection details" : "Local preview complete"}</h2>
    {step === "collection" && <form className="seller-contact-form" noValidate onSubmit={e => { e.preventDefault(); if (!file) { setFileError("Select a collection CSV before continuing."); input.current?.focus(); return; } move("contact"); }}>
      <p>DeckTradr and Collectr CSV exports are the intended submission sources. Individual card photographs are not required. Real export examples are pending; this preview checks only the filename and file size. It does not read, import, validate or price CSV contents.</p>
      <label htmlFor="collection-csv">Collection CSV</label>
      <input ref={input} id="collection-csv" type="file" accept=".csv" aria-invalid={fileError ? true : undefined} aria-describedby="csv-guidance csv-error" onChange={e => { const selected = e.target.files?.[0]; setFile(null); setFileError(""); if (!selected) return; const error = validateCollectionFile(selected); if (error) { setFileError(error); e.target.value = ""; } else setFile(selected); }} />
      <p id="csv-guidance">One .csv file, up to 10 MB (provisional preview limit). No format-specific parsing.</p>
      <p id="csv-error" role="alert">{fileError}</p>
      {file && <div className="seller-notice"><p className="collection-filename">Selected locally: {file.name} / {file.size.toLocaleString()} bytes</p><button type="button" className="text-link" onClick={() => { setFile(null); setFileError(""); if (input.current) { input.current.value = ""; input.current.focus(); } }}>Remove CSV</button></div>}
      <fieldset><legend>Compensation preference</legend>{compensationOptions.map(option => <label className="checkbox-label" key={option}><input type="radio" name="compensation" checked={compensation === option} onChange={() => setCompensation(option)} /> {option}</label>)}</fieldset>
      <p>Cash and store credit are offered; trades are treated as store credit. Offer amounts vary. Mailed collections require physical verification and quality inspection before payment. This preview generates no offer.</p>
      <button className="button button-primary" type="submit">Continue to contact information →</button>
    </form>}
    {step === "contact" && <ContactForm backLabel="Back to collection" contact={contact} onChange={setContact} errors={errors} onBack={() => move("collection")} onContinue={() => { const next = validateContact(contact); setErrors(next); if (Object.keys(next).length === 0) move("review"); }} />}
    {step === "review" && <div className="seller-contact-form">
      <p className="seller-notice">File metadata only. CSV contents have not been read, imported, validated or priced.</p>
      <dl className="collection-review"><dt>Selected file</dt><dd>{file?.name}</dd><dt>File size</dt><dd>{file?.size.toLocaleString()} bytes</dd><dt>Compensation preference</dt><dd>{compensation}</dd><dt>Name</dt><dd>{contact.firstName} {contact.lastName}</dd><dt>Email</dt><dd>{contact.email}</dd><dt>Phone</dt><dd>{contact.phone || "Not provided"}</dd><dt>Notes</dt><dd>{contact.notes || "None"}</dd></dl>
      <div className="seller-actions"><button className="button button-primary" onClick={() => { setFile(null); setContact({ ...emptyContact }); setCompensation("No preference"); move("complete"); }}>Finish local preview</button><button className="button seller-secondary" onClick={() => move("contact")}>Edit contact details</button><button className="button seller-secondary" onClick={() => move("collection")}>Edit collection</button></div>
    </div>}
    {step === "complete" && <><p role="status">Nothing was submitted. Selected files and contact details have been cleared from this preview. Holo Market has not received a collection or generated an offer.</p><button className="button button-primary" onClick={reset}>Start another preview</button></>}
    {step !== "complete" && <button className="text-link" onClick={reset}>Clear local collection draft</button>}
  </section>;
}
