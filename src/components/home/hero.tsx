import Image from "next/image";
import { Arrow } from "@/components/ui/arrow";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow"><span className="small-star" aria-hidden="true">✳</span> Pokémon cards & collectibles</p>
          <h1 id="hero-heading">Find your<br />next <span>chase.</span></h1>
          <p className="hero-description">Pokémon cards. Sealed packs. A new favorite for your binder. Explore the next chapter of your collection at Holo Market.</p>
          <a className="button button-primary" href="#catalog">Shop Cards <Arrow /></a>
          <a className="hero-secondary" href="#sell">Have cards to sell? <span aria-hidden="true">↗</span></a>
        </div>
        <figure className="hero-art">
          <div className="art-kicker"><span>Packs. Singles. Slabs.</span><span aria-hidden="true">↙</span></div>
          <div className="hero-art-surface" aria-hidden="true" />
          <div className="art-star star-one" aria-hidden="true">✦</div>
          <Image className="hero-card card-back" src="/catalog/forest-box.svg" alt="Illustrated booster display box placeholder, marked photo pending" width={480} height={560} sizes="(max-width: 767px) 230px, 320px" priority />
          <Image className="hero-card card-front" src="/catalog/lunar-slab.svg" alt="Illustrated graded card placeholder, marked photo pending, without certification" width={480} height={560} sizes="(max-width: 767px) 250px, 340px" priority />
          <figcaption><span className="art-caption-line" />Illustrated placeholders · Product photos pending</figcaption>
        </figure>
      </div>
      <div className="hero-bottom container"><span>Sealed products · Singles · Graded slabs</span><span className="hero-bottom-right">Find a place in your collection. <span aria-hidden="true">↓</span></span></div>
    </section>
  );
}
