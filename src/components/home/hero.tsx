import Link from "next/link";
import Image from "next/image";
import { Arrow } from "@/components/ui/arrow";
import { listProducts } from "@/lib/catalog/mock";

export function Hero() {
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
        <figure className="hero-art">
          <span className="hero-art-rule" aria-hidden="true" />
          <Image
            className="hero-product"
            src={featured.image}
            alt={featured.imageAlt}
            width={480}
            height={560}
            sizes="(max-width: 767px) 330px, 470px"
            priority
          />
          <figcaption>
            Illustrated sample · Approved product photo pending
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
