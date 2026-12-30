import Image from 'next/image';
import Link from 'next/link';
import type { LiveProduct } from '@/lib/shopify/types';
import { money } from '@/lib/shopify/mapping';
import { inventory } from '@/lib/shopify/inventory';
export function LiveImage({ product, priority = false }: {
    product: LiveProduct;
    priority?: boolean;
}) {
    return product.image ? <Image src={product.image.url} alt={product.image.altText ?? product.title} width={480} height={560} sizes="(max-width: 767px) 50vw, 25vw" priority={priority}/> : <div className="live-image-placeholder" role="img" aria-label="Product image unavailable">Image unavailable</div>;
}
export function LiveProductCard({ product }: {
    product: LiveProduct;
}) {
    const available = product.variants.nodes.filter(v => inventory(v).limit !== 0);
    const single = product.variants.nodes.length === 1 ? product.variants.nodes[0] : undefined;
    const attributes = ['condition', 'finish'].flatMap(name => {
        const variants = available.length ? available : product.variants.nodes;
        const values = variants.map(v => v.selectedOptions.find(o => (name === 'condition' ? /^(card condition|condition)$/i : /^finish$/i).test(o.name))?.value);
        return values.length && values.every(v => v && v === values[0]) ? [values[0]] : [];
    });
    const stock = !available.length ? 'Sold out' : single ? inventory(single).label : 'Available · Choose an option';
    return <article className={`product-card live-product-card${!available.length ? ' is-sold-out' : ''}`}><Link className={`product-media media-${product.category ?? 'singles'}`} href={`/products/${product.handle}`} tabIndex={-1} aria-hidden="true"><LiveImage product={product}/></Link><div className="product-meta"><p className="product-category">{[product.vendor, product.productType].filter(Boolean).join(' · ')}</p><h3><Link href={`/products/${product.handle}`}>{product.title}</Link></h3><p className="card-identifiers">{[product.metadata.set, product.metadata.cardNumber].filter(Boolean).join(' · ')}</p><p className="card-attributes">{attributes.join(' · ')}</p><div className="card-purchase"><p className="product-price">{product.priceRange.minVariantPrice.amount !== product.priceRange.maxVariantPrice.amount ? 'From ' : ''}{money(product.priceRange.minVariantPrice)}</p><p className={`availability${!available.length ? ' unavailable' : ''}`}>{stock}</p><Link className="product-detail-link" href={`/products/${product.handle}`}>{available.length ? 'View options' : 'View product'} →</Link></div></div></article>;
}
