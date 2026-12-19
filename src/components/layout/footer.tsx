import { Brand } from "./brand";
import { navigation, site } from "@/lib/site-config";

export function Footer() {
  return (
    <footer className="footer"><div className="container">
      <div className="footer-main"><Brand footer /><div className="brand-introduction"><h2>Find your next favorite.</h2><p>Explore Holo Market, a place for Pokémon cards and collectibles in Lisle, Illinois. Preview the collections, find out about selling, or plan your visit.</p></div><nav aria-label="Footer navigation">{navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></div>
      <div className="footer-bottom"><span>Holo Market · {site.address.locality}</span><span>Alternative Design C · Demo catalog only</span><a href="#top">Back to top ↑</a></div>
    </div></footer>
  );
}
