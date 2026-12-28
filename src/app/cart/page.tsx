import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { dataMode } from '@/lib/shopify/server';
import { ShopifyCartView } from '@/components/cart/shopify-cart-view';
export const metadata: Metadata = {
  title: dataMode() === 'mock' ? "Your Cart | Holo Market Demo" : 'Your Cart | Holo Market',
  description:
    dataMode() === 'mock' ? "Review your local demonstration cart. Fictional merchandise and prices; checkout is not yet available." : 'Review your Shopify cart. Shipping and taxes are finalized by Shopify. Checkout is not yet enabled.',
};
export default function Cart() {
  return (
    <div className="container storefront-page">
      <p className="eyebrow">{dataMode() === 'mock' ? 'The mock shopping experience' : 'Your selection'}</p>
      <h1>Your cart.</h1>
      {dataMode() === 'mock' ? <CartView /> : <ShopifyCartView />}
    </div>
  );
}
