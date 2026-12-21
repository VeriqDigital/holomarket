import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sell to Holo Market | Seller Portal Preview",
  description:
    "Explore Holo Market's proposed seller interface for collection CSV exports. Local demonstration only; no submissions or offers are sent.",
};
export default function Sell() {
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
              Selling a collection? Prepare a DeckTradr or Collectr CSV export, choose cash or store credit, and review your details locally.
            </p>
            <Link href="/sell/submit" className="button button-primary">
              Prepare a demo submission →
            </Link>
            <p className="seller-hero-note">
              Frontend preview · Nothing sent · No offers generated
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
          <strong>A proposed workflow, ready to explore.</strong> This is a
          local demonstration, not a live buying service. Holo Market’s accepted
          cards, condition standards, offer process and business terms are still
          to be confirmed. Use fictional details in the preview.
        </p>
        <section aria-labelledby="formats-heading"><div className="section-heading"><h2 id="formats-heading">Collections first.</h2></div><div className="seller-formats"><article><h3>Start with a CSV export.</h3><p>DeckTradr and Collectr exports are the intended formats. Individual card photographs are not required. This local preview selects a file without reading or importing its contents.</p></article><article><h3>Cash or store credit.</h3><p>Holo Market offers cash and store credit; trades are treated as store credit. Offer amounts vary with business circumstances. Mailed collections require physical verification and quality inspection before payment.</p></article></div></section>
        <section className="seller-process" aria-labelledby="process-heading">
          <p className="eyebrow">Proposed submission & review flow</p>
          <h2 id="process-heading">Prepare. Check. Preview.</h2>
          <ol>
            <li>
              <span aria-hidden="true">01</span>
              <h3>Select your collection CSV</h3>
              <p>
                Choose a fictional DeckTradr or Collectr CSV export. Files stay local; no contents are parsed.
              </p>
            </li>
            <li>
              <span aria-hidden="true">02</span>
              <h3>Review your details</h3>
              <p>
                Check the selected file and compensation preference, then add fictional contact
                information for the demonstration.
              </p>
            </li>
            <li>
              <span aria-hidden="true">03</span>
              <h3>See the final review</h3>
              <p>
                Explore the proposed review screen. Merchant receipt, assessment
                and any offer process require future approval and integration.
              </p>
            </li>
          </ol>
        </section>
        <section className="seller-faq" aria-labelledby="seller-faq-heading">
          <div className="section-heading">
            <h2 id="seller-faq-heading">About this preview</h2>
          </div>
          <details><summary>Can I submit an entire collection?</summary><p>The proposed workflow starts with a DeckTradr or Collectr CSV export. Real format examples and the delivery workflow are pending. Nothing is submitted in this demo.</p></details>
          <details><summary>Are files or contact details saved?</summary><p>No. They remain temporarily in page memory and are cleared when you leave, reload, clear the draft or finish the local preview. No uploads or offers occur.</p></details>
          <details><summary>Can I enter cards manually?</summary><p><Link className="text-link" href="/sell/manual">Explore the secondary manual card-entry prototype</Link>, pending client confirmation.</p></details>
        </section>
      </div>
    </div>
  );
}
