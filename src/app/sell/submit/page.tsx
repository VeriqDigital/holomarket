import type { Metadata } from "next";
import { sellerSiteKey } from "@/lib/seller/server";
import Link from "next/link";
import { CollectionWorkflow } from "@/components/seller/collection-workflow";

export const metadata: Metadata = {
  title: "Collection CSV | Holo Market",
  description: "Prepare a collection CSV for manual review by Holo Market.",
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
      <h1>Prepare your collection.</h1>
      <p className="page-intro">
        Use a CSV from your inventory app or your own spreadsheet.
      </p>
      <CollectionWorkflow siteKey={siteKey} />
      <noscript><p className="seller-notice">Enable JavaScript to use the seller portal.</p></noscript>
    </div>
  );
}
