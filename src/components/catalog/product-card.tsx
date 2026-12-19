import Image from "next/image";
import { categoryLabels, type Product } from "@/lib/catalog/model";
import { formatPrice } from "@/lib/catalog/mock";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <div className={`product-media media-${product.category}`}><Image src={product.image} alt={product.imageAlt} width={480} height={560} sizes="(max-width: 374px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw" /><span className="image-caption">Illustrated placeholder</span></div>
      <div className="product-meta">
        <p className="product-category">{categoryLabels[product.category]}</p>
        <h3>{product.title}</h3>
        <p className="condition">{product.grading ? `${product.grading.label} · ${product.grading.grade}` : product.condition ?? "Sealed · illustrative packaging"}</p>
        <p className="product-price">{formatPrice(product)}</p>
        <p className={product.availability === "Sample unavailable" ? "availability unavailable" : "availability"}>{product.availability}</p>
        <details className="sample-details"><summary aria-label={`View sample: ${product.title}`}>View sample <span aria-hidden="true">+</span></summary><p>This fictional sample shows the layout for {categoryLabels[product.category].toLowerCase()}. Real product photos and catalog details await approval. Purchasing is unavailable in this preview.</p></details>
      </div>
    </article>
  );
}
