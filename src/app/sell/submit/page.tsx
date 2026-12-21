import type { Metadata } from "next";
import Link from "next/link";
import { CollectionWorkflow } from "@/components/seller/collection-workflow";

export const metadata: Metadata = {
  title: "Prepare a Seller Submission | Holo Market Preview",
  description:
    "Prepare and review a temporary demonstration of collection CSV selection. Use fictional contact details. Nothing is sent, uploaded or saved.",
};
export default function Submit() {
  return (
    <div className="container storefront-page seller-submit-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/sell">Sell to Holo Market</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Submission preview</span>
      </nav>
      <p className="eyebrow">Seller portal · Frontend preview</p>
      <h1>Prepare your collection.</h1>
      <p className="page-intro">
        Select a sample DeckTradr or Collectr CSV export and review your details locally.
      </p>
      <CollectionWorkflow />
      <p className="seller-notice">Manual entry is a secondary prototype pending client confirmation. <Link className="text-link" href="/sell/manual">Explore manual card entry →</Link></p>
    </div>
  );
}
