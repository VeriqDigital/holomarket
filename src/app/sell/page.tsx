import type { Metadata } from "next";
import { sellerSiteKey } from "@/lib/seller/server";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sell to Holo Market | Seller Portal",
  description:
    "Prepare a collection CSV or enter individual raw and graded cards for Holo Market’s review.",
};
export default function Sell() {
  const enabled = !!sellerSiteKey();
  return (
    <div className="seller-landing">
      <section className="seller-hero" aria-labelledby="sell-title">
        <div className="container seller-hero-grid">
          <div>
            <p className="eyebrow">Your collection. What’s next?</p>
            <h1 id="sell-title">
              Sell to
              <br />
              <span>Holo Market.</span>
            </h1>
            <p className="page-intro">
              Upload a collection CSV or enter individual cards. Holo Market reviews submissions and contacts you about a possible offer.
            </p>
            <Link href="/sell/submit" className="button button-primary">
              {enabled ? "Prepare a submission →" : "Prepare a demo submission →"}
            </Link>
            <p className="seller-hero-note">
              {enabled ? "No account or card photos required." : "Online submissions are unavailable. Explore the local preview with fictional details."}
            </p>
          </div>
          <figure className="seller-hero-art">
            <Image
              src="/catalog/orbit-single.svg"
              alt="Illustrated raw card placeholder, not an actual product"
              width={480}
              height={560}
              sizes="(max-width: 767px) 44vw, 260px"
              priority
            />
            <Image
              src="/catalog/lunar-slab.svg"
              alt="Illustrated graded slab placeholder, not an actual product"
              width={480}
              height={560}
              sizes="(max-width: 767px) 44vw, 260px"
              priority
            />
            <figcaption>
              Illustrated placeholders · Product photography pending
            </figcaption>
          </figure>
        </div>
      </section>
      <div className="container seller-landing-content">
        <p className="seller-notice">
          <strong>Each collection is reviewed individually.</strong> Submitting does not guarantee an offer, purchase or valuation. Wait for Holo Market to confirm arrangements before sending any cards.
        </p>
        <section aria-labelledby="formats-heading">
          <div className="section-heading"><h2 id="formats-heading">Choose how to list your cards.</h2></div>
          <div className="seller-formats">
            <article>
              <h3>Upload a CSV</h3>
              <p>Use an export from DeckTradr, Collectr or another app, or save your own spreadsheet as a CSV. Files can be up to 3 MiB.</p>
              <Link href="/sell/submit" className="text-link">Choose a CSV →</Link>
            </article>
            <article>
              <h3>Enter cards manually</h3>
              <p>List up to 50 raw or graded entries. Start with the card name and add the details you know.</p>
              <Link href="/sell/manual" className="text-link">Enter cards manually →</Link>
            </article>
          </div>
        </section>
        <section className="seller-process" aria-labelledby="process-heading">
          <h2 id="process-heading">How review works</h2>
          <ol>
            <li><span aria-hidden="true">01</span><h3>List your cards</h3><p>Choose a CSV for a larger collection or add entries one at a time.</p></li>
            <li><span aria-hidden="true">02</span><h3>Check your details</h3><p>Provide an email address or phone number and add any notes about your collection.</p></li>
            <li><span aria-hidden="true">03</span><h3>Hear from Holo Market</h3><p>After manual review, the team will contact you. Offers may be cash or store credit and can vary over time.</p></li>
          </ol>
        </section>
        <section className="seller-faq" aria-labelledby="seller-faq-heading">
          <div className="section-heading"><h2 id="seller-faq-heading">Seller questions</h2></div>
          <details><summary>Do I need to photograph my cards?</summary><p>No. A CSV or a list of cards is enough for review.</p></details>
          <details><summary>How is my information used?</summary><p>{enabled ? "Holo Market receives your details by email to review your collection and contact you. The site keeps your draft in page memory." : "This local preview keeps fictional details in page memory. Nothing is sent or saved."}</p></details>
          <details><summary>Should I mail my cards?</summary><p>Wait until Holo Market confirms the arrangement with you.</p></details>
        </section>
      </div>
    </div>
  );
}
