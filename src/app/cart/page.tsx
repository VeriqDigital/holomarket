import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
export const metadata: Metadata = {
  title: "Your Cart | Holo Market Demo",
  description:
    "Review your local demonstration cart. Fictional merchandise and prices; checkout is not yet available.",
};
export default function Cart() {
  return (
    <div className="container storefront-page">
      <p className="eyebrow">The mock shopping experience</p>
      <h1>Your cart.</h1>
      <CartView />
    </div>
  );
}
