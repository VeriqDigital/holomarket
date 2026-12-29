'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import type { LiveProduct, Variant } from '@/lib/shopify/types';
import { money, selectVariant } from '@/lib/shopify/mapping';
import { inventory, quantityLimit } from '@/lib/shopify/inventory';
import { useShopifyCart } from '@/components/cart/shopify-cart-provider';
import { ShopifyQuantity } from '@/components/cart/shopify-quantity';

function PurchasePanel({ variant, title }: { variant: Variant; title: string }) {
    const { change, pending, message, cart } = useShopifyCart();
    const [quantity, setQuantity] = useState(1);
    const [requestMore, setRequestMore] = useState(false);
    const inCart = cart?.lines.nodes.filter(line => line.merchandise.id === variant.id).reduce((sum, line) => sum + line.quantity, 0) ?? 0;
    const current = cart?.lines.nodes.find(line => line.merchandise.id === variant.id)?.merchandise ?? variant;
    const max = quantityLimit(current, inCart, requestMore);
    const canRequestMore = inventory(current).limit !== null && current.availableForSale && quantityLimit(current, inCart) < 99;
    const selected = Math.min(quantity, Math.max(1, max));
    return <div className="purchase-panel">
        <ShopifyQuantity title={title} quantity={selected} max={max} pending={pending} onChange={setQuantity} canRequestMore={canRequestMore} requestMore={requestMore} onRequestMore={() => setRequestMore(!requestMore)}/>
        <button className="button button-primary" disabled={pending || max < 1 || !Number.isInteger(selected) || selected < 1 || selected > max} onClick={() => void change({ action: 'add', id: variant.id, quantity: selected })}>{pending ? 'Updating…' : !current.availableForSale ? 'Unavailable' : max < 1 ? 'Stock limit reached' : 'Add to Cart'}</button>
        <p className="stock-note">{inventory(current).label}{inCart > 0 ? ` · ${inCart} in your cart` : ''}</p>
        <p role="status" aria-live="polite">{message}</p><Link href="/cart" className="text-link">View cart →</Link><p className="stock-note">Checkout is not yet enabled. Availability is confirmed again by Shopify when updating your cart.</p>
    </div>;
}
export function LiveProductDetail({ product, variantId }: {
    product: LiveProduct;
    variantId?: string;
}) {
    const router = useRouter();
    const variant = selectVariant(product, variantId);
    const image = variant?.image ?? product.image;
    return <div className="product-detail"><figure className="detail-media">{image ? <Image src={image.url} alt={image.altText ?? product.title} width={480} height={560} sizes="(max-width: 767px) 100vw, 50vw" priority/> : <div className="live-image-placeholder">Image unavailable</div>}</figure><div className="detail-copy"><p className="eyebrow">{product.vendor} · {product.productType}</p><h1>{product.title}</h1>
    {product.variants.nodes.length > 1 && <label>Choose variant<select value={variant?.id ?? ''} onChange={e => router.push(`/products/${product.handle}?variant=${e.target.value.split('/').at(-1)}`, { scroll: false })}>{!variant && <option value="">Variant not found — choose an option</option>}{product.variants.nodes.map(v => <option key={v.id} value={v.id}>{v.selectedOptions.filter(o => o.value !== 'Default Title').map(o => `${o.name}: ${o.value}`).join(' · ') || 'Default variant'} · {money(v.price)}{!v.availableForSale ? ' · Unavailable' : ''}</option>)}</select></label>}
    {!variant && <p role="alert">Variant not found. <Link href={`/products/${product.handle}`}>View available options</Link>.</p>}
    {variant && <><p className="detail-price">{money(variant.price)}</p><p className="availability">{inventory(variant).label}</p><dl className="product-attributes">{variant.selectedOptions.filter(o => o.value !== 'Default Title').map(o => <div key={o.name}><dt>{o.name}</dt><dd>{o.value}</dd></div>)}</dl><PurchasePanel key={variant.id} variant={variant} title={product.title}/></>}
    <p className="product-description">{product.description || 'No description has been provided for this product.'}</p>
    <dl className="product-attributes">{[['Game', product.metadata.game?.name], ['Set', product.metadata.set], ['Card number', product.metadata.cardNumber], ['Language', product.metadata.language], ['Product format', product.metadata.sealedType]].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div></div>;
}
