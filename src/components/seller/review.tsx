import { useEffect, useRef, useState, type ReactNode } from "react";
import Script from "next/script";
import type { SellerContact, SubmissionCard } from "@/lib/seller/model";
import type { Compensation } from "@/lib/seller/collection";

type Turnstile = {
  render: (element: HTMLElement, options: {
    sitekey: string;
    action: string;
    size: "compact" | "flexible";
    callback: (token: string) => void;
    "error-callback": () => void;
    "expired-callback": () => void;
  }) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};
declare global {
  interface Window { turnstile?: Turnstile }
}

export function SellerNotice({ siteKey }: { siteKey: string | null }) {
  return <p className="seller-notice">{siteKey
    ? "Holo Market uses your card details and contact information to review your collection and follow up. Your submission goes to the team by email. Submitting does not guarantee an offer, purchase or valuation."
    : <><strong>Online submissions are unavailable.</strong> This local preview uses fictional details only. Nothing is sent. Leaving or reloading clears your draft.</>}
  </p>;
}

async function encodeFile(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return { name: file.name, content: btoa(binary) };
}

type ReviewProps = {
  siteKey: string | null;
  contact: SellerContact;
  compensation: Compensation;
  collection: { type: "csv"; file: File } | { type: "manual"; cards: readonly SubmissionCard[] };
  onComplete: (reference: string) => void;
  onEditContact: () => void;
  children: ReactNode;
};

export function Review({ siteKey, contact, compensation, collection, onComplete, onEditContact, children }: ReviewProps) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const sending = useRef(false);
  const submittedAt = useRef<string | null>(null);
  const website = useRef<HTMLInputElement>(null);
  const checkError = "The security check is unavailable. Reload the page to try again.";
  useEffect(() => {
    const turnstile = window.turnstile;
    if (!siteKey || !ready || !widget.current || !turnstile) return;
    widgetId.current = turnstile.render(widget.current, {
      sitekey: siteKey, action: "seller_submit",
      size: widget.current.clientWidth < 300 ? "compact" : "flexible",
      callback: setToken,
      "expired-callback": () => setToken(""),
      "error-callback": () => { setToken(""); setError(checkError); },
    });
    return () => {
      if (widgetId.current !== null) turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [ready, siteKey]);

  async function submit() {
    if (!siteKey) {
      onComplete("");
      return;
    }
    if (sending.current || !token) return;
    sending.current = true;
    submittedAt.current ??= new Date().toISOString();
    setBusy(true);
    setError("");
    try {
      const details = collection.type === "csv"
        ? { type: "csv", file: await encodeFile(collection.file) }
        : collection;
      const response = await fetch("/api/seller", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, contact, compensation, submittedAt: submittedAt.current, token, website: website.current?.value ?? "" }),
        signal: AbortSignal.timeout(30000), redirect: "error",
      });
      const result = await response.json();
      if (response.ok && typeof result.reference === "string" && /^HM-[A-F0-9]{16}$/.test(result.reference)) {
        onComplete(result.reference);
        return;
      }
      if (!response.ok && typeof result.error === "string") setError(result.error);
      else throw new Error();
    } catch {
      setError("We couldn’t confirm delivery. Your draft is still here. Try again shortly.");
    } finally {
      sending.current = false;
      setBusy(false);
      setToken("");
      if (widgetId.current !== null) window.turnstile?.reset(widgetId.current);
    }
  }

  return <fieldset className="seller-review" disabled={busy} aria-label="Review submission">
    {children}
    <section className="seller-contact-review">
      <h3>Contact information</h3>
      <dl className="seller-attributes">
        <div><dt>Name</dt><dd>{contact.firstName} {contact.lastName}</dd></div>
        {contact.email && <div><dt>Email</dt><dd>{contact.email}</dd></div>}
        {contact.phone && <div><dt>Phone</dt><dd>{contact.phone}</dd></div>}
        <div><dt>Preferred contact</dt><dd>{contact.preferred || (contact.email && contact.phone ? "Either" : contact.email ? "Email" : "Phone")}</dd></div>
        <div><dt>Compensation preference</dt><dd>{compensation}</dd></div>
      </dl>
      {contact.notes && <p className="seller-notes"><strong>Additional notes</strong> {contact.notes}</p>}
    </section>
    {siteKey && <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => {
        if (window.turnstile) setReady(true);
        else setError(checkError);
      }} onError={() => setError(checkError)} />
      <div hidden><label>Website<input ref={website} autoComplete="off" tabIndex={-1} /></label></div>
      <div ref={widget} className="seller-check" />
      {!token && !busy && <p role="status">Complete the security check to submit.</p>}
    </>}
    {error && <p className="field-error" role="alert">{error}</p>}
    <div className="seller-actions">
      <button type="button" className="button button-primary" disabled={!!siteKey && !token} onClick={submit}>
        {busy ? "Sending…" : siteKey ? "Submit for review" : "Finish local preview"}
      </button>
      <button type="button" className="button seller-secondary" onClick={onEditContact}>Edit contact details</button>
    </div>
  </fieldset>;
}

export function Completion({ reference, onReset }: { reference: string; onReset: () => void }) {
  return <div className="seller-complete">
    <p role="status">{reference
      ? <>Your submission was accepted for email delivery. Holo Market will review your details and contact you. Keep your reference <strong>{reference}</strong>.</>
      : "Nothing was submitted. Your local draft has been cleared."}</p>
    <div className="seller-actions">
      <button type="button" className="button button-primary" onClick={onReset}>{reference ? "Start another submission" : "Start another preview"}</button>
    </div>
  </div>;
}
