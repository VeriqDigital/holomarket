import type { Metadata } from "next";
import "@fontsource/lilita-one/latin-400.css";
import "@fontsource/barlow-semi-condensed/latin-400.css";
import "@fontsource/barlow-semi-condensed/latin-500.css";
import "@fontsource/barlow-semi-condensed/latin-600.css";
import "@fontsource/barlow-semi-condensed/latin-700.css";
import "./globals.css";
import { site } from "@/lib/site-config";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartProvider } from "@/components/cart/cart-provider";
import { ShopifyCartProvider } from '@/components/cart/shopify-cart-provider';
import { dataMode } from '@/lib/shopify/server';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: "Holo Market — Cards & Collectibles in Lisle, IL | Storefront Preview",
  description: site.description,
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const Provider = dataMode() === 'shopify' ? ShopifyCartProvider : CartProvider;
  return (
    <html lang="en">
      <body>
        <Provider>
          <div id="top">
            <a className="skip-link" href="#main">
              Skip to content
            </a>
            <Header />
            <main id="main" tabIndex={-1}>
              {children}
            </main>
            <Footer />
          </div>
        </Provider>
      </body>
    </html>
  );
}
