import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sell to Holo Market | Seller Portal Preview",
  description:
    "Explore Holo Market's proposed seller interface for individual Pokémon cards and collections. Local demonstration only; no submissions or offers are sent.",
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
              One card or a collection. Explore a place to prepare your Pokémon
              card details, add photos and review everything together.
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
        <section aria-labelledby="formats-heading">
          <div className="section-heading">
            <h2 id="formats-heading">Raw cards. Graded slabs.</h2>
          </div>
          <div className="seller-formats">
            <article>
              <p className="eyebrow">Raw cards</p>
              <h3>Tell the card’s story.</h3>
              <p>
                Prepare the name, set, card number, language, a provisional
                condition and quantity. Add a known finish or variant and
                optional front and back photos.
              </p>
              <p className="stock-note">
                Condition choices demonstrate the interface. They do not confirm
                what Holo Market buys.
              </p>
            </article>
            <article>
              <p className="eyebrow">Graded cards</p>
              <h3>Include the label details.</h3>
              <p>
                Enter the grading company, grade and certification number
                alongside the card details. Add each slab separately, with
                optional front and back photos.
              </p>
              <p className="stock-note">
                No certification check is performed. Company options are
                examples, not an approved acceptance list.
              </p>
            </article>
          </div>
        </section>
        <section className="seller-process" aria-labelledby="process-heading">
          <p className="eyebrow">Proposed submission & review flow</p>
          <h2 id="process-heading">Prepare. Check. Preview.</h2>
          <ol>
            <li>
              <span aria-hidden="true">01</span>
              <h3>Build your card list</h3>
              <p>
                Add raw cards, graded cards or a mixture. Use multiple entries
                to describe a collection.
              </p>
            </li>
            <li>
              <span aria-hidden="true">02</span>
              <h3>Review your details</h3>
              <p>
                Check each entry and photo, then add fictional contact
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
          <details>
            <summary>Can I submit an entire collection?</summary>
            <p>
              You can prepare multiple raw and graded entries in one local
              preview. This interface supports up to 50 entries, with quantities
              for matching raw cards. Actual collection intake requirements
              remain unconfirmed.
            </p>
          </details>
          <details>
            <summary>Are my photos uploaded or my details saved?</summary>
            <p>
              No. Photos and details stay in temporary page memory. They are not
              transmitted or written to browser storage. Leaving or reloading
              the submission page clears the preview. Use fictional contact
              details.
            </p>
          </details>
          <details>
            <summary>Will I receive an offer or a submission number?</summary>
            <p>
              No. Completing the demo does not send a submission, create an
              offer or generate a tracking number. Holo Market does not receive
              anything from this preview.
            </p>
          </details>
          <details>
            <summary>Does this show confirmed buying policies?</summary>
            <p>
              No. Fields, condition options and the proposed process are for
              interface review. Accepted cards, assessment criteria, pricing,
              payment arrangements and other business terms require
              confirmation.
            </p>
          </details>
        </section>
        <div className="seller-landing-cta">
          <div>
            <p className="eyebrow">Try the interface</p>
            <h2>Your collection, in one view.</h2>
            <p>Prepare a fictional card list and explore the review steps.</p>
          </div>
          <Link href="/sell/submit" className="button button-primary">
            Prepare a demo submission →
          </Link>
        </div>
      </div>
    </div>
  );
}
