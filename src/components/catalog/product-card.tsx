import Image from "next/image";
import { categoryLabels, type Product } from "@/lib/catalog/model";
import { formatPrice } from "@/lib/catalog/mock";
export function ProductCard({ product }: { product: Product }) {
  return <article className="product-card"><div className={`product-media media-${product.category}`}><Image src={product.image} alt={product.imageAlt} width={480} height={560} sizes="(max-width: 374px) 100vw, (max-width: 767px) 50vw, (max-width: 1100px) 33vw, 25vw" /><span className="image-caption">Original sample illustration</span></div><div className="product-meta"><p className="product-category">{categoryLabels[product.category]}</p><h3>{product.title}</h3><p className="condition">{product.grading ? `${product.grading.label} · ${product.grading.grade}` : product.condition ?? "Sealed · illustrative packaging"}</p><div className="product-bottom"><p className="product-price">{formatPrice(product)}</p><span className={product.availability === "Sample unavailable" ? "availability unavailable" : "availability"}>{product.availability}</span></div></div></article>;
}
