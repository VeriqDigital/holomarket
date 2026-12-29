import Link from "next/link";
import { navigation, site } from "@/lib/site-config";
import { Brand } from "./brand";
import { MobileMenu } from "./mobile-menu";
import { CartLink } from "@/components/cart/cart-provider";
import { dataMode } from '@/lib/shopify/server';

export function Header() {
  return (
    <>
      {site.event.enabled && (
        <div className="announcement">
          <div className="container announcement-inner">
            <span className="preview-label">
              {dataMode() === 'mock' ? 'Demo storefront · No live sales' : 'Storefront preview · Checkout disabled'}
            </span>
            <Link href="/#visit">
              <span aria-hidden="true">✦</span> Grand Opening ·{" "}
              {site.event.date} · {site.event.time}
            </Link>
            <span className="announcement-location">Lisle, Illinois</span>
          </div>
        </div>
      )}
      <header className="header">
        <div className="container header-inner">
          <Brand />
          <nav aria-label="Main navigation" className="desktop-nav">
            {navigation.map((item) => (
              <Link href={item.href} key={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <form
              action="/shop"
              method="get"
              role="search"
              className="header-search"
            >
              <label className="sr-only" htmlFor="header-search">
                Search the store
              </label>
              <input
                id="header-search"
                name="q"
                type="search"
                placeholder="Search the store…"
              />
              <button type="submit" aria-label="Search products">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="10" cy="10" r="6.5" />
                  <path d="m15 15 6 6" />
                </svg>
              </button>
            </form>
            <CartLink />
            <MobileMenu />
          </div>
        </div>
      </header>
    </>
  );
}
