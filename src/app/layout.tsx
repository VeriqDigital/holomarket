import type { Metadata } from "next";
import "@fontsource/lilita-one/latin-400.css";
import "@fontsource/barlow-semi-condensed/latin-400.css";
import "@fontsource/barlow-semi-condensed/latin-500.css";
import "@fontsource/barlow-semi-condensed/latin-600.css";
import "@fontsource/barlow-semi-condensed/latin-700.css";
import "./globals.css";
import { site } from "@/lib/site-config";
export const metadata: Metadata = {
  title: "Holo Market — Cards & Collectibles in Lisle, IL | Design Preview",
  description: site.description,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip-link" href="#main">Skip to content</a>{children}</body></html>;
}
