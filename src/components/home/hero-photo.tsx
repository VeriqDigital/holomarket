"use client";

import Image from "next/image";
import { useState } from "react";
import type { ShopifyImage } from "@/lib/shopify/types";

export function HeroPhoto({ photo }: { photo?: ShopifyImage }) {
  const [failed, setFailed] = useState<string>();
  const image = photo && failed !== photo.url ? photo : undefined;
  const caption = image ? image.altText : "Illustrated sample · Approved product photo pending";
  return (
    <figure className="hero-art hero-art-live">
      <span className="hero-art-rule" aria-hidden="true" />
      <div className="hero-live-media">
        <Image
          className="hero-product"
          src={image?.url ?? "/catalog/forest-box.svg"}
          alt={image ? image.altText ?? "" : "Illustration of a sealed booster box"}
          fill
          sizes="(max-width: 767px) calc(100vw - 64px), (max-width: 1199px) 44vw, 540px"
          priority
          onError={() => setFailed(photo?.url)}
        />
      </div>
      {caption && <figcaption aria-hidden={!!image}>{caption}</figcaption>}
    </figure>
  );
}
