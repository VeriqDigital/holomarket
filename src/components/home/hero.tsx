import Link from "next/link";
import Image from "next/image";
import { Arrow } from "@/components/ui/arrow";
import { listProducts } from "@/lib/catalog/mock";
import type { HomepageContent } from "@/lib/shopify/homepage";
import { HeroPhoto } from "./hero-photo";

function Headline({ headline }: { headline?: string }) {
  if (!headline) return <>Sealed booster<br /><span>boxes.</span></>;
  const split = headline.lastIndexOf(" ");
  if (split === -1) return <>{headline}</>;
  return <>{headline.slice(0, split + 1)}<span>{headline.slice(split + 1)}</span></>;
}

export function Hero({ live, content }: { live: boolean; content?: HomepageContent }) {
  const sample = live ? undefined : listProducts("sealed")[0];
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            {content?.eyebrow ?? "Featured preview"} <span aria-hidden="true" />
          </p>
          <h1 id="hero-heading"><Headline headline={content?.headline} /></h1>
          <p className="hero-category">Pokémon · Dragon Ball Z · Collectibles</p>
          <p className="hero-description">
            {content?.description ?? "A fresh pack. A new possibility. Discover the next addition to your collection at Holo Market."}
          </p>
          <Link className="button button-primary" href={content?.cta?.href ?? "/shop"}>
            {content?.cta?.label ?? "Shop Cards"} <Arrow />
          </Link>
        </div>
        {sample ? (
          <figure className="hero-art">
            <span className="hero-art-rule" aria-hidden="true" />
            <Image className="hero-product" src={sample.image} alt={sample.imageAlt}
              width={480} height={560} sizes="(max-width: 767px) 330px, 470px" priority />
            <figcaption>Illustrated sample · Approved product photo pending</figcaption>
          </figure>
        ) : <HeroPhoto photo={content?.heroImage} />}
      </div>
    </section>
  );
}
