import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { catalog, dataMode } from '@/lib/shopify/server';
import { LiveProductDetail } from '@/components/catalog/live-product-detail';
type Props = {
    params: Promise<{
        handle: string;
    }>;
    searchParams: Promise<{
        variant?: string;
    }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    if (dataMode() === 'mock')
        return { title: 'Product | Holo Market Preview' };
    try {
        const product = await catalog.product((await params).handle);
        return { title: product ? `${product.title} | Holo Market` : 'Product unavailable | Holo Market', description: product?.description || 'View product options and availability at Holo Market.' };
    }
    catch {
        return { title: 'Product unavailable | Holo Market' };
    }
}
export default async function Product({ params, searchParams }: Props) {
    const { handle } = await params;
    if (dataMode() === 'mock')
        redirect(`/shop/${encodeURIComponent(handle)}`);
    let product;
    try {
        product = await catalog.product(handle);
    }
    catch {
        return <div className="container storefront-page" role="status"><h1>Product temporarily unavailable.</h1><p>Please try again shortly.</p><Link href="/shop">Back to shop</Link></div>;
    }
    if (!product)
        notFound();
    const variant = (await searchParams).variant;
    return <div className="container storefront-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><span aria-current="page">{product.title}</span></nav><LiveProductDetail product={product} variantId={typeof variant === 'string' ? variant : undefined}/></div>;
}
