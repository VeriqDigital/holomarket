'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { checkoutAction } from '@/app/cart/actions';
import { money } from '@/lib/shopify/mapping';
import { inventory, quantityLimit } from '@/lib/shopify/inventory';
import type { CartViewData } from '@/lib/shopify/types';
import { useShopifyCart } from './shopify-cart-provider';
import { ShopifyQuantity } from './shopify-quantity';

function CartLine({ line }: { line: CartViewData['lines']['nodes'][number] }) {
    const { pending, change } = useShopifyCart();
    const variant = line.merchandise;
    const [quantity, setQuantity] = useState(line.quantity);
    const [requestMore, setRequestMore] = useState(variant.availableForSale && line.quantity > quantityLimit(variant));
    const href = `/products/${variant.product.handle}?variant=${variant.id.split('/').at(-1)}`;
    const image = variant.image ?? variant.product.featuredImage;
    const max = quantityLimit(variant, 0, requestMore);
    return <article className="cart-line shopify-cart-line">
        <Link href={href} className="cart-line-media" tabIndex={-1} aria-hidden="true">{image ? <Image src={image.url} alt="" width={110} height={130} sizes="(max-width: 1199px) 75px, 110px"/> : <span className="cart-image-placeholder">Image unavailable</span>}</Link>
        <div className="cart-line-copy"><h2><Link href={href}>{variant.product.title}</Link></h2>
            <p>{variant.selectedOptions.filter(o => o.value !== 'Default Title').map(o => `${o.name}: ${o.value}`).join(' · ')}</p>
            <p>{money(variant.price)} each</p><p className="stock-note">{inventory(variant).label}</p>
            <button className="text-link remove-button" disabled={pending} onClick={() => void change({ action: 'remove', id: line.id })} aria-label={`Remove ${variant.product.title}`}>Remove</button>
        </div>
        <form className="cart-line-quantity" onSubmit={e => { e.preventDefault(); if (Number.isInteger(quantity) && quantity >= 1 && quantity <= max) void change({ action: 'update', id: line.id, quantity }); }}>
            <ShopifyQuantity title={variant.product.title} quantity={quantity} max={max} pending={pending} onChange={setQuantity} canRequestMore={variant.availableForSale && inventory(variant).limit !== null && quantityLimit(variant) < 99} requestMore={requestMore} onRequestMore={() => { if (requestMore) setQuantity(Math.min(quantity, Math.max(1, quantityLimit(variant)))); setRequestMore(!requestMore); }}/>
            <button type="submit" className="text-link" disabled={pending || quantity === line.quantity || !Number.isInteger(quantity) || quantity < 1 || quantity > max}>Update<span className="sr-only"> {variant.product.title} quantity</span></button>
            <strong>{money(line.cost.totalAmount)}</strong>
        </form>
    </article>;
}
export function ShopifyCartView() {
    const { cart, pending, message, change } = useShopifyCart();
    return <>
    <p className="demo-note">Shopify cart · Checkout is not yet enabled for customers.</p>
    <p role="status" aria-live="polite">{pending ? 'Updating cart…' : message}</p>
    <button className="text-link" disabled={pending} onClick={() => void change({ action: 'get' })}>Refresh cart</button>
    {!cart?.lines.nodes.length ? <div className="empty-state"><h2>Your cart is waiting.</h2><Link href="/shop" className="button button-primary">Explore the shop</Link></div> : <div className="cart-layout"><div className="cart-lines">{cart.lines.nodes.map(line => <CartLine key={`${line.id}:${line.quantity}:${line.merchandise.quantityAvailable}:${line.merchandise.availableForSale}:${line.merchandise.currentlyNotInStock}`} line={line}/>)}</div><aside className="cart-summary"><h2>Cart summary</h2><div className="subtotal"><span>Subtotal</span><strong>{money(cart.cost.subtotalAmount)}</strong></div><p>Shipping and taxes are finalized by Shopify. Prices and availability may change.</p>{cart.checkoutEnabled ? <form action={checkoutAction}><button className="button button-primary" disabled={pending}>Continue to Shopify checkout</button></form> : <p className="checkout-note">Checkout is not yet enabled.</p>}<Link href="/shop" className="text-link">Continue shopping</Link></aside></div>}
  </>;
}
