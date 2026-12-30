import Link from "next/link";
import Image from "next/image";
import { Arrow } from "@/components/ui/arrow";
import { listProducts } from "@/lib/catalog/mock";
import type { LiveProduct } from '@/lib/shopify/types';

export function Hero({ liveProduct, live = false }: { liveProduct?: LiveProduct; live?: boolean }) {
  const featured = listProducts("sealed")[0];
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            Featured preview <span aria-hidden="true" />
          </p>
          <h1 id="hero-heading">
            Sealed booster
            <br />
            <span>boxes.</span>
          </h1>
          <p className="hero-category">Pokémon · Dragon Ball Z · Collectibles</p>
          <p className="hero-description">
            A fresh pack. A new possibility. Discover the next addition to your
            collection at Holo Market.
          </p>
          <Link className="button button-primary" href="/shop">
            Shop Cards <Arrow />
          </Link>
        </div>
        <figure className={`hero-art${live ? ' hero-art-live' : ''}`}>
          <span className="hero-art-rule" aria-hidden="true" />
          {live ? <div className="hero-live-media">{liveProduct?.image ? <Image className="hero-product" src={liveProduct.image.url} alt={liveProduct.image.altText ?? liveProduct.title} fill sizes="(max-width: 767px) calc(100vw - 64px), (max-width: 1199px) 44vw, 540px" priority /> : <div className="live-image-placeholder">Product photography unavailable</div>}</div> : <Image
            className="hero-product"
            src={featured.image}
            alt={featured.imageAlt}
            width={480}
            height={560}
            sizes="(max-width: 767px) 330px, 470px"
            priority
          />}
          <figcaption>
            {live ? liveProduct?.title ?? 'Explore the catalog' : 'Illustrated sample · Approved product photo pending'}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
