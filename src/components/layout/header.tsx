import { navigation, site } from "@/lib/site-config";
import { Brand } from "./brand";
import { MobileMenu } from "./mobile-menu";
export function Header() {
  return <>
    {site.event.enabled && <div className="announcement"><div className="container announcement-inner"><span className="preview-label">Storefront preview</span><a href="#visit">Grand Opening <span aria-hidden="true">✦</span> {site.event.date} · {site.event.time}<span className="announcement-arrow" aria-hidden="true"> ↗</span></a><span className="announcement-location">Lisle, Illinois</span></div></div>}
    <header className="header"><div className="container header-inner"><Brand /><nav aria-label="Main navigation" className="desktop-nav">{navigation.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}</nav><span className="header-caption">For the love<br />of the collection.</span><MobileMenu /></div></header>
  </>;
}
