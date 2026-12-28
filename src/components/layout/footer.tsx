import Link from "next/link";
import { Brand } from "./brand";
import { navigation, site } from "@/lib/site-config";

import { BusinessDetails } from "./business-details";
import { dataMode } from '@/lib/shopify/server';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-main">
          <Brand footer />
          <div className="brand-introduction">
            <h2>Find your next favorite.</h2>
            <p>
              {site.story}
            </p>
            <BusinessDetails />
          </div>
          <nav aria-label="Footer navigation">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-bottom">
          <span>Holo Market · {site.address.locality}</span>
          <span>{dataMode() === 'mock' ? 'Storefront preview · Demo catalog only' : 'Shopify catalog preview · Checkout disabled'}</span>
          <Link href="#top">Back to top ↑</Link>
        </div>
      </div>
    </footer>
  );
}
