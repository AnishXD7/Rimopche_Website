import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="footer__logo" src="/logo/full.webp" width={802} height={630} alt={site.name} loading="lazy" />
        <p>{site.tagline}</p>
      </div>
      <address>
        <p>{site.address}</p>
        <p>{site.hours}</p>
        <p><a href={site.phone.href}>{site.phone.label}</a></p>
        <p><a href={site.phone2.href}>{site.phone2.label}</a></p>
        <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
      </address>
      <nav aria-label="Social media">
        <a href={site.facebook}>Facebook</a>
        <a href={site.instagram}>Instagram</a>
      </nav>
    </footer>
  );
}
