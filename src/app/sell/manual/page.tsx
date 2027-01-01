import type { Metadata } from "next";
import { sellerSiteKey } from "@/lib/seller/server";
import Link from "next/link";
import { SubmissionWorkflow } from "@/components/seller/submission-workflow";

export const metadata: Metadata = {
  title: "Manual Card Entry | Holo Market",
  description: "List raw and graded cards for manual review by Holo Market.",
};
export default function Submit() {
  const siteKey = sellerSiteKey();
  return (
    <div className="container storefront-page seller-submit-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/sell">Sell to Holo Market</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{siteKey ? "Seller submission" : "Submission preview"}</span>
      </nav>
      <p className="eyebrow">{siteKey ? "Seller portal" : "Seller portal · Frontend preview"}</p>
      <h1>Prepare your card list.</h1>
      <p className="page-intro">
        List up to 50 raw or graded entries. For a larger collection, <Link className="text-link" href="/sell/submit">upload a CSV</Link>.
      </p>
      <SubmissionWorkflow siteKey={siteKey} />
      <noscript><p className="seller-notice">Enable JavaScript to use the seller portal.</p></noscript>
    </div>
  );
}
