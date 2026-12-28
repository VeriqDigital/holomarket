'use client';
import Link from 'next/link';
import { checkoutAction } from '@/app/cart/actions';
import { money } from '@/lib/shopify/mapping';
import { useShopifyCart } from './shopify-cart-provider';
export function ShopifyCartView() {
    const { cart, pending, message, change } = useShopifyCart();
    return <>
    <p className="demo-note">Shopify cart · Checkout is not yet enabled for customers.</p>
    <p role="status" aria-live="polite">{pending ? 'Updating cart…' : message}</p>
    <button className="text-link" disabled={pending} onClick={() => void change({ action: 'get' })}>Refresh cart</button>
    {!cart?.lines.nodes.length ? <div className="empty-state"><h2>Your cart is waiting.</h2><Link href="/shop" className="button button-primary">Explore the shop</Link></div> : <div className="cart-layout"><div className="cart-lines">{cart.lines.nodes.map(line => <article className="cart-line" key={line.id}>
      <div className="cart-line-copy"><h2><Link href={`/products/${line.merchandise.product.handle}?variant=${line.merchandise.id.split('/').at(-1)}`}>{line.merchandise.product.title}</Link></h2>
        <p>{line.merchandise.selectedOptions.filter(o => o.value !== 'Default Title').map(o => `${o.name}: ${o.value}`).join(' · ')}</p>
        <p>{money(line.merchandise.price)} each</p>
        <button className="text-link" disabled={pending} onClick={() => void change({ action: 'remove', id: line.id })} aria-label={`Remove ${line.merchandise.product.title}`}>Remove</button>
      </div><div className="cart-line-quantity"><label>Quantity for {line.merchandise.product.title}<select disabled={pending} value={line.quantity} onChange={e => void change({ action: 'update', id: line.id, quantity: Number(e.target.value) })}>{Array.from({ length: Math.max(99, line.quantity) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select></label><strong>{money(line.cost.totalAmount)}</strong></div>
    </article>)}</div><aside className="cart-summary"><h2>Cart summary</h2><div className="subtotal"><span>Subtotal</span><strong>{money(cart.cost.subtotalAmount)}</strong></div><p>Shipping and taxes are finalized by Shopify. Prices and availability may change.</p>{cart.checkoutEnabled ? <form action={checkoutAction}><button className="button button-primary" disabled={pending}>Continue to Shopify checkout</button></form> : <p className="checkout-note">Checkout is not yet enabled.</p>}<Link href="/shop" className="text-link">Continue shopping</Link></aside></div>}
  </>;
}
