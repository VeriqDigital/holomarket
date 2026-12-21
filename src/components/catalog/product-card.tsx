import Image from "next/image";
import Link from "next/link";
import { categoryLabels, type Product } from "@/lib/catalog/model";
import { formatPrice } from "@/lib/catalog/mock";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link
        href={`/shop/${product.handle}`}
        className={`product-media media-${product.category}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={product.image}
          alt=""
          width={480}
          height={560}
          sizes="(max-width: 374px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
        />
        <span className="image-caption">Illustrated placeholder</span>
      </Link>
      <div className="product-meta">
        <p className="product-category">{product.game.name} · {categoryLabels[product.category]}</p>
        <h3>
          <Link href={`/shop/${product.handle}`}>{product.title}</Link>
        </h3>
        <p className="condition">
          {product.category === "graded"
            ? `${product.grading.label} · ${product.grading.company} ${product.grading.grade}`
            : product.category === "singles"
              ? product.condition
              : "Sealed · illustrative packaging"}
        </p>
        <p className="product-price">{formatPrice(product)}</p>
        <p
          className={
            product.quantity < 1 ? "availability unavailable" : "availability"
          }
        >
          {product.availability}
        </p>
        <Link
          className="product-detail-link"
          href={`/shop/${product.handle}`}
          aria-label={`View product: ${product.title}`}
        >
          View product <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
