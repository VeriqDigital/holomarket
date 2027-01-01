"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { validateCollectionFile, type Compensation } from "@/lib/seller/collection";
import { emptyContact } from "@/lib/seller/model";
import { validateContact, type Errors } from "@/lib/seller/validation";
import { ContactForm } from "./contact-form";
import { Completion, Review, SellerNotice } from "./review";

export function CollectionWorkflow({ siteKey }: { siteKey: string | null }) {
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [contact, setContact] = useState(emptyContact);
  const [errors, setErrors] = useState<Errors>({});
  const [compensation, setCompensation] = useState<Compensation>("No preference");
  const [step, setStep] = useState<"collection" | "contact" | "review" | "complete">("collection");
  const [reference, setReference] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  function move(next: typeof step) {
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  }
  function clear() {
    setFile(null);
    setContact(emptyContact);
    setErrors({});
    setFileError("");
    setCompensation("No preference");
    if (input.current) input.current.value = "";
  }
  function select(files: FileList | null) {
    if (!files?.length) return;
    const error = files.length !== 1 ? "Choose just one CSV file." : validateCollectionFile(files[0]);
    setFileError(error ?? "");
    if (!error) setFile(files[0]);
    if (input.current) input.current.value = "";
  }
  function checkContact() {
    const problems = validateContact(contact);
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
    else move("review");
  }
  const titles = {
    collection: "1. Select a collection CSV",
    contact: "2. Contact information",
    review: "3. Review your collection details",
    complete: reference ? "Submission accepted" : "Local preview complete",
  };
  return <section className="seller-workflow collection-workflow" aria-labelledby="collection-step">
    {step !== "complete" && <SellerNotice siteKey={siteKey} />}
    <h2 id="collection-step" ref={heading} tabIndex={-1}>{titles[step]}</h2>
    {step === "collection" && <form className="seller-contact-form" noValidate onSubmit={event => {
      event.preventDefault();
      if (!file || fileError) {
        if (!fileError) setFileError("Select a collection CSV before continuing.");
        input.current?.focus();
        return;
      }
      move("contact");
    }}>
      <div className="csv-drop" onDragOver={event => event.preventDefault()} onDrop={event => {
        event.preventDefault();
        select(event.dataTransfer.files);
      }}>
        <label htmlFor="collection-csv">Collection CSV</label>
        <p id="csv-guidance">Choose or drop one .csv file up to 3 MiB. Use comma-separated columns or a single list of card names. Export values only, without formulas.</p>
        <div className="csv-picker">
          <input ref={input} id="collection-csv" type="file" accept=".csv" aria-invalid={!!fileError}
            aria-describedby="csv-guidance csv-error" onChange={event => select(event.target.files)} />
          <span aria-hidden="true">{file ? "Replace CSV" : "Choose CSV"}</span>
        </div>
        <p id="csv-error" role="alert">{fileError}</p>
        {file && <div className="collection-filename" role="status">
          <p>{file.name} · {file.size.toLocaleString()} bytes</p>
          <button type="button" className="text-link seller-text-button" onClick={() => {
            setFile(null);
            setFileError("");
            input.current?.focus();
          }}>Remove CSV</button>
        </div>}
      </div>
      <div className="seller-actions">
        <button className="button button-primary" type="submit">Continue to contact information →</button>
        <Link href="/sell/manual" className="text-link">Enter cards manually</Link>
      </div>
    </form>}
    {step === "contact" && <ContactForm backLabel="Back to collection" contact={contact} compensation={compensation}
      onCompensation={setCompensation} onChange={next => {
        setContact({ ...next, preferred: next.phone && next.email ? next.preferred : "" });
        setErrors({});
      }} errors={errors} onBack={() => move("collection")} onContinue={checkContact} />}
    {step === "review" && file && <Review siteKey={siteKey} contact={contact} compensation={compensation}
      collection={{ type: "csv", file }} onEditContact={() => move("contact")} onComplete={value => {
        clear();
        setReference(value);
        move("complete");
      }}>
      <p className="collection-filename">{file.name} · {file.size.toLocaleString()} bytes</p>
      <button type="button" className="text-link seller-text-button" onClick={() => move("collection")}>Edit collection</button>
    </Review>}
    {step === "complete" && <Completion reference={reference} onReset={() => move("collection")} />}
    {step !== "complete" && step !== "review" && <button type="button" className="text-link seller-text-button" onClick={() => {
      clear();
      move("collection");
    }}>Clear draft</button>}
  </section>;
}
