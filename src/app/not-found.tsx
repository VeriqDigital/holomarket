import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container storefront-page empty-state">
      <p className="eyebrow">404 · Not found</p>
      <h1>This page is out of the collection.</h1>
      <p>That product, collection or page could not be found.</p>
      <Link href="/shop" className="button button-primary">
        Explore the shop →
      </Link>
    </div>
  );
}
