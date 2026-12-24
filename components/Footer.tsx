import { pages, site } from "@/lib/site";
import Lotus from "./Lotus";
import StoreMap from "./StoreMap";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__lotus" data-lotus aria-hidden="true"><span /><Lotus /><span /></div>
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="footer__logo" src="/logo/full.webp" width={802} height={630} alt={site.name} loading="lazy" />
        <p>{site.tagline}</p>
      </div>
      <address>
        <p className="footer__title">Our store</p>
        <p>{site.address}</p>
        <p>{site.days}, {site.time}</p>
        <p><a href={site.phone.href}>{site.phone.label}</a></p>
        <p><a href={site.phone2.href}>{site.phone2.label}</a></p>
        <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
      </address>
      <div className="footer__links">
        <nav aria-label="Footer">
          <p className="footer__title">Pages</p>
          {pages.map((page) => <a key={page.href} href={page.href}>{page.label}</a>)}
        </nav>
        <nav aria-label="Social media">
          <p className="footer__title">Follow us</p>
          <a href={site.facebook} target="_blank" rel="noopener">Facebook</a>
          <a href={site.instagram} target="_blank" rel="noopener">Instagram</a>
        </nav>
      </div>
      <StoreMap className="footer__map" lazy />
      <p className="footer__copy">© {new Date().getFullYear()} {site.name}</p>
    </footer>
  );
}
