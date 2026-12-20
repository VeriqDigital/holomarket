import type { Metadata } from "next";
import Link from "next/link";
import { SubmissionWorkflow } from "@/components/seller/submission-workflow";

export const metadata: Metadata = {
  title: "Prepare a Seller Submission | Holo Market Preview",
  description:
    "Prepare and review a temporary demonstration of raw and graded card submissions. Use fictional contact details. Nothing is sent, uploaded or saved.",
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
      <h1>Prepare your card list.</h1>
      <p className="page-intro">
        Add, review and refine. Explore the submission interface with fictional
        information.
      </p>
      <SubmissionWorkflow />
    </div>
  );
}
