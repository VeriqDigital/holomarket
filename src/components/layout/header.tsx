import { navigation, site } from "@/lib/site-config";
import { Brand } from "./brand";
import { MobileMenu } from "./mobile-menu";
import { Arrow } from "@/components/ui/arrow";

export function Header() {
  return <>
    {site.event.enabled && <div className="announcement"><div className="container announcement-inner"><span className="preview-label">Design C · Storefront preview</span><a href="#visit"><span aria-hidden="true">✦</span> Grand Opening · {site.event.date} · {site.event.time}</a><span className="announcement-location">Lisle, Illinois</span></div></div>}
    <header className="header"><div className="container header-inner"><Brand /><nav aria-label="Main navigation" className="desktop-nav">{navigation.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}</nav><a className="header-catalog-link" href="#catalog">Explore the catalog <Arrow /></a><MobileMenu /></div></header>
  </>;
}
