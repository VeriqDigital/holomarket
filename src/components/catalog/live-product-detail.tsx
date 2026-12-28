'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import type { LiveProduct } from '@/lib/shopify/types';
import { money, selectVariant } from '@/lib/shopify/mapping';
import { useShopifyCart } from '@/components/cart/shopify-cart-provider';
export function LiveProductDetail({ product, variantId }: {
    product: LiveProduct;
    variantId?: string;
}) {
    const router = useRouter();
    const variant = selectVariant(product, variantId);
    const { change, pending, message } = useShopifyCart();
    const [quantity, setQuantity] = useState(1);
    const image = variant?.image ?? product.image;
    return <div className="product-detail"><figure className="detail-media">{image ? <Image src={image.url} alt={image.altText ?? product.title} width={480} height={560} sizes="(max-width: 767px) 100vw, 50vw" priority/> : <div className="live-image-placeholder">Image unavailable</div>}</figure><div className="detail-copy"><p className="eyebrow">{product.vendor} · {product.productType}</p><h1>{product.title}</h1>
    <label>Choose variant<select value={variant?.id ?? ''} onChange={e => router.push(`/products/${product.handle}?variant=${e.target.value.split('/').at(-1)}`, { scroll: false })}>{!variant && <option value="">Variant not found — choose an option</option>}{product.variants.nodes.map(v => <option key={v.id} value={v.id}>{v.selectedOptions.filter(o => o.value !== 'Default Title').map(o => `${o.name}: ${o.value}`).join(' · ') || 'Default variant'} · {money(v.price)}{!v.availableForSale ? ' · Unavailable' : ''}</option>)}</select></label>
    {variant && <><p className="detail-price">{money(variant.price)}</p><p className="availability">{variant.availableForSale ? 'Available' : 'Unavailable'}</p><dl className="product-attributes">{variant.selectedOptions.filter(o => o.value !== 'Default Title').map(o => <div key={o.name}><dt>{o.name}</dt><dd>{o.value}</dd></div>)}</dl></>}
    <div className="purchase-panel"><label>Quantity<input type="number" min="1" max={Math.min(99, variant?.quantityAvailable ?? 99)} step="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))}/></label><button className="button button-primary" disabled={pending || !variant?.availableForSale || !Number.isInteger(quantity) || quantity < 1 || quantity > Math.min(99, variant?.quantityAvailable ?? 99)} onClick={() => variant && void change({ action: 'add', id: variant.id, quantity })}>{pending ? 'Updating…' : 'Add to Cart'}</button><p role="status" aria-live="polite">{message}</p><Link href="/cart" className="text-link">View cart →</Link><p className="stock-note">Checkout is not yet enabled. Availability is confirmed again by Shopify when updating your cart.</p></div>
    <p className="product-description">{product.description || 'No description has been provided for this product.'}</p>
    <dl className="product-attributes">{[['Game', product.metadata.game?.name], ['Set', product.metadata.set], ['Card number', product.metadata.cardNumber], ['Language', product.metadata.language], ['Product format', product.metadata.sealedType]].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div></div>;
}
