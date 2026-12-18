import { Brand } from "./brand";
import { navigation, site } from "@/lib/site-config";
export function Footer() {
  return <footer className="footer"><div className="container"><div className="footer-main"><Brand footer /><p>Cards. Collectibles.<br /><span>Your next favorite.</span></p><nav aria-label="Footer navigation">{navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav></div><div className="footer-bottom"><span>Holo Market · {site.address.locality}</span><span>Design preview · Sample catalog only</span><a href="#top">Back to top ↑</a></div></div></footer>;
}
