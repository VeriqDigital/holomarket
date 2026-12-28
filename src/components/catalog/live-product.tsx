import Image from 'next/image';
import Link from 'next/link';
import type { LiveProduct } from '@/lib/shopify/types';
import { money } from '@/lib/shopify/mapping';
export function LiveImage({ product, priority = false }: {
    product: LiveProduct;
    priority?: boolean;
}) {
    return product.image ? <Image src={product.image.url} alt={product.image.altText ?? product.title} width={480} height={560} sizes="(max-width: 767px) 50vw, 25vw" priority={priority}/> : <div className="live-image-placeholder" role="img" aria-label="Product image unavailable">Image unavailable</div>;
}
export function LiveProductCard({ product }: {
    product: LiveProduct;
}) {
    return <article className="product-card"><Link className={`product-media media-${product.category ?? 'singles'}`} href={`/products/${product.handle}`} tabIndex={-1} aria-hidden="true"><LiveImage product={product}/></Link><div className="product-meta"><p className="product-category">{[product.vendor, product.productType].filter(Boolean).join(' · ')}</p><h3><Link href={`/products/${product.handle}`}>{product.title}</Link></h3><p className="product-price">{product.priceRange.minVariantPrice.amount !== product.priceRange.maxVariantPrice.amount ? 'From ' : ''}{money(product.priceRange.minVariantPrice)}</p><p className="availability">{product.availableForSale ? 'Available' : 'Currently unavailable'}</p><Link className="product-detail-link" href={`/products/${product.handle}`}>View options →</Link></div></article>;
}
